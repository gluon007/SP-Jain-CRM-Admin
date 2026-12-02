import type { ReactNode } from 'react';
import type { UserDetailSectionId } from '../../data/applicationDetails';
import type { ApplicationRecord, EducationBlock, UserDetailsData } from '../../types/crm';

export interface FieldItem {
  label: string;
  value: string;
  wide?: boolean;
  editControl?: ReactNode;
}

function DetailFieldGrid({ items }: { items: FieldItem[] }) {
  return (
    <div className="kv-grid">
      {items.map((item) => (
        <div
          className={item.wide ? 'kv-item kv-item-wide' : 'kv-item'}
          key={item.label}
        >
          <span className="kv-label">{item.label}</span>
          {item.editControl ? (
            <div className="kv-control">{item.editControl}</div>
          ) : (
            <span className={item.value ? 'kv-value' : 'kv-value kv-empty'}>
              {item.value || 'Not provided'}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function DetailTable({
  headers,
  rows,
  emptyText = 'No Records Found',
}: {
  headers: string[];
  rows: string[][];
  emptyText?: string;
}) {
  if (rows.length === 0) {
    return <div className="detail-empty">{emptyText}</div>;
  }

  return (
    <div className="detail-subtable-wrap">
      <table className="detail-subtable">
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
    </div>
  );
}

function EducationSubBlock({
  title,
  tag,
  block,
  degreeLabel,
  marksLabel,
  isSchool = false,
}: {
  title: string;
  tag: string;
  block: EducationBlock;
  degreeLabel?: string;
  marksLabel: string;
  isSchool?: boolean;
}) {
  const items: FieldItem[] = isSchool
    ? [
        { label: 'School Name', value: block.instituteOrSchool, wide: true },
        { label: marksLabel, value: block.marksOrGrade },
        { label: 'Education Type', value: block.educationType },
        { label: 'Type of Schooling', value: block.typeOfSchooling ?? '' },
        { label: 'Grade Type', value: block.gradeType ?? '' },
        { label: 'City', value: block.city },
        { label: 'Completion Year', value: block.completionYear },
      ]
    : [
        { label: degreeLabel ?? 'Degree', value: block.degree },
        { label: 'Institute/College', value: block.instituteOrSchool },
        { label: 'University/Board', value: block.universityOrBoard },
        { label: marksLabel, value: block.marksOrGrade },
        { label: 'Education Type', value: block.educationType },
        { label: 'Completion Year', value: block.completionYear },
        { label: 'City', value: block.city },
      ];

  return (
    <div className="edu-card">
      <div className="edu-card-header">
        <h4>{title}</h4>
        <span className="edu-tag">{tag}</span>
      </div>
      <DetailFieldGrid items={items} />
    </div>
  );
}

interface ApplicationDetailSectionProps {
  section: UserDetailSectionId;
  record: ApplicationRecord;
  details: UserDetailsData;
  editing: boolean;
  onUpdateRecordField: (
    patch: Partial<
      Pick<
        ApplicationRecord,
        | 'email'
        | 'contact'
        | 'nationality'
        | 'city'
        | 'postalCode'
        | 'psApplicationNumber'
        | 'programCode'
      >
    >,
  ) => void;
  onUpdateDetails: (updater: (prev: UserDetailsData) => UserDetailsData) => void;
}

export function ApplicationDetailSection({
  section,
  record,
  details,
  editing,
  onUpdateRecordField,
  onUpdateDetails,
}: ApplicationDetailSectionProps) {
  const input = (value: string, onChange: (next: string) => void, ariaLabel: string) =>
    editing ? (
      <input
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    ) : undefined;

  const select = (
    value: string,
    options: string[],
    onChange: (next: string) => void,
    ariaLabel: string,
  ) =>
    editing ? (
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">--Please Select--</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ) : undefined;

  switch (section) {
    case 'Personal Details':
      return (
        <div className="section-body">
          <div className="kv-group-title">Program &amp; Identifiers</div>
          <DetailFieldGrid
            items={[
              { label: 'User ID', value: record.userId },
              { label: 'Application Number', value: record.applicationNumber },
              {
                label: 'PS Application Number',
                value: record.psApplicationNumber,
                editControl: input(
                  record.psApplicationNumber,
                  (val) => onUpdateRecordField({ psApplicationNumber: val }),
                  'PS Application Number',
                ),
              },
              { label: 'Employee ID', value: record.emplId },
              {
                label: 'Admission',
                value: details.admissionTermCode,
                editControl: input(
                  details.admissionTermCode,
                  (val) => onUpdateDetails((prev) => ({ ...prev, admissionTermCode: val })),
                  'Admission',
                ),
              },
              {
                label: 'Program',
                value: record.programCode,
                editControl: input(
                  record.programCode,
                  (val) => onUpdateRecordField({ programCode: val }),
                  'Program',
                ),
              },
              {
                label: 'Plan',
                value: details.plan,
                editControl: input(
                  details.plan,
                  (val) => onUpdateDetails((prev) => ({ ...prev, plan: val })),
                  'Plan',
                ),
              },
              {
                label: 'Plan 2',
                value: details.plan2,
                editControl: input(
                  details.plan2,
                  (val) => onUpdateDetails((prev) => ({ ...prev, plan2: val })),
                  'Plan 2',
                ),
              },
              {
                label: 'Campus',
                value: details.campusCode,
                editControl: input(
                  details.campusCode,
                  (val) => onUpdateDetails((prev) => ({ ...prev, campusCode: val })),
                  'Campus',
                ),
              },
            ]}
          />

          <div className="kv-group-title">Identity &amp; Contact</div>
          <DetailFieldGrid
            items={[
              { label: 'Name', value: record.name },
              {
                label: 'Date of Birth',
                value: details.dateOfBirth,
                editControl: input(
                  details.dateOfBirth,
                  (val) => onUpdateDetails((prev) => ({ ...prev, dateOfBirth: val })),
                  'Date of Birth',
                ),
              },
              {
                label: 'Gender',
                value: details.gender || '--Please Select--',
                editControl: select(
                  details.gender,
                  ['Male', 'Female', 'Other'],
                  (val) => onUpdateDetails((prev) => ({ ...prev, gender: val })),
                  'Gender',
                ),
              },
              {
                label: 'Marital Status',
                value: details.maritalStatus || '--Please Select--',
                editControl: select(
                  details.maritalStatus,
                  ['Single', 'Married', 'Other'],
                  (val) => onUpdateDetails((prev) => ({ ...prev, maritalStatus: val })),
                  'Marital Status',
                ),
              },
              {
                label: 'Email',
                value: record.email,
                editControl: input(
                  record.email,
                  (val) => onUpdateRecordField({ email: val }),
                  'Email',
                ),
              },
              {
                label: 'Contact Number',
                value: record.contact,
                editControl: input(
                  record.contact,
                  (val) => onUpdateRecordField({ contact: val }),
                  'Contact Number',
                ),
              },
              { label: 'National ID Type', value: details.nationalIdType },
              {
                label: 'Passport Number',
                value: details.passportNumber,
                editControl: input(
                  details.passportNumber,
                  (val) => onUpdateDetails((prev) => ({ ...prev, passportNumber: val })),
                  'Passport Number',
                ),
              },
              {
                label: 'Passport Expiry',
                value: details.passportExpiry,
                editControl: input(
                  details.passportExpiry,
                  (val) => onUpdateDetails((prev) => ({ ...prev, passportExpiry: val })),
                  'Passport Expiry',
                ),
              },
              {
                label: 'Nationality',
                value: record.nationality,
                editControl: input(
                  record.nationality,
                  (val) => onUpdateRecordField({ nationality: val }),
                  'Nationality',
                ),
              },
              { label: 'Nationality (If Others)', value: details.nationalityOther },
            ]}
          />

          <div className="kv-group-title">Address</div>
          <DetailFieldGrid
            items={[
              { label: 'Country', value: record.country },
              { label: 'State', value: record.state },
              {
                label: 'City',
                value: record.city,
                editControl: input(
                  record.city,
                  (val) => onUpdateRecordField({ city: val }),
                  'City',
                ),
              },
              {
                label: 'Pin Code',
                value: record.postalCode,
                editControl: input(
                  record.postalCode,
                  (val) => onUpdateRecordField({ postalCode: val }),
                  'Pin Code',
                ),
              },
              {
                label: 'Current Address',
                value: details.currentAddress,
                wide: true,
                editControl: input(
                  details.currentAddress,
                  (val) => onUpdateDetails((prev) => ({ ...prev, currentAddress: val })),
                  'Current Address',
                ),
              },
              {
                label: 'Permanent Address',
                value: details.permanentAddress,
                wide: true,
                editControl: input(
                  details.permanentAddress,
                  (val) => onUpdateDetails((prev) => ({ ...prev, permanentAddress: val })),
                  'Permanent Address',
                ),
              },
            ]}
          />
        </div>
      );

    case 'Visa Details':
      return (
        <div className="section-body">
          <DetailFieldGrid
            items={[
              { label: 'Do you have VISA?', value: details.visa.hasVisa },
              { label: 'Validity Period', value: details.visa.validityPeriod },
              { label: 'Visa Information', value: details.visa.visaInformation },
              { label: 'Country', value: details.visa.country },
              { label: 'Emirates ID', value: details.visa.emiratesId },
              { label: 'Visa ID', value: details.visa.visaId },
            ]}
          />
        </div>
      );

    case 'Educational Details':
      return (
        <div className="section-body edu-stack">
          <EducationSubBlock
            title="Post-Graduation Details"
            tag="Postgraduate"
            block={details.education.postGraduation}
            degreeLabel="Post_Graduation Degree"
            marksLabel="Post-Graduation Marks"
          />
          <EducationSubBlock
            title="Graduation Details"
            tag="Undergraduate"
            block={details.education.graduation}
            degreeLabel="UnderGraduate Degree"
            marksLabel="Graduation Marks"
          />
          <div className="edu-card">
            <div className="edu-card-header">
              <h4>Semester/Year-wise Marks Details</h4>
              <span className="edu-tag">
                {details.education.semesterMarks.length} entries
              </span>
            </div>
            <DetailTable
              headers={['Semester / Year', 'Max Marks', 'Obtained Marks', 'Percentage']}
              rows={details.education.semesterMarks.map((r) => [
                r.term,
                r.maxMarks,
                r.obtainedMarks,
                r.percentage,
              ])}
            />
          </div>
          <EducationSubBlock
            title="12th Details"
            tag="Higher Secondary"
            block={details.education.grade12}
            marksLabel="Final Grade"
            isSchool
          />
          <EducationSubBlock
            title="10th Details"
            tag="Secondary"
            block={details.education.grade10}
            marksLabel="Final Grade"
            isSchool
          />
        </div>
      );

    case 'Evaluation Test Details':
      return (
        <div className="section-body">
          <DetailFieldGrid
            items={[
              {
                label: 'Any Evaluation Test',
                value: details.evaluationTests.hasEvaluationTest,
              },
            ]}
          />
          <DetailTable
            headers={['Test Name', 'Score / Percentile', 'Test Date', 'Registration No']}
            rows={details.evaluationTests.rows.map((r) => [
              r.testName,
              r.score,
              r.testDate,
              r.registrationNo,
            ])}
          />
        </div>
      );

    case 'Additional Certificate Details':
      return (
        <div className="section-body">
          <DetailTable
            headers={['Certificate Name', 'Issuing Organization', 'Year', 'Grade / Score']}
            rows={details.certificates.map((r) => [r.name, r.issuer, r.year, r.score])}
          />
        </div>
      );

    case 'Family Details':
      return (
        <div className="section-body">
          <DetailTable
            headers={['Relation', 'Name', 'Occupation', 'Contact', 'Email']}
            rows={details.family.map((r) => [
              r.relation,
              r.name,
              r.occupation,
              r.contact,
              r.email,
            ])}
          />
        </div>
      );

    case 'Employment Details':
      return (
        <div className="section-body">
          <DetailFieldGrid
            items={[
              {
                label: 'Do you have any work experience',
                value: details.employment.hasWorkExperience,
              },
            ]}
          />
          <DetailTable
            headers={['Organization', 'Designation', 'From', 'To', 'Duration']}
            rows={details.employment.rows.map((r) => [
              r.organization,
              r.designation,
              r.fromDate,
              r.toDate,
              r.duration,
            ])}
          />
        </div>
      );

    case 'Document Details':
      return (
        <div className="section-body">
          <DetailTable
            headers={['Document Type', 'File Name', 'Uploaded Date', 'Status']}
            rows={details.documents.map((r) => [
              r.type,
              r.fileName,
              r.uploadedDate,
              r.status,
            ])}
            emptyText="No data available."
          />
        </div>
      );

    case 'Other Details':
      return (
        <div className="section-body">
          <DetailFieldGrid
            items={[
              { label: 'How do you plan to fund your education', value: details.other.fundingPlan },
              { label: 'Specify', value: details.other.fundingSpecify },
              {
                label: 'No. of Dependents supported by your Income',
                value: details.other.dependentsCount,
              },
              {
                label:
                  'Will the decision to Join the Program depends on you being awarded a scholarship?',
                value: details.other.scholarshipDependent,
              },
              {
                label: 'Do you need Campus Accomodation?',
                value: details.other.campusAccommodation,
              },
              { label: 'Are you sponsored by your company?', value: details.other.companySponsored },
              { label: 'Class Session', value: details.other.classSession },
              { label: 'Physical disability', value: details.other.physicalDisability },
              { label: 'Language Spoken', value: details.other.languageSpoken },
              {
                label: 'What do you plan to do after finishing a master\'s degree at S P Jain?',
                value: details.other.postDegreePlan,
                wide: true,
              },
              {
                label: 'Exceptional Academic Achievements',
                value: details.other.academicAchievements,
                wide: true,
              },
              {
                label: 'Professional Achievements',
                value: details.other.professionalAchievements,
                wide: true,
              },
              {
                label: 'Extra Curricular Activities (social, political, personal, etc.)',
                value: details.other.extraCurricular,
                wide: true,
              },
              {
                label: 'Sports Achievement',
                value: details.other.sportsAchievement,
                wide: true,
              },
            ]}
          />
        </div>
      );

    case 'Language Proficiency Details':
      return (
        <div className="section-body">
          <DetailTable
            headers={['Language', 'Read', 'Write', 'Speak', 'Certification']}
            rows={details.languages.map((r) => [
              r.language,
              r.read,
              r.write,
              r.speak,
              r.certification,
            ])}
          />
        </div>
      );

    case 'Reference Details':
      return (
        <div className="section-body">
          <DetailFieldGrid
            items={[
              {
                label: 'Were you referred by Alumni or Active Student?',
                value: details.reference.referredByAlumni,
              },
              {
                label: 'Were you referred by Educational Consultant of S P Jain?',
                value: details.reference.referredByConsultant,
              },
              {
                label: 'How did you hear about S P Jain?',
                value: details.reference.heardAboutUs,
              },
              { label: 'Consultant Name', value: details.reference.consultantName },
              { label: 'Alumni Name', value: details.reference.alumniName },
              { label: 'Alumni Email', value: details.reference.alumniEmail },
              { label: 'Alumni Mobile', value: details.reference.alumniMobile },
              { label: 'Year', value: details.reference.alumniYear },
              {
                label: 'Have you applied to SP Jain-Dubai/Mumbai/Singapore/Sydney in the past?',
                value: details.reference.appliedInPast,
              },
              { label: 'Batch', value: details.reference.pastBatch },
              { label: 'Application Number', value: details.reference.pastApplicationNumber },
              {
                label: 'Are you preparing for any other entrance examination? (Yes / No)?',
                value: details.reference.preparingOtherExam,
              },
              {
                label:
                  "Can you, please share Name of Entrance Test and your Training Institute if any? (Please note this question is just for research purpose and won't have any impact on your application)",
                value: details.reference.otherExamAndInstitute,
                wide: true,
              },
            ]}
          />
        </div>
      );

    case 'Registration & Form Submission Details':
      return (
        <div className="section-body">
          <div className="detail-timezone">{details.submission.timezone}</div>
          <DetailFieldGrid
            items={[
              { label: 'Registration Date', value: details.submission.registrationDate },
              { label: 'Registration Time', value: details.submission.registrationTime },
              { label: 'Submission Date', value: details.submission.submissionDate },
              { label: 'Submission Time', value: details.submission.submissionTime },
              { label: 'Source', value: details.submission.source },
            ]}
          />
        </div>
      );
  }
}
