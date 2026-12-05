import type { ReactNode } from 'react';
import type { ApplicationRecord, EducationBlock, UserDetailsData } from '../../types/crm';
import { InstitutionLogo } from '../../components/ui/InstitutionLogo';

interface PrintableApplicationSheetProps {
  record: ApplicationRecord;
  details: UserDetailsData;
}

function PrintSection({
  index,
  title,
  count,
  compact = false,
  children,
}: {
  index: string;
  title: string;
  count?: number;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={compact ? 'print-section print-section-compact' : 'print-section'}>
      <div className="print-section-head">
        <div className="print-section-head-left">
          <span className="print-section-num">{index}</span>
          <h2>{title}</h2>
        </div>
        {count !== undefined && (
          <span className="print-section-count">
            {count} {count === 1 ? 'record' : 'records'}
          </span>
        )}
      </div>
      <div className="print-section-body">{children}</div>
    </section>
  );
}

/** Formats Yes/No values into semantic green/yellow chips and breaks `- bullet` text cleanly. */
function PrintValue({ raw }: { raw: string }) {
  const value = raw?.trim() ?? '';
  if (!value || value === '--Please Select--') {
    return <span className="print-muted">Not provided</span>;
  }

  if (/^yes$/i.test(value)) {
    return <span className="print-chip print-chip-yes">Yes</span>;
  }
  if (/^no$/i.test(value)) {
    return <span className="print-chip print-chip-no">No</span>;
  }
  if (/^(submitted|uploaded|verified|paid|completed)$/i.test(value)) {
    return <span className="print-chip print-chip-yes">{value}</span>;
  }
  if (/^(pending|under review|draft|awaited)$/i.test(value)) {
    return <span className="print-chip print-chip-no">{value}</span>;
  }

  // Format pasted "- item - item" achievement lists into clean bullets
  if (value.startsWith('- ') && value.includes(' - ')) {
    const items = value
      .split(/\s+-\s+/)
      .map((item) => item.replace(/^-\s*/, '').trim())
      .filter(Boolean);
    if (items.length > 1) {
      return (
        <ul className="print-bullets">
          {items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      );
    }
  }

  return <>{value}</>;
}

function PrintGrid({
  items,
  columns = 3,
}: {
  items: Array<[string, string]>;
  columns?: 2 | 3;
}) {
  return (
    <div className={columns === 2 ? 'print-grid print-grid-2' : 'print-grid'}>
      {items.map(([label, value]) => {
        const clean = value?.trim() ?? '';
        const isYesNo = /^(yes|no)$/i.test(clean);
        const isWide = label.length > 42 || clean.length > 52;
        const classes = ['print-row'];
        if (isYesNo) classes.push('print-row-inline');
        if (isWide || (isYesNo && label.length > 34)) classes.push('print-row-wide');

        return (
          <div className={classes.join(' ')} key={label}>
            <span className="print-label">{label}:</span>
            <span className="print-value">
              <PrintValue raw={value} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

function PrintTable({
  headers,
  rows,
  emptyText = 'No Records Found',
}: {
  headers: string[];
  rows: string[][];
  emptyText?: string;
}) {
  if (rows.length === 0) {
    return <div className="print-empty">{emptyText}</div>;
  }

  return (
    <table className="print-table">
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((cells, rowIndex) => (
          <tr key={rowIndex}>
            {cells.map((cell, cellIndex) => (
              <td key={cellIndex}>
                <PrintValue raw={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PrintEducationBlock({
  title,
  block,
  degreeLabel,
  marksLabel,
  isSchool = false,
}: {
  title: string;
  block: EducationBlock;
  degreeLabel?: string;
  marksLabel: string;
  isSchool?: boolean;
}) {
  const items: Array<[string, string]> = isSchool
    ? [
        [marksLabel, block.marksOrGrade],
        ['Education Type', block.educationType],
        ['Type of Schooling', block.typeOfSchooling ?? ''],
        ['Grade Type', block.gradeType ?? ''],
        ['City', block.city],
        ['Completion Year', block.completionYear],
        ['School Name', block.instituteOrSchool],
      ]
    : [
        ['Completion Year', block.completionYear],
        ['Education Type', block.educationType],
        ['Institute/College', block.instituteOrSchool],
        ['University/Board', block.universityOrBoard],
        [degreeLabel ?? 'Degree', block.degree],
        ['City', block.city],
        [marksLabel, block.marksOrGrade],
      ];

  return (
    <div className="print-subblock">
      <h4>{title}</h4>
      <PrintGrid items={items} />
    </div>
  );
}

export function PrintableApplicationSheet({
  record,
  details,
}: PrintableApplicationSheetProps) {
  const exportTimestamp = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <article className="print-sheet" aria-label="Printable User Details">
      <div className="print-watermark" aria-hidden="true">
        <InstitutionLogo decorative />
      </div>

      <table className="print-layout-table" role="presentation">
        <tbody>
          <tr>
            <td className="print-layout-cell">
              <div className="print-header">
        <div className="print-masthead">
          <InstitutionLogo />
          <div className="print-doc-ref">
            <span className="print-doc-eyebrow">ONLINE APPLICATION DETAILS (2018-19)</span>
            <div>Application No: {record.applicationNumber || 'Not generated'}</div>
            <div>Generated {exportTimestamp}</div>
          </div>
        </div>

        <div className="print-applicant-header">
          <div className="print-applicant-main">
            <h1>{record.name}</h1>
            <p className="print-applicant-sub">
              {record.email} · {record.contact}
            </p>
          </div>
          <div className="print-applicant-facts">
            <div>
              <span>User ID</span>
              <strong>{record.userId}</strong>
            </div>
            <div>
              <span>Applied</span>
              <strong>
                {record.date || '—'} · {record.source}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <PrintSection index="01" title="Personal Details">
        <PrintGrid
          items={[
            ['Employee ID', record.emplId],
            ['Application Number', record.applicationNumber],
            ['User ID', record.userId],
            ['Admission', details.admissionTermCode],
            ['Program', record.programCode],
            ['Plan', details.plan],
            ['Campus', details.campusCode],
            ['Plan 2', details.plan2],
            ['Name', record.name],
            ['Date of Birth', details.dateOfBirth],
            ['Email', record.email],
            ['Contact Number', record.contact],
            ['National ID Type', details.nationalIdType],
            ['Nationality', record.nationality],
            ['Nationality (If Others)', details.nationalityOther],
            ['Country', record.country],
            ['City', record.city],
            ['Permanent Address', details.permanentAddress],
            ['Current Address', details.currentAddress],
            ['State', record.state],
            ['Pin Code', record.postalCode],
            ['Passport Number', details.passportNumber],
            ['Passport Expiry', details.passportExpiry],
            ['Gender', details.gender],
            ['Marital Status', details.maritalStatus],
            ['PS Application Number', record.psApplicationNumber],
          ]}
        />
      </PrintSection>

      <PrintSection index="02" title="Visa Details" compact>
        <PrintGrid
          items={[
            ['Do you have VISA?', details.visa.hasVisa],
            ['Validity Period', details.visa.validityPeriod],
            ['Visa Information', details.visa.visaInformation],
            ['Country', details.visa.country],
            ['Emirates ID', details.visa.emiratesId],
            ['Visa ID', details.visa.visaId],
          ]}
        />
      </PrintSection>

      <PrintSection index="03" title="Educational Details">
        <PrintEducationBlock
          title="Post-Graduation Details"
          block={details.education.postGraduation}
          degreeLabel="Post-Graduation Degree"
          marksLabel="Post-Graduation Marks"
        />
        <PrintEducationBlock
          title="Graduation Details"
          block={details.education.graduation}
          degreeLabel="Undergraduate Degree"
          marksLabel="Graduation Marks"
        />
        <div className="print-subblock">
          <h4>Semester/Year-wise Marks Details</h4>
          <PrintTable
            headers={['Semester / Year', 'Max Marks', 'Obtained Marks', 'Percentage']}
            rows={details.education.semesterMarks.map((r) => [
              r.term,
              r.maxMarks,
              r.obtainedMarks,
              r.percentage,
            ])}
          />
        </div>
        <PrintEducationBlock
          title="12th Details"
          block={details.education.grade12}
          marksLabel="Final Grade"
          isSchool
        />
        <PrintEducationBlock
          title="10th Details"
          block={details.education.grade10}
          marksLabel="Final Grade"
          isSchool
        />
      </PrintSection>

      <PrintSection
        index="04"
        title="Evaluation Test Details"
        count={details.evaluationTests.rows.length}
        compact
      >
        <PrintGrid
          items={[['Any Evaluation Test', details.evaluationTests.hasEvaluationTest]]}
        />
        <PrintTable
          headers={['Test Name', 'Score / Percentile', 'Test Date', 'Registration No']}
          rows={details.evaluationTests.rows.map((r) => [
            r.testName,
            r.score,
            r.testDate,
            r.registrationNo,
          ])}
        />
      </PrintSection>

      <PrintSection
        index="05"
        title="Additional Certificate Details"
        count={details.certificates.length}
        compact
      >
        <PrintTable
          headers={['Certificate Name', 'Issuing Organization', 'Year', 'Grade / Score']}
          rows={details.certificates.map((r) => [r.name, r.issuer, r.year, r.score])}
        />
      </PrintSection>

      <PrintSection index="06" title="Family Details" count={details.family.length} compact>
        <PrintTable
          headers={['Relation', 'Name', 'Occupation', 'Contact', 'Email']}
          rows={details.family.map((r) => [
            r.relation,
            r.name,
            r.occupation,
            r.contact,
            r.email,
          ])}
        />
      </PrintSection>

      <PrintSection
        index="07"
        title="Employment Details"
        count={details.employment.rows.length}
        compact
      >
        <PrintGrid
          items={[['Do you have any work experience', details.employment.hasWorkExperience]]}
        />
        <PrintTable
          headers={['Organization', 'Designation', 'From', 'To', 'Duration']}
          rows={details.employment.rows.map((r) => [
            r.organization,
            r.designation,
            r.fromDate,
            r.toDate,
            r.duration,
          ])}
        />
      </PrintSection>

      <PrintSection index="08" title="Document Details" count={details.documents.length} compact>
        <PrintTable
          headers={['Document Type', 'File Name', 'Uploaded Date', 'Status']}
          rows={details.documents.map((r) => [r.type, r.fileName, r.uploadedDate, r.status])}
          emptyText="No data available."
        />
      </PrintSection>

      <PrintSection index="09" title="Other Details">
        <PrintGrid
          columns={2}
          items={[
            ['How do you plan to fund your education', details.other.fundingPlan],
            ['Specify', details.other.fundingSpecify],
            ['No. of Dependents supported by your Income', details.other.dependentsCount],
            [
              'Will the decision to Join the Program depends on you being awarded a scholarship?',
              details.other.scholarshipDependent,
            ],
            ['Do you need Campus Accommodation?', details.other.campusAccommodation],
            ['Exceptional Academic Achievements', details.other.academicAchievements],
            ['Professional Achievements', details.other.professionalAchievements],
            [
              'Extra Curricular Activities (social, political, personal, etc.)',
              details.other.extraCurricular,
            ],
            ['Sports Achievement', details.other.sportsAchievement],
            [
              "What do you plan to do after finishing a master's degree at S P Jain?",
              details.other.postDegreePlan,
            ],
            ['Are you sponsored by your company?', details.other.companySponsored],
            ['Class Session', details.other.classSession],
            ['Physical disability', details.other.physicalDisability],
            ['Language Spoken', details.other.languageSpoken],
          ]}
        />
      </PrintSection>

      <PrintSection
        index="10"
        title="Language Proficiency Details"
        count={details.languages.length}
        compact
      >
        <PrintTable
          headers={['Language', 'Read', 'Write', 'Speak', 'Certification']}
          rows={details.languages.map((r) => [
            r.language,
            r.read,
            r.write,
            r.speak,
            r.certification,
          ])}
        />
      </PrintSection>

      <PrintSection index="11" title="Reference Details">
        <PrintGrid
          columns={2}
          items={[
            [
              'Were you referred by Alumni or Active Student?',
              details.reference.referredByAlumni,
            ],
            [
              'Were you referred by Educational Consultant of S P Jain?',
              details.reference.referredByConsultant,
            ],
            ['How did you hear about S P Jain?', details.reference.heardAboutUs],
            ['Consultant Name', details.reference.consultantName],
            ['Alumni Name', details.reference.alumniName],
            ['Alumni Email', details.reference.alumniEmail],
            ['Alumni Mobile', details.reference.alumniMobile],
            ['Year', details.reference.alumniYear],
            [
              'Have you applied to SP Jain-Dubai/Mumbai/Singapore/Sydney in the past?',
              details.reference.appliedInPast,
            ],
            ['Batch', details.reference.pastBatch],
            ['Application Number', details.reference.pastApplicationNumber],
            [
              'Are you preparing for any other entrance examination? (Yes / No)?',
              details.reference.preparingOtherExam,
            ],
            [
              "Can you, please share Name of Entrance Test and your Training Institute if any? (Please note this question is just for research purpose and won't have any impact on your application)",
              details.reference.otherExamAndInstitute,
            ],
          ]}
        />
      </PrintSection>

      <PrintSection index="12" title="Registration & Form Submission Details" compact>
        <div className="print-timezone">{details.submission.timezone}</div>
        <PrintGrid
          items={[
            ['Registration Date', details.submission.registrationDate],
            ['Registration Time', details.submission.registrationTime],
            ['Submission Date', details.submission.submissionDate],
            ['Submission Time', details.submission.submissionTime],
            ['Source', details.submission.source],
          ]}
        />
      </PrintSection>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td className="print-layout-spacer-cell">
              <div className="print-footer-spacer" aria-hidden="true" />
            </td>
          </tr>
        </tfoot>
      </table>

      <div className="print-footer">
        <span>S P Jain School of Global Management · Confidential Admissions Record</span>
        <span>
          Applicant: {record.name} ({record.userId}) · App No. {record.applicationNumber}
        </span>
      </div>
    </article>
  );
}
