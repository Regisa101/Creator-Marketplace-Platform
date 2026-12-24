/**
 * One application, for its creator and its brand: the details, Quick
 * Questions and Negotiation all live here. Every value comes from
 * /api/applications/:id/details and each action returns the fresh state.
 */
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  acceptOffer,
  getApplicationDetails,
  getCreatorProfile,
  rejectOffer,
  sendOffer,
  type ApplicationDetails,
  type NegotiationOffer,
  type NegotiationStatus,
  type PublicCreatorProfile,
} from '../api/client';
import { AppLayout } from '../components/AppLayout';
import { PublicNavbar } from '../components/PublicNavbar';
import { useAuth } from '../context/AuthContext';
import { parseSocialLink } from '../utils/Social';
import './ApplicationDetail.css';

const REFRESH_MS = 10000;

const NEGOTIATION_LABEL: Record<NegotiationStatus, string> = {
  pending: 'Pending',
  counteroffer_received: 'Counteroffer Received',
  rejected: 'Rejected',
  completed: 'Completed',
};

const OFFER_LABEL: Record<NegotiationOffer['status'], string> = {
  pending: 'Pending',
  countered: 'Countered',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

const APPLICATION_LABEL: Record<string, string> = {
  pending: 'Pending',
  selected: 'Contract in progress',
  accepted: 'Accepted',
  completed: 'Completed',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

const money = (value?: number | null) => (value == null ? 'Not set' : `NPR ${value.toLocaleString()}`);

const day = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set';

const moment = (value?: string | null) =>
  value ? new Date(value).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';

function mediaUrl(value?: string | null) {
  if (!value) return '';
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:')) return value;
  return `http://localhost:8000/${value.replace(/^\/+/, '')}`;
}

const apiError = (err: any, fallback: string) => {
  const detail = err?.response?.data?.detail;
  return typeof detail === 'string' ? detail : fallback;
};

/** Runs an action, adopts the state it returns, and reports failures. */
type Run = (action: () => Promise<ApplicationDetails>) => Promise<boolean>;

function useActions(onData: (data: ApplicationDetails) => void, reload: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run: Run = async (action) => {
    setBusy(true);
    setError('');
    try {
      onData(await action());
      return true;
    } catch (err) {
      setError(apiError(err, 'Something went wrong. Please try again.'));
      reload(); // the other side may have changed things in the meantime
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

function Card({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="ad-card">
      <header className="ad-card-head">
        <h2>{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ad-fact">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Text({ title, value }: { title: string; value?: string | null }) {
  if (!value) return null;
  return (
    <>
      <h3>{title}</h3>
      <p className="ad-text">{value}</p>
    </>
  );
}

function CampaignCard({ data }: { data: ApplicationDetails }) {
  const { campaign, application, negotiation } = data;
  const budget =
    campaign.budget != null
      ? money(campaign.budget)
      : campaign.budget_min != null
        ? `${money(campaign.budget_min)} to ${money(campaign.budget_max)}`
        : 'Not set';
  const hasRequirements =
    campaign.requirements || campaign.responsibilities || campaign.deliverables.length || campaign.required_skills.length;

  return (
    <Card title="Campaign Information" aside={<Link to={`/campaigns/${campaign.id}`} className="ad-link">View campaign</Link>}>
      <p className="ad-title">{campaign.title}</p>
      <p className="ad-muted">{campaign.brand_name}</p>
      <dl className="ad-facts">
        <Fact label="Original budget">{budget}</Fact>
        <Fact label="Content deadline">{day(campaign.content_deadline)}</Fact>
        <Fact label="Application deadline">{day(campaign.application_deadline)}</Fact>
        <Fact label="Application status">
          <span className={`ad-pill ad-pill--${application.status}`}>{APPLICATION_LABEL[application.status] || application.status}</span>
        </Fact>
        {negotiation.negotiable && campaign.budget_min != null && campaign.budget != null && (
          <Fact label="Budget range">{money(campaign.budget_min)} to {money(campaign.budget_max)}</Fact>
        )}
      </dl>
      <Text title="Description" value={campaign.description} />
      <h3>Requirements</h3>
      {!hasRequirements && <p className="ad-muted">No specific requirements were listed.</p>}
      {campaign.deliverables.length > 0 && (
        <ul className="ad-list">{campaign.deliverables.map((item, i) => <li key={i}>{item}</li>)}</ul>
      )}
      {campaign.requirements && <p className="ad-text">{campaign.requirements}</p>}
      {campaign.responsibilities && <p className="ad-text">{campaign.responsibilities}</p>}
      {campaign.required_skills.length > 0 && <p className="ad-muted">Skills: {campaign.required_skills.join(', ')}</p>}
    </Card>
  );
}

function CreatorCard({ data }: { data: ApplicationDetails }) {
  const { application, campaign } = data;
  const [profile, setProfile] = useState<PublicCreatorProfile | null>(null);
  const [preview, setPreview] = useState('');
  const social = parseSocialLink(application.social_link);

  useEffect(() => {
    let alive = true;
    getCreatorProfile(application.creator_id)
      .then((p) => alive && setProfile(p))
      .catch(() => undefined); // the application itself is still shown
    return () => { alive = false; };
  }, [application.creator_id]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPreview('');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview]);

  const works = (items: any[]) => (
    <div className="ad-works">
      {items.filter((w) => w?.media_url).map((w, i) => (
        <button type="button" key={i} onClick={() => setPreview(mediaUrl(w.media_url))} aria-label={`View ${w.title || 'work sample'}`}>
          <img src={mediaUrl(w.media_url)} alt={w.title || 'Work sample'} />
        </button>
      ))}
    </div>
  );

  return (
    <Card title="Creator Information" aside={<Link to={`/creators/${application.creator_id}`} className="ad-link">View full profile</Link>}>
      <div className="ad-person">
        {profile?.profile_image
          ? <img src={mediaUrl(profile.profile_image)} alt="" />
          : <span>{application.creator_name.charAt(0).toUpperCase()}</span>}
        <div>
          <p className="ad-title">{application.creator_name}</p>
          <p className="ad-muted">{[profile?.creator_type, profile?.location].filter(Boolean).join(', ')}</p>
        </div>
      </div>
      {profile?.bio && <p className="ad-text">{profile.bio}</p>}
      <dl className="ad-facts">
        <Fact label="Proposed compensation">{money(application.proposed_rate)}</Fact>
        <Fact label="Campaign">{campaign.title}</Fact>
        <Fact label="Applied">{day(application.created_at)}</Fact>
        <Fact label="Application status">
          <span className={`ad-pill ad-pill--${application.status}`}>{APPLICATION_LABEL[application.status] || application.status}</span>
        </Fact>
      </dl>

      <h3>Social media</h3>
      <ul className="ad-list ad-list--plain">
        {social && (
          <li><a href={social.url} target="_blank" rel="noopener noreferrer nofollow">{social.platform}: {social.handle}</a></li>
        )}
        {(profile?.socials || []).map((s: any, i: number) => (
          <li key={i}>
            {s.platform}{s.username ? `: ${s.username}` : ''}
            {s.follower_count ? <span className="ad-muted"> ({Number(s.follower_count).toLocaleString()} followers)</span> : null}
          </li>
        ))}
        {!social && !profile?.socials?.length && <li className="ad-muted">No social profile was added.</li>}
      </ul>

      <Text title="Message" value={application.message} />
      {application.answers.length > 0 && <h3>Screening answers</h3>}
      {application.answers.map((a, i) => (
        <p className="ad-text" key={i}><strong>{a.question}</strong><br />{a.answer}</p>
      ))}

      <h3>Submitted work</h3>
      {application.portfolio.length ? works(application.portfolio) : <p className="ad-muted">No work image attached.</p>}
      {!!profile?.portfolio?.length && (<><h3>Portfolio</h3>{works(profile.portfolio)}</>)}

      {preview && (
        <div className="ad-lightbox" role="dialog" aria-modal="true" aria-label="Work sample" onClick={() => setPreview('')}>
          <img src={preview} alt="Work sample" />
        </div>
      )}
    </Card>
  );
}

function QuickQuestions({ items }: { items: ApplicationDetails['quick_questions'] }) {
  const [open, setOpen] = useState<string[]>([]);
  return (
    <Card title="Quick Questions">
      <ul className="ad-qa">
        {items.map(({ question, answer }) => {
          const shown = open.includes(question);
          return (
            <li key={question}>
              <button
                type="button" className="ad-ask" aria-expanded={shown}
                onClick={() => setOpen((list) => (shown ? list.filter((q) => q !== question) : [...list, question]))}
              >
                {question}
              </button>
              {shown && <p className="ad-answer">{answer}</p>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Negotiation({ data, onData, reload }: SectionProps) {
  const { busy, error, run } = useActions(onData, reload);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState<number | null>(null);
  const { negotiation: deal, application, campaign } = data;
  const id = application.id;
  const isCreator = data.viewer_role === 'creator';
  const pending = deal.offers.find((o) => o.id === deal.pending_offer_id);
  const value = Number(amount);

  if (!deal.negotiable) {
    return (
      <Card title="Negotiation">
        <p className="ad-muted">
          This campaign has a fixed price of {money(campaign.budget)}, so there is nothing to negotiate.
        </p>
      </Card>
    );
  }

  const offerTitle = (o: NegotiationOffer, index: number) =>
    o.is_proposal ? 'Proposed compensation' : deal.offers[index - 1]?.status === 'countered' ? 'Counteroffer' : 'Offer';

  return (
    <Card title="Negotiation" aside={<span className={`ad-pill ad-pill--${deal.status}`}>{NEGOTIATION_LABEL[deal.status]}</span>}>
      {error && <div className="ad-error" role="alert">{error}</div>}

      <dl className="ad-facts">
        {isCreator
          ? <Fact label="Brand's current offer">
              {deal.brand_offer ? `${money(deal.brand_offer.amount)} (${OFFER_LABEL[deal.brand_offer.status]})` : 'No offer yet'}
            </Fact>
          : <Fact label="Creator's original proposal">{money(application.proposed_rate)}</Fact>}
      </dl>

      {deal.agreed && (
        <div className="ad-agreed">
          <p>Final agreed compensation</p>
          <strong>{money(deal.agreed.agreed_total)}</strong>
          <dl>
            <Fact label="Creator receives">{money(deal.agreed.agreed_total)}</Fact>
            {!isCreator && <Fact label="CreatorHub service fee (10%)">{money(deal.agreed.platform_fee)}</Fact>}
            {!isCreator && <Fact label="Your total cost">{money(deal.agreed.brand_total)}</Fact>}
          </dl>
        </div>
      )}

      {pending && deal.can_respond && (
        <div className="ad-respond">
          <p>{pending.sender_name} {pending.is_proposal ? 'proposed' : 'offered'} <strong>{money(pending.amount)}</strong></p>
          {confirming === pending.id ? (
            <div className="ad-actions">
              <span>Accepting is final and ends the negotiation.</span>
              <button type="button" className="ad-btn ad-btn--primary" disabled={busy} onClick={() => void run(() => acceptOffer(id, pending.id))}>
                Confirm accept
              </button>
              <button type="button" className="ad-btn" disabled={busy} onClick={() => setConfirming(null)}>Cancel</button>
            </div>
          ) : (
            <div className="ad-actions">
              <button type="button" className="ad-btn ad-btn--primary" disabled={busy} onClick={() => setConfirming(pending.id)}>Accept</button>
              <button type="button" className="ad-btn ad-btn--danger" disabled={busy} onClick={() => void run(() => rejectOffer(id, pending.id))}>Reject</button>
            </div>
          )}
        </div>
      )}

      {deal.can_offer && (
        <form
          className="ad-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await run(() => sendOffer(id, value, message.trim() || undefined))) {
              setAmount('');
              setMessage('');
            }
          }}
        >
          <h3>{pending ? 'Send a counteroffer' : 'Send an offer'}</h3>
          <label>
            Amount (NPR)
            <input type="number" min="1" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          {isCreator && campaign.budget_min != null && (
            <p className="ad-muted">Budget range: {money(campaign.budget_min)} to {money(campaign.budget_max)}</p>
          )}
          <label>
            Message (optional)
            <textarea maxLength={500} rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <button type="submit" className="ad-btn ad-btn--primary" disabled={busy || !(value > 0)}>
            {pending ? 'Send counteroffer' : 'Send offer'}
          </button>
        </form>
      )}

      {pending?.mine && !deal.closed_reason && <p className="ad-muted">Waiting for a response to your offer.</p>}
      {deal.closed_reason && <p className="ad-muted">{deal.closed_reason}</p>}

      <h3>History</h3>
      {deal.offers.length === 0 && <p className="ad-muted">No offers yet.</p>}
      <ol className="ad-history">
        {deal.offers.map((o, i) => (
          <li key={o.id} className={`ad-offer ad-offer--${o.status}`}>
            <div className="ad-offer-row">
              <span>{offerTitle(o, i)} from {o.mine ? 'you' : o.sender_name}</span>
              <span className={`ad-pill ad-pill--${o.status}`}>{OFFER_LABEL[o.status]}</span>
            </div>
            <strong>{money(o.amount)}</strong>
            {o.message && <p className="ad-text">{o.message}</p>}
            <p className="ad-time">
              {moment(o.created_at)}
              {o.status !== 'pending' && `, ${OFFER_LABEL[o.status].toLowerCase()} ${moment(o.updated_at)}`}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
}

interface SectionProps {
  data: ApplicationDetails;
  onData: (data: ApplicationDetails) => void;
  reload: () => void;
}

/** Selection and payment stay in the Applications list; this only links there. */
function BrandNextStep({ data }: { data: ApplicationDetails }) {
  const { user } = useAuth();
  const { application, negotiation } = data;
  if (application.contract_id && application.status !== 'pending' && application.status !== 'selected') {
    return <Link className="ad-btn ad-btn--primary" to={`/contracts/${application.contract_id}`}>Open contract</Link>;
  }
  const ready = application.status === 'selected' || (application.status === 'pending' && (!negotiation.negotiable || negotiation.agreed));
  if (!ready) return null;
  return user?.role === 'admin'
    ? <Link className="ad-btn ad-btn--primary" to="/admin/campaigns">Select in admin campaigns</Link>
    : <Link className="ad-btn ad-btn--primary" to={`/applications?select=${application.id}`}>
        {application.contract_id ? 'Continue contract' : 'Select creator'}
      </Link>;
}

export function ApplicationDetail() {
  const { applicationId } = useParams();
  const { user } = useAuth();
  const id = Number(applicationId);
  const [data, setData] = useState<ApplicationDetails | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    getApplicationDetails(id)
      .then((next) => { setData(next); setError(''); })
      .catch((err) => setError(apiError(err, 'Could not load this application.')));
  }, [id]);

  useEffect(() => {
    setData(null);
    reload();
    const timer = window.setInterval(() => document.visibilityState === 'visible' && reload(), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [reload]);

  // Ignore a late response that belongs to a previously opened application.
  const current = data && data.application.id === id ? data : null;

  const body = (
    <div className="ad-wrap">
      <div className="ad-top">
        <Link to="/applications" className="ad-link">Back to applications</Link>
        {current?.viewer_role === 'brand' && <BrandNextStep data={current} />}
        {current?.viewer_role === 'creator' && current.application.contract_id && (
          <Link className="ad-btn ad-btn--primary" to={`/contracts/${current.application.contract_id}`}>Open contract</Link>
        )}
      </div>
      {error && <div className="ad-error" role="alert">{error}</div>}
      {!current && !error && <p className="ad-muted">Loading application…</p>}
      {current && (
        <div className="ad-grid" key={id}>
          {current.viewer_role === 'creator' ? <CampaignCard data={current} /> : <CreatorCard data={current} />}
          <div className="ad-column">
            {current.viewer_role === 'creator' && <QuickQuestions items={current.quick_questions} />}
            <Negotiation data={current} onData={setData} reload={reload} />
          </div>
        </div>
      )}
    </div>
  );

  return user?.role === 'business'
    ? <AppLayout title="Application details" showNotifications>{body}</AppLayout>
    : <div className="ad-page"><PublicNavbar />{body}</div>;
}
