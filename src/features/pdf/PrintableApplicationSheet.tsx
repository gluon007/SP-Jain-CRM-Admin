import type { ReactNode } from 'react';
import type { ApplicationRecord, EducationBlock, UserDetailsData } from '../../types/crm';
import { InstitutionLogo } from '../../components/ui';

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
  if (/^(pending|draft|awaited|not submitted)$/i.test(value)) {
    return <span className="print-chip print-chip-no">{value}</span>;
  }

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
  emptyText,
  dense = false,
}: {
  headers: string[];
  rows: string[][];
  emptyText: string;
  dense?: boolean;
}) {
  if (rows.length === 0) {
    return <div className="print-empty">{emptyText}</div>;
  }

  return (
    <table className={dense ? 'print-table print-table-dense' : 'print-table'}>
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

function PrintEducationSubblock({
  title,
  block,
  prefix,
  isSchool = false,
}: {
  title: string;
  block: EducationBlock;
  prefix: 'PG' | 'Grad' | 'Y12' | 'G10';
  isSchool?: boolean;
}) {
  const items: Array<[string, string]> = isSchool
    ? [
        [`${prefix} Grade Type`, block.gradeType ?? ''],
        [`${prefix} Education Type`, block.educationType],
        [`${prefix} Final Grade`, block.marksOrGrade],
        [`${prefix} Completion Year`, block.completionYear],
        [`${prefix} School Name`, block.instituteOrSchool],
        [`${prefix} Type of Schooling`, block.typeOfSchooling ?? ''],
        [`${prefix} City`, block.city],
      ]
    : prefix === 'PG'
      ? [
          ['PG Completion Year', block.completionYear],
          ['PG Education Type', block.educationType],
          ['PG University / Board', block.universityOrBoard],
          ['Post-Graduation Degree', block.degree],
          ['Post-Graduation % / CGPA', block.marksOrGrade],
          ['PG University / Institute / College with Campus Name', block.instituteOrSchool],
          ['PG City', block.city],
        ]
      : [
          ['Grad Completion Year', block.completionYear],
          ['Grad Education Type', block.educationType],
          ['Grad University / Board', block.universityOrBoard],
          ["Bachelor's Degree", block.degree],
          ['Graduation % / CGPA', block.marksOrGrade],
          ['Grad University / Institute / College with Campus Name', block.instituteOrSchool],
          ['Grad City', block.city],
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
  const fullName = [details.firstName, details.middleName, details.lastName]
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ') || record.name;

  const systemApplicationStatus =
    record.applicationStatus === 'Completed' ? 'Submitted' : 'Draft';

  const exportTimestamp = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Singapore',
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
                    <span className="print-doc-eyebrow">
                      ONLINE APPLICATION DETAILS · REGISTRATION YEAR {details.submission.registrationYear}
                    </span>
                    <div>Application No: {record.applicationNumber || 'Not assigned'}</div>
                    <div>
                      Generated on {exportTimestamp} ({details.submission.timezone})
                    </div>
                  </div>
                </div>

                <div className="print-applicant-header">
                  <div className="print-applicant-main">
                    <h1>{fullName}</h1>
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
                      <span>Program</span>
                      <strong>{record.program}</strong>
                    </div>
                    <div>
                      <span>Campus</span>
                      <strong>{record.campus}</strong>
                    </div>
                    <div>
                      <span>Admission Cycle</span>
                      <strong>{record.admissionCycle}</strong>
                    </div>
                    <div>
                      <span>Specialization</span>
                      <strong>{details.specialization || 'Not applicable'}</strong>
                    </div>
                    <div>
                      <span>Application Status</span>
                      <strong>{systemApplicationStatus}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* 01 · Personal */}
              <PrintSection index="01" title="Personal">
                <div className="print-subblock">
                  <h4>Program Information</h4>
                  <PrintGrid
                    items={[
                      ['Program', record.program],
                      ['Admission Cycle', record.admissionCycle],
                      ['Campus', record.campus],
                      ['Specialization', details.specialization || 'Not applicable'],
                      ['Second Choice', details.secondChoice || 'None'],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Personal Identity</h4>
                  <PrintGrid
                    items={[
                      ['First Name', details.firstName || record.firstName],
                      ['Middle Name', details.middleName],
                      ['Last Name', details.lastName || record.lastName],
                      ['Date of Birth', details.dateOfBirth],
                      ['Gender', details.gender],
                      ['Marital Status', details.maritalStatus],
                      ['Nationality', record.nationality],
                      ['Other Nationality', details.nationalityOther],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Contact Information</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      ['Email Address', record.email],
                      ['Phone Number', record.contact],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Identity &amp; Passport</h4>
                  <PrintGrid
                    items={[
                      ['National ID Type', details.nationalIdType],
                      ['Passport / ID Number', details.passportNumber],
                      ['Passport Expiry', details.passportExpiry],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Visa Information</h4>
                  <PrintGrid
                    items={[
                      ['Do you hold a valid visa?', details.visa.hasVisa],
                      ['Visa Validity', details.visa.visaValidity],
                      ['Visa Type', details.visa.visaType],
                      ['Visa Country', details.visa.visaCountry],
                      ['Visa Number', details.visa.visaNumber],
                      ['Emirates ID', details.visa.emiratesId],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Address</h4>
                  <PrintGrid
                    items={[
                      ['Country', record.country],
                      ['State / Province', record.state],
                      ['City', record.city],
                      ['PIN / Postal / ZIP Code', record.postalCode],
                      ['Permanent Address', details.permanentAddress],
                      ['Current Address', details.currentAddress],
                      [
                        'Current address is same as permanent address',
                        details.sameAddress,
                      ],
                    ]}
                  />
                </div>
              </PrintSection>

              {/* 02 · Academic */}
              <PrintSection index="02" title="Academic">
                <PrintEducationSubblock
                  title="Post-Graduation"
                  block={details.education.postGraduation}
                  prefix="PG"
                />
                <PrintEducationSubblock
                  title="Graduation"
                  block={details.education.graduation}
                  prefix="Grad"
                />

                <div className="print-subblock">
                  <h4>Semester / Year-Wise Marks</h4>
                  <PrintGrid
                    columns={2}
                    items={[['Select Type', details.education.marksType]]}
                  />
                  <PrintTable
                    headers={['Semester / Year', 'Obtained Marks', 'Maximum Marks']}
                    rows={details.education.semesterMarks.map((r) => [
                      r.term,
                      r.obtainedMarks,
                      r.maxMarks,
                    ])}
                    emptyText="No semester / year-wise marks added."
                  />
                </div>

                <PrintEducationSubblock
                  title="Year 12"
                  block={details.education.grade12}
                  prefix="Y12"
                  isSchool
                />
                <PrintEducationSubblock
                  title="Grade 10"
                  block={details.education.grade10}
                  prefix="G10"
                  isSchool
                />

                <div className="print-subblock">
                  <h4>Additional Certificates</h4>
                  <PrintTable
                    headers={[
                      'Year',
                      'Education Type',
                      'Certification Name',
                      'Institute / University',
                      'City',
                    ]}
                    rows={details.certificates.map((r) => [
                      r.year,
                      r.educationType,
                      r.name,
                      r.issuer,
                      r.city,
                    ])}
                    emptyText="No additional certificates added."
                  />
                </div>

                <div className="print-subblock">
                  <h4>Admission Test Scores</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      [
                        'Have you gone through any Entrance / Evaluation Test?',
                        details.evaluationTests.hasEvaluationTest,
                      ],
                    ]}
                  />
                  <PrintTable
                    headers={['Test Type', 'Score / Percentile', 'Registration Number', 'Test Date']}
                    rows={details.evaluationTests.rows.map((r) => [
                      r.testName,
                      r.score,
                      r.registrationNo,
                      r.testDate,
                    ])}
                    emptyText="No test scores added yet."
                  />
                </div>

                <div className="print-subblock">
                  <h4>English Proficiency</h4>
                  <PrintGrid
                    items={[
                      ['English Test', details.englishProficiency.englishTest],
                      ['English Test Score', details.englishProficiency.englishTestScore],
                      [
                        'English Test Registration Number',
                        details.englishProficiency.englishTestRegistration,
                      ],
                    ]}
                  />
                </div>
              </PrintSection>

              {/* 03 · Experience */}
              <PrintSection
                index="03"
                title="Experience"
                count={details.employment.rows.length}
                compact
              >
                <PrintGrid
                  columns={2}
                  items={[
                    [
                      'Do you have any Work Experience, Internship or Articleship?',
                      details.employment.hasWorkExperience,
                    ],
                  ]}
                />
                {details.employment.rows.length === 0 ? (
                  <div className="print-empty">No work experience entries added.</div>
                ) : (
                  details.employment.rows.map((row, idx) => (
                    <div className="print-subblock" key={idx}>
                      <h4>
                        Experience {idx + 1} · {row.organization}
                      </h4>
                      <PrintGrid
                        items={[
                          ['Company / Organisation', row.organization],
                          ['Designation', row.designation],
                          ['Industry Type', row.industry],
                          ['Job Type', row.employmentType],
                          ['Location', row.location],
                          ['Date of Joining', row.fromDate],
                          ['Date of Leaving', row.toDate],
                          ['Currently Working Here', row.currentlyWorking],
                          ['Currency Type', row.salaryCurrency],
                          ['Annual Salary', row.annualSalary],
                          ['Roles / Key Responsibility Areas (KRA)', row.responsibilities],
                        ]}
                      />
                    </div>
                  ))
                )}
              </PrintSection>

              {/* 04 · Family */}
              <PrintSection index="04" title="Family" count={details.family.length} compact>
                <PrintTable
                  dense
                  headers={[
                    'Relation',
                    'Full Name',
                    'Email',
                    'Contact Number',
                    'Age',
                    'Qualification',
                    'Occupation',
                    'Currency Type',
                    'Annual Income',
                  ]}
                  rows={details.family.map((r) => [
                    r.relation,
                    r.name,
                    r.email,
                    r.contact,
                    r.age,
                    r.qualification,
                    r.occupation,
                    r.incomeCurrency,
                    r.annualIncome,
                  ])}
                  emptyText="No family members added."
                />
              </PrintSection>

              {/* 05 · Other */}
              <PrintSection index="05" title="Other">
                <div className="print-subblock">
                  <h4>Achievements &amp; Activities</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      [
                        'Exceptional Academic Achievements',
                        details.other.academicAchievements,
                      ],
                      ['Sports Achievement', details.other.sportsAchievement],
                      [
                        'Professional Achievements',
                        details.other.professionalAchievements,
                      ],
                      ['Extra-Curricular Activities', details.other.extraCurricular],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Statement of Purpose</h4>
                  <PrintGrid
                    columns={2}
                    items={[['Statement of Purpose', details.other.sop]]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Education Funding &amp; Plans</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      [
                        'How do you plan to fund your education?',
                        details.other.fundingPlan,
                      ],
                      [
                        'Please specify your funding source',
                        details.other.fundingSpecify,
                      ],
                      [
                        'Will your decision to join depend on receiving a scholarship?',
                        details.other.scholarshipDependent,
                      ],
                      [
                        'Number of dependents supported by your income',
                        details.other.dependentsCount,
                      ],
                      [
                        'Do you need campus accommodation?',
                        details.other.campusAccommodation,
                      ],
                      [
                        "What do you plan to do after finishing a Master's degree at SP Jain?",
                        details.other.postDegreePlan,
                      ],
                      [
                        'Are you sponsored by your company?',
                        details.other.companySponsored,
                      ],
                      ['Company name', details.other.companyName],
                      ['Sponsor details', details.other.sponsorDetails],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Accessibility &amp; Disability</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      [
                        'Do you have a physical disability?',
                        details.other.physicalDisability,
                      ],
                      ['Please provide details', details.other.disabilityDetails],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Language Proficiency</h4>
                  <PrintGrid
                    columns={2}
                    items={[['Language Spoken at Home', details.other.languageSpoken]]}
                  />
                  <PrintTable
                    headers={['Language Name', 'Proficiency Level']}
                    rows={details.languages.map((r) => [r.language, r.proficiency])}
                    emptyText="No additional languages added."
                  />
                </div>

                <div className="print-subblock">
                  <h4>UPLOAD DOCUMENT(S)</h4>
                  <p className="print-note">
                    All documents should be in PDF,JPEG,JPG,PNG,DOC,DOCX format and should be less
                    than 2Mb each.
                  </p>
                  <PrintTable
                    dense
                    headers={[
                      'Document Name',
                      'Program',
                      'Description',
                      'Size',
                      'Uploaded',
                      'Status',
                    ]}
                    rows={details.documents.map((r) => [
                      r.documentName,
                      r.program,
                      r.description,
                      r.size,
                      r.uploadedDate,
                      r.status,
                    ])}
                    emptyText="No documents uploaded."
                  />
                </div>
              </PrintSection>

              {/* 06 · References */}
              <PrintSection index="06" title="References">
                <div className="print-subblock">
                  <h4>Previous SP Jain Application</h4>
                  <PrintGrid
                    items={[
                      ['Have you applied to SP Jain before?', details.reference.appliedInPast],
                      ['Batch / Year', details.reference.pastBatch],
                      ['Application Number', details.reference.pastApplicationNumber],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Educational Consultant</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      [
                        'Were you referred by an educational consultant?',
                        details.reference.referredByConsultant,
                      ],
                      ['Consultant Name', details.reference.consultantName],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>How Did You Hear About SP Jain?</h4>
                  <PrintGrid
                    columns={2}
                    items={[['How did you hear about SP Jain?', details.reference.heardAboutUs]]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Alumni or Active Student Referral</h4>
                  <PrintGrid
                    items={[
                      [
                        'Were you referred by an SP Jain alumnus or active student?',
                        details.reference.referredByAlumni,
                      ],
                      ['Alumni Student / Alumni Name', details.reference.alumniName],
                      ['Email', details.reference.alumniEmail],
                      ['Mobile Number', details.reference.alumniMobile],
                      ['Year (Batch/Graduation Year)', details.reference.alumniYear],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Other Entrance Examination</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      [
                        'Are you preparing for any other entrance examination?',
                        details.reference.preparingOtherExam,
                      ],
                      ['Entrance Examination', details.reference.examName],
                      [
                        'If other, please specify the name of the examination and the institute',
                        details.reference.otherExamAndInstitute,
                      ],
                    ]}
                  />
                </div>

                <div className="print-subblock">
                  <h4>Declaration &amp; Terms</h4>
                  <PrintGrid
                    columns={2}
                    items={[
                      [
                        'I have read and agree to the declaration and terms above',
                        details.reference.declarationAccepted,
                      ],
                      [
                        'I undertake to present the original documents upon demand',
                        details.reference.originalDocsUndertakingAccepted,
                      ],
                    ]}
                  />
                </div>
              </PrintSection>

              {/* 07 · System Submission Metadata */}
              <PrintSection index="07" title="Submission Details" compact>
                <div className="print-timezone">{details.submission.timezone}</div>
                <PrintGrid
                  items={[
                    ['Application Status', systemApplicationStatus],
                    ['Registration Year', details.submission.registrationYear],
                    ['Registration Date', details.submission.registrationDate],
                    ['Registration Time', details.submission.registrationTime],
                    ['Submission Date', details.submission.submissionDate || 'Not submitted'],
                    ['Submission Time', details.submission.submissionTime || 'Not submitted'],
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
        <span>
          S P Jain School of Global Management · Registration Year {details.submission.registrationYear}
        </span>
        <span>
          Candidate: {fullName} ({record.userId}) · App No.{' '}
          {record.applicationNumber || 'Not assigned'} · {details.submission.timezone}
        </span>
      </div>
    </article>
  );
}
