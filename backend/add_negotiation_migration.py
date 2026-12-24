"""One-time upgrade from the old chat to Negotiation.

Run once from the backend folder, with the server stopped:

    python add_negotiation_migration.py

Safe to run again. It creates the new table, carries over offer history and
agreed prices, repoints old /messages notification links, and releases
applications that were waiting on a chat reply. The old chat tables are kept as
an archive; only their foreign keys are removed so they can never block
deleting an account or application.
"""
from sqlalchemy import inspect, text

from app.database import Base, engine
from app import models  # noqa: F401  (registers every table)

LEGACY_TABLES = ("messages", "conversation_events", "price_offers", "conversations")

# Old offers. Only the newest open/accepted offer per application keeps that status.
COPY_OFFERS = """
INSERT INTO negotiation_offers
    (application_id, sender_id, receiver_id, amount, status, is_proposal, created_at, updated_at)
SELECT c.application_id, p.proposer_id,
       CASE WHEN p.proposer_id = c.creator_id THEN c.business_id ELSE c.creator_id END,
       p.amount,
       CASE
         WHEN p.status = 'declined' THEN 'rejected'
         WHEN p.status = 'accepted'
              AND p.id = max(p.id) FILTER (WHERE p.status = 'accepted') OVER (PARTITION BY c.id) THEN 'accepted'
         WHEN p.status = 'pending' AND p.id = max(p.id) OVER (PARTITION BY c.id) THEN 'pending'
         ELSE 'countered'
       END,
       p.id = min(p.id) OVER (PARTITION BY c.id) AND p.proposer_id = c.creator_id,
       p.created_at, COALESCE(p.responded_at, p.created_at)
FROM price_offers p
JOIN conversations c ON c.id = p.conversation_id
JOIN applications a ON a.id = c.application_id
WHERE NOT EXISTS (SELECT 1 FROM negotiation_offers o WHERE o.application_id = c.application_id)
ORDER BY p.id
"""

LOCK_AGREED = """
UPDATE applications a SET agreed_rate = c.agreed_amount, rate_locked = 1
FROM conversations c
WHERE c.application_id = a.id AND c.negotiation_status = 'price_agreed'
  AND c.agreed_amount IS NOT NULL AND a.agreed_rate IS NULL
"""

# Creator proposals on negotiable campaigns that never became an offer.
COPY_PROPOSALS = """
INSERT INTO negotiation_offers
    (application_id, sender_id, receiver_id, amount, status, is_proposal, created_at, updated_at)
SELECT a.id, a.creator_id, c.business_id, a.rate, 'pending', TRUE, a.created_at, a.created_at
FROM applications a JOIN campaigns c ON c.id = a.campaign_id
WHERE c.price_type = 'negotiable' AND a.status = 'pending' AND a.rate > 0
  AND NOT EXISTS (SELECT 1 FROM negotiation_offers o WHERE o.application_id = a.id)
"""

# The creator never agreed to the brand's range, so the brand must not see these.
# 'range_declined' lets the creator apply again.
NOTIFY_HELD = """
INSERT INTO notifications (user_id, type, title, message, link, reference_id, event_key, is_read, created_at)
SELECT a.creator_id, 'general', 'Please apply again',
       'Your application to ' || c.title || ' was never sent because the price was outside the budget range. You can apply again with a price in range.',
       '/campaigns/' || c.id, a.id, 'range-released:' || a.id, FALSE, now()
FROM applications a JOIN campaigns c ON c.id = a.campaign_id
WHERE a.status = 'range_review'
  AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.event_key = 'range-released:' || a.id)
"""


def set_aside_old_tables() -> None:
    """A table with one of the new names but other columns (left by earlier
    work) is moved, rows and all, to the old_backup schema."""
    with engine.begin() as db:
        inspector = inspect(db)
        existing = set(inspector.get_table_names())
        for name in ("negotiation_offers",):
            if name not in existing:
                continue
            columns = {c["name"] for c in inspector.get_columns(name)}
            if set(Base.metadata.tables[name].columns.keys()) <= columns:
                continue
            rows = db.execute(text(f"SELECT count(*) FROM {name}")).scalar()
            for fk in inspector.get_foreign_keys(name):
                db.execute(text(f'ALTER TABLE {name} DROP CONSTRAINT "{fk["name"]}"'))
            db.execute(text("CREATE SCHEMA IF NOT EXISTS old_backup"))
            db.execute(text(f"ALTER TABLE {name} SET SCHEMA old_backup"))
            print(f"old {name} moved to old_backup.{name} ({rows} rows); old columns: {sorted(columns)}")


def main() -> None:
    set_aside_old_tables()
    Base.metadata.create_all(bind=engine)
    tables = set(inspect(engine).get_table_names())
    has_legacy = {"conversations", "price_offers"} <= tables

    with engine.begin() as db:
        if has_legacy:
            print("offers copied:", db.execute(text(COPY_OFFERS)).rowcount)
            print("agreed prices locked:", db.execute(text(LOCK_AGREED)).rowcount)
            db.execute(text(
                "UPDATE notifications n SET link = '/applications/' || c.application_id "
                "FROM conversations c WHERE n.link = '/messages?c=' || c.id"
            ))
        db.execute(text(
            "UPDATE notifications SET link = replace(link, '/messages?application=', '/applications/') "
            "WHERE link LIKE '/messages?application=%'"
        ))
        db.execute(text("UPDATE notifications SET link = '/applications' WHERE link LIKE '/messages%'"))
        print("proposals added:", db.execute(text(COPY_PROPOSALS)).rowcount)
        db.execute(text(NOTIFY_HELD))
        held = db.execute(text("UPDATE applications SET status = 'range_declined' WHERE status = 'range_review'"))
        print("held applications released:", held.rowcount)

        inspector = inspect(db)
        for table in LEGACY_TABLES:
            if table in tables:
                for fk in inspector.get_foreign_keys(table):
                    db.execute(text(f'ALTER TABLE {table} DROP CONSTRAINT IF EXISTS "{fk["name"]}"'))
    print("Done.")


if __name__ == "__main__":
    main()
