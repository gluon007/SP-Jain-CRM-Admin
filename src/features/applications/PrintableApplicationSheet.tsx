import type { ApplicationRecord, EducationBlock, UserDetailsData } from '../../types/crm';

interface PrintableApplicationSheetProps {
  record: ApplicationRecord;
  details: UserDetailsData;
}

function PrintGrid({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="print-grid">
      {items.map(([label, value]) => (
        <div className="print-row" key={label}>
          <span className="print-label">{label}:</span>
          <span className="print-value">{value || '—'}</span>
        </div>
      ))}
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
              <td key={cellIndex}>{cell || '—'}</td>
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
  return (
    <article className="print-sheet" aria-label="Printable User Details">
      <header className="print-header">
        <div className="print-brand">
          <div className="institution-logo" role="img" aria-label="SP Jain School of Global Management">
            <div className="institution-logo-symbol">
              <img src="/assets/2ad8e.png" alt="" />
            </div>
            <div className="institution-logo-wordmark">
              <img src="/assets/2e4fc.svg" alt="" width="121" height="61" />
            </div>
          </div>
          <div>
            <h1>Application Details — {record.name}</h1>
            <p>
              User ID: {record.userId} · {record.programCode} ({record.admissionCycle}) · Campus:{' '}
              {details.campusCode}
            </p>
          </div>
        </div>
        <div className="print-meta">
          <div>Status: {record.applicationStatus}</div>
          <div>Review: {record.status}</div>
        </div>
      </header>

      <section className="print-section">
        <h2>Personal Details</h2>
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
      </section>

      <section className="print-section">
        <h2>Visa Details</h2>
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
      </section>

      <section className="print-section">
        <h2>Educational Details</h2>
        <PrintEducationBlock
          title="Post-Graduation Details"
          block={details.education.postGraduation}
          degreeLabel="Post_Graduation Degree"
          marksLabel="Post-Graduation Marks"
        />
        <PrintEducationBlock
          title="Graduation Details"
          block={details.education.graduation}
          degreeLabel="UnderGraduate Degree"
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
      </section>

      <section className="print-section">
        <h2>Evaluation Test Details</h2>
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
      </section>

      <section className="print-section">
        <h2>Additional Certificate Details</h2>
        <PrintTable
          headers={['Certificate Name', 'Issuing Organization', 'Year', 'Grade / Score']}
          rows={details.certificates.map((r) => [r.name, r.issuer, r.year, r.score])}
        />
      </section>

      <section className="print-section">
        <h2>Family Details</h2>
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
      </section>

      <section className="print-section">
        <h2>Employment Details</h2>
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
      </section>

      <section className="print-section">
        <h2>Document Details</h2>
        <PrintTable
          headers={['Document Type', 'File Name', 'Uploaded Date', 'Status']}
          rows={details.documents.map((r) => [r.type, r.fileName, r.uploadedDate, r.status])}
          emptyText="No data available."
        />
      </section>

      <section className="print-section">
        <h2>Other Details</h2>
        <PrintGrid
          items={[
            ['How do you plan to fund your education', details.other.fundingPlan],
            ['Specify', details.other.fundingSpecify],
            ['No. of Dependents supported by your Income', details.other.dependentsCount],
            [
              'Will the decision to Join the Program depends on you being awarded a scholarship?',
              details.other.scholarshipDependent,
            ],
            ['Do you need Campus Accomodation?', details.other.campusAccommodation],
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
      </section>

      <section className="print-section">
        <h2>Language Proficiency Details</h2>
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
      </section>

      <section className="print-section">
        <h2>Reference Details</h2>
        <PrintGrid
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
      </section>

      <section className="print-section">
        <h2>Registration &amp; Form Submission Details</h2>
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
      </section>
    </article>
  );
}
