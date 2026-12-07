import type { ApplicationRecord } from '../../types/crm';
import { getInitials } from '../../utils/format';
import { Badge } from '../../components/ui';

interface ApplicantHeroCardProps {
  record: ApplicationRecord;
}

/** Displays top applicant identity, statuses, key facts, and progress bar. */
export function ApplicantHeroCard({ record }: ApplicantHeroCardProps) {
  const clampedProgress = Math.min(100, Math.max(0, record.progress));

  return (
    <section className="panel applicant-hero" aria-label="Applicant summary">
      <div className="applicant-hero-top">
        <div className="applicant-hero-identity">
          <span className="avatar hero-avatar">{getInitials(record.name)}</span>
          <div className="applicant-hero-heading">
            <div className="applicant-hero-title">
              <h2>{record.name}</h2>
              <span className="user-id-chip">{record.userId}</span>
            </div>
            <div className="applicant-hero-statuses">
              <Badge>{record.applicationStatus}</Badge>
              <Badge>{record.status}</Badge>
            </div>
          </div>
        </div>

        <div className="applicant-hero-submission">
          <span className="hero-fact-label">Submitted</span>
          <strong className="hero-submission-value">
            {record.date} · {record.source}
          </strong>
        </div>
      </div>

      <div className="applicant-hero-facts">
        <div className="hero-fact">
          <span className="hero-fact-label">Program &amp; Cycle</span>
          <strong className="hero-fact-value">
            {record.programCode} · {record.admissionCycle}
          </strong>
        </div>
        <div className="hero-fact">
          <span className="hero-fact-label">Campus</span>
          <strong className="hero-fact-value">{record.campus}</strong>
        </div>
        <div className="hero-fact hero-fact-email">
          <span className="hero-fact-label">Email</span>
          <strong className="hero-fact-value">{record.email}</strong>
        </div>
        <div className="hero-fact">
          <span className="hero-fact-label">PS App No</span>
          <strong className="hero-fact-value">{record.psApplicationNumber}</strong>
        </div>
        <div className="hero-fact hero-fact-progress">
          <span className="hero-fact-label">Application Progress</span>
          <div className="applicant-hero-progress">
            <span className="progress-track" aria-hidden="true">
              <span className="progress-fill" style={{ width: `${clampedProgress}%` }} />
            </span>
            <strong>{clampedProgress}%</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
