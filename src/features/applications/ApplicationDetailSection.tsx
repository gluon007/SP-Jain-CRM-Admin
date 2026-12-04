import type { ReactNode } from 'react';
import type { UserDetailSectionId } from '../../data/applicationDetails';
import type { ApplicationRecord, EducationBlock, UserDetailsData } from '../../types/crm';

export interface FieldItem {
  label: string;
  value: string;
  wide?: boolean;
  verified?: boolean;
  editControl?: ReactNode;
}

const YES_NO = ['Yes', 'No'];

function DetailFieldGrid({
  items,
  columns = 2,
}: {
  items: FieldItem[];
  columns?: 2 | 3;
}) {
  return (
    <div className={columns === 3 ? 'kv-grid kv-grid-3' : 'kv-grid'}>
      {items.map((item) => {
        const isEmpty = !item.value || item.value === '--Please Select--';
        return (
          <div className={item.wide ? 'kv-item kv-item-wide' : 'kv-item'} key={item.label}>
            <span className="kv-label">{item.label}</span>
            {item.editControl ? (
              <div className="kv-control">{item.editControl}</div>
            ) : (
              <div className={isEmpty ? 'kv-readonly-box kv-empty' : 'kv-readonly-box'}>
                <span>{item.value || 'Not provided'}</span>
                {item.verified && !isEmpty && (
                  <span className="kv-check-badge" aria-hidden="true">
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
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

function FormCard({
  title,
  tag,
  children,
}: {
  title: string;
  tag?: string;
  children: ReactNode;
}) {
  return (
    <div className="fds-form-card">
      <div className="fds-card-head">
        <h4>{title}</h4>
        {tag && <span className="edu-tag">{tag}</span>}
      </div>
      {children}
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
        | 'country'
        | 'state'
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
  const input = (
    value: string,
    onChange: (next: string) => void,
    ariaLabel: string,
    placeholder?: string,
  ) =>
    editing ? (
      <input
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : undefined;

  const textarea = (
    value: string,
    onChange: (next: string) => void,
    ariaLabel: string,
    placeholder?: string,
  ) =>
    editing ? (
      <textarea
        aria-label={ariaLabel}
        placeholder={placeholder}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : undefined;

  const select = (
    value: string,
    options: string[],
    onChange: (next: string) => void,
    ariaLabel: string,
  ) =>
    editing ? (
      <select aria-label={ariaLabel} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">--Please Select--</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ) : undefined;

  const patchDetail = <K extends keyof UserDetailsData>(key: K) => (val: UserDetailsData[K]) =>
    onUpdateDetails((prev) => ({ ...prev, [key]: val }));

  const patchGroup =
    <K extends 'visa' | 'other' | 'reference' | 'employment' | 'evaluationTests'>(groupKey: K) =>
    <F extends keyof UserDetailsData[K]>(fieldKey: F) =>
    (val: UserDetailsData[K][F]) =>
      onUpdateDetails((prev) => ({
        ...prev,
        [groupKey]: { ...prev[groupKey], [fieldKey]: val },
      }));

  const renderEduCard = (
    blockKey: 'postGraduation' | 'graduation' | 'grade12' | 'grade10',
    title: string,
    tag: string,
    marksLabel: string,
    degreeLabel?: string,
  ) => {
    const block = details.education[blockKey];
    const isSchool = blockKey === 'grade12' || blockKey === 'grade10';
    const patchEdu = (key: keyof EducationBlock) => (val: string) =>
      onUpdateDetails((prev) => ({
        ...prev,
        education: { ...prev.education, [blockKey]: { ...prev.education[blockKey], [key]: val } },
      }));

    const items: FieldItem[] = isSchool
      ? [
          {
            label: 'Completion Year',
            value: block.completionYear,
            editControl: input(block.completionYear, patchEdu('completionYear'), `${title} Completion Year`, 'YYYY'),
          },
          {
            label: 'Education Type',
            value: block.educationType,
            editControl: select(block.educationType, ['Full-Time', 'Full Time', 'Part Time', 'Distance'], patchEdu('educationType'), `${title} Education Type`),
          },
          {
            label: 'School Name',
            value: block.instituteOrSchool,
            editControl: input(block.instituteOrSchool, patchEdu('instituteOrSchool'), `${title} School Name`, 'Enter school name'),
          },
          {
            label: 'Type of Schooling',
            value: block.typeOfSchooling ?? '',
            editControl: input(block.typeOfSchooling ?? '', patchEdu('typeOfSchooling'), `${title} Type of Schooling`, 'HSC, IB, CBSE, A Level...'),
          },
          {
            label: 'Grade Type',
            value: block.gradeType ?? '',
            editControl: select(block.gradeType ?? '', ['Percentage', 'CGPA', 'IB Point', 'Letter Grade', 'GPA'], patchEdu('gradeType'), `${title} Grade Type`),
          },
          {
            label: marksLabel,
            value: block.marksOrGrade,
            verified: true,
            editControl: input(block.marksOrGrade, patchEdu('marksOrGrade'), `${title} ${marksLabel}`, 'Enter percentage or grade'),
          },
          {
            label: 'City',
            value: block.city,
            editControl: input(block.city, patchEdu('city'), `${title} City`, 'City'),
          },
        ]
      : [
          {
            label: 'Completion Year',
            value: block.completionYear,
            editControl: input(block.completionYear, patchEdu('completionYear'), `${title} Completion Year`, 'YYYY'),
          },
          {
            label: 'Education Type',
            value: block.educationType,
            editControl: select(block.educationType, ['Full-Time', 'Full Time', 'Part Time', 'Distance'], patchEdu('educationType'), `${title} Education Type`),
          },
          {
            label: degreeLabel ?? 'Degree',
            value: block.degree,
            editControl: input(block.degree, patchEdu('degree'), `${title} ${degreeLabel ?? 'Degree'}`, 'Enter degree name'),
          },
          {
            label: marksLabel,
            value: block.marksOrGrade,
            verified: true,
            editControl: input(block.marksOrGrade, patchEdu('marksOrGrade'), `${title} ${marksLabel}`, 'Enter percentage or CGPA'),
          },
          {
            label: 'University / Board',
            value: block.universityOrBoard,
            editControl: input(block.universityOrBoard, patchEdu('universityOrBoard'), `${title} University / Board`, 'Enter university or board'),
          },
          {
            label: 'College / Institute Name',
            value: block.instituteOrSchool,
            editControl: input(block.instituteOrSchool, patchEdu('instituteOrSchool'), `${title} College / Institute Name`, 'Enter institute or college name'),
          },
          {
            label: 'City',
            value: block.city,
            editControl: input(block.city, patchEdu('city'), `${title} City`, 'City'),
          },
        ];

    return (
      <FormCard title={title} tag={tag}>
        <DetailFieldGrid items={items} />
      </FormCard>
    );
  };

  switch (section) {
    case 'Personal Details':
      return (
        <div className="fds-card-stack">
          <FormCard title="Program & Identifiers">
            <DetailFieldGrid
              columns={3}
              items={[
                { label: 'User ID', value: record.userId, verified: true },
                { label: 'Application Number', value: record.applicationNumber },
                {
                  label: 'PS Application Number',
                  value: record.psApplicationNumber,
                  editControl: input(record.psApplicationNumber, (v) => onUpdateRecordField({ psApplicationNumber: v }), 'PS Application Number'),
                },
                { label: 'Employee ID', value: record.emplId },
                {
                  label: 'Admission',
                  value: details.admissionTermCode,
                  editControl: input(details.admissionTermCode, patchDetail('admissionTermCode'), 'Admission'),
                },
                {
                  label: 'Program',
                  value: record.programCode,
                  editControl: input(record.programCode, (v) => onUpdateRecordField({ programCode: v }), 'Program'),
                },
                { label: 'Plan', value: details.plan, editControl: input(details.plan, patchDetail('plan'), 'Plan') },
                { label: 'Plan 2', value: details.plan2, editControl: input(details.plan2, patchDetail('plan2'), 'Plan 2') },
                { label: 'Campus', value: details.campusCode, editControl: input(details.campusCode, patchDetail('campusCode'), 'Campus') },
              ]}
            />
          </FormCard>

          <FormCard title="Identity & Contact">
            <DetailFieldGrid
              items={[
                { label: 'Name', value: record.name, verified: true },
                { label: 'Date of Birth', value: details.dateOfBirth, editControl: input(details.dateOfBirth, patchDetail('dateOfBirth'), 'Date of Birth') },
                { label: 'Gender', value: details.gender || '--Please Select--', editControl: select(details.gender, ['Male', 'Female', 'Other'], patchDetail('gender'), 'Gender') },
                { label: 'Marital Status', value: details.maritalStatus || '--Please Select--', editControl: select(details.maritalStatus, ['Single', 'Married', 'Other'], patchDetail('maritalStatus'), 'Marital Status') },
                { label: 'Email', value: record.email, verified: true, editControl: input(record.email, (v) => onUpdateRecordField({ email: v }), 'Email') },
                { label: 'Contact Number', value: record.contact, verified: true, editControl: input(record.contact, (v) => onUpdateRecordField({ contact: v }), 'Contact Number') },
                { label: 'National ID Type', value: details.nationalIdType },
                { label: 'Passport Number', value: details.passportNumber, verified: true, editControl: input(details.passportNumber, patchDetail('passportNumber'), 'Passport Number') },
                { label: 'Passport Expiry', value: details.passportExpiry, editControl: input(details.passportExpiry, patchDetail('passportExpiry'), 'Passport Expiry') },
                { label: 'Nationality', value: record.nationality, editControl: input(record.nationality, (v) => onUpdateRecordField({ nationality: v }), 'Nationality') },
                { label: 'Nationality (If Others)', value: details.nationalityOther, editControl: input(details.nationalityOther, patchDetail('nationalityOther'), 'Nationality (If Others)') },
              ]}
            />
          </FormCard>

          <FormCard title="Address Details">
            <DetailFieldGrid
              items={[
                { label: 'Country', value: record.country, editControl: input(record.country, (v) => onUpdateRecordField({ country: v }), 'Country') },
                { label: 'State', value: record.state, editControl: input(record.state, (v) => onUpdateRecordField({ state: v }), 'State') },
                { label: 'City', value: record.city, editControl: input(record.city, (v) => onUpdateRecordField({ city: v }), 'City') },
                { label: 'Pin Code', value: record.postalCode, editControl: input(record.postalCode, (v) => onUpdateRecordField({ postalCode: v }), 'Pin Code') },
                { label: 'Current Address', value: details.currentAddress, wide: true, editControl: input(details.currentAddress, patchDetail('currentAddress'), 'Current Address') },
                { label: 'Permanent Address', value: details.permanentAddress, wide: true, editControl: input(details.permanentAddress, patchDetail('permanentAddress'), 'Permanent Address') },
              ]}
            />
          </FormCard>
        </div>
      );

    case 'Visa Details': {
      const setVisa = patchGroup('visa');
      return (
        <FormCard title="Visa & Residency Details">
          <DetailFieldGrid
            items={[
              { label: 'Do you have VISA?', value: details.visa.hasVisa, editControl: select(details.visa.hasVisa, [...YES_NO, '0'], setVisa('hasVisa'), 'Do you have VISA?') },
              { label: 'Validity Period', value: details.visa.validityPeriod, editControl: input(details.visa.validityPeriod, setVisa('validityPeriod'), 'Validity Period') },
              { label: 'Visa Information', value: details.visa.visaInformation, editControl: input(details.visa.visaInformation, setVisa('visaInformation'), 'Visa Information') },
              { label: 'Country', value: details.visa.country, editControl: input(details.visa.country, setVisa('country'), 'Visa Country') },
              { label: 'Emirates ID', value: details.visa.emiratesId, editControl: input(details.visa.emiratesId, setVisa('emiratesId'), 'Emirates ID') },
              { label: 'Visa ID', value: details.visa.visaId, editControl: input(details.visa.visaId, setVisa('visaId'), 'Visa ID') },
            ]}
          />
        </FormCard>
      );
    }

    case 'Educational Details':
      return (
        <div className="fds-card-stack">
          {renderEduCard('postGraduation', 'Post-Graduation Details', 'Postgraduate', 'Post-Graduation %/CGPA', 'Post Graduate Degree')}
          {renderEduCard('graduation', 'Graduation Details', 'Undergraduate', 'Graduation %/CGPA', "Bachelor's Degree")}
          <FormCard title="Semester/Year-wise Marks Details" tag={`${details.education.semesterMarks.length} entries`}>
            <DetailTable
              headers={['Semester / Year', 'Max Marks', 'Obtained Marks', 'Percentage']}
              rows={details.education.semesterMarks.map((r) => [r.term, r.maxMarks, r.obtainedMarks, r.percentage])}
            />
          </FormCard>
          {renderEduCard('grade12', '12th Details', 'Higher Secondary', 'Final Grade')}
          {renderEduCard('grade10', '10th Details', 'Secondary', 'Final Grade')}
        </div>
      );

    case 'Evaluation Test Details':
      return (
        <FormCard title="Admission Test Scores Details" tag={`${details.evaluationTests.rows.length} entries`}>
          <DetailFieldGrid
            items={[
              {
                label: 'Any Evaluation Test',
                value: details.evaluationTests.hasEvaluationTest,
                editControl: select(details.evaluationTests.hasEvaluationTest, YES_NO, patchGroup('evaluationTests')('hasEvaluationTest'), 'Any Evaluation Test'),
              },
            ]}
          />
          <DetailTable
            headers={['Test Name', 'Score / Percentile', 'Test Date', 'Registration No']}
            rows={details.evaluationTests.rows.map((r) => [r.testName, r.score, r.testDate, r.registrationNo])}
          />
        </FormCard>
      );

    case 'Additional Certificate Details':
      return (
        <FormCard title="Additional Certificate Details" tag={`${details.certificates.length} entries`}>
          <DetailTable
            headers={['Certificate Name', 'Issuing Organization', 'Year', 'Grade / Score']}
            rows={details.certificates.map((r) => [r.name, r.issuer, r.year, r.score])}
          />
        </FormCard>
      );

    case 'Family Details':
      return (
        <FormCard title="Family Information" tag={`${details.family.length} members`}>
          <DetailTable
            headers={['Relation', 'Name', 'Occupation', 'Contact', 'Email']}
            rows={details.family.map((r) => [r.relation, r.name, r.occupation, r.contact, r.email])}
          />
        </FormCard>
      );

    case 'Employment Details':
      return (
        <FormCard title="Work Experience & Articleship" tag={`${details.employment.rows.length} entries`}>
          <DetailFieldGrid
            items={[
              {
                label: 'Do you have any work experience',
                value: details.employment.hasWorkExperience,
                editControl: select(details.employment.hasWorkExperience, YES_NO, patchGroup('employment')('hasWorkExperience'), 'Do you have any work experience'),
              },
            ]}
          />
          <DetailTable
            headers={['Organization', 'Designation', 'From', 'To', 'Duration']}
            rows={details.employment.rows.map((r) => [r.organization, r.designation, r.fromDate, r.toDate, r.duration])}
          />
        </FormCard>
      );

    case 'Document Details':
      return (
        <FormCard title="Uploaded Documents" tag={`${details.documents.length} files`}>
          <DetailTable
            headers={['Document Type', 'File Name', 'Uploaded Date', 'Status']}
            rows={details.documents.map((r) => [r.type, r.fileName, r.uploadedDate, r.status])}
            emptyText="No data available."
          />
        </FormCard>
      );

    case 'Other Details': {
      const setOther = patchGroup('other');
      return (
        <FormCard title="Funding, Achievements & Preferences">
          <DetailFieldGrid
            items={[
              { label: 'How do you plan to fund your education', value: details.other.fundingPlan, editControl: select(details.other.fundingPlan, ['Self-Funding', 'Bank Loan', 'Family / Parents', 'Company Sponsored'], setOther('fundingPlan'), 'Funding Plan') },
              { label: 'Specify', value: details.other.fundingSpecify, editControl: input(details.other.fundingSpecify, setOther('fundingSpecify'), 'Funding Specify') },
              { label: 'No. of Dependents supported by your Income', value: details.other.dependentsCount, editControl: input(details.other.dependentsCount, setOther('dependentsCount'), 'Dependents Count') },
              { label: 'Will the decision to Join the Program depends on you being awarded a scholarship?', value: details.other.scholarshipDependent, editControl: select(details.other.scholarshipDependent, YES_NO, setOther('scholarshipDependent'), 'Scholarship Dependent') },
              { label: 'Do you need Campus Accomodation?', value: details.other.campusAccommodation, editControl: select(details.other.campusAccommodation, YES_NO, setOther('campusAccommodation'), 'Campus Accommodation') },
              { label: 'Are you sponsored by your company?', value: details.other.companySponsored, editControl: select(details.other.companySponsored, ['Yes', 'No', 'Partially'], setOther('companySponsored'), 'Company Sponsored') },
              { label: 'Class Session', value: details.other.classSession, editControl: input(details.other.classSession, setOther('classSession'), 'Class Session') },
              { label: 'Physical disability', value: details.other.physicalDisability, editControl: select(details.other.physicalDisability, YES_NO, setOther('physicalDisability'), 'Physical Disability') },
              { label: 'Language Spoken', value: details.other.languageSpoken, editControl: input(details.other.languageSpoken, setOther('languageSpoken'), 'Language Spoken') },
              { label: "What do you plan to do after finishing a master's degree at S P Jain?", value: details.other.postDegreePlan, wide: true, editControl: input(details.other.postDegreePlan, setOther('postDegreePlan'), 'Post-Degree Plan') },
              { label: 'Exceptional Academic Achievements', value: details.other.academicAchievements, wide: true, editControl: textarea(details.other.academicAchievements, setOther('academicAchievements'), 'Academic Achievements', 'Only 2000 Characters') },
              { label: 'Professional Achievements', value: details.other.professionalAchievements, wide: true, editControl: textarea(details.other.professionalAchievements, setOther('professionalAchievements'), 'Professional Achievements', 'Only 2000 Characters') },
              { label: 'Extra Curricular Activities (social, political, personal, etc.)', value: details.other.extraCurricular, wide: true, editControl: textarea(details.other.extraCurricular, setOther('extraCurricular'), 'Extra Curricular Activities', 'Only 2000 Characters') },
              { label: 'Sports Achievement', value: details.other.sportsAchievement, wide: true, editControl: input(details.other.sportsAchievement, setOther('sportsAchievement'), 'Sports Achievement') },
            ]}
          />
        </FormCard>
      );
    }

    case 'Language Proficiency Details':
      return (
        <FormCard title="Language Proficiency Details" tag={`${details.languages.length} entries`}>
          <DetailTable
            headers={['Language', 'Read', 'Write', 'Speak', 'Certification']}
            rows={details.languages.map((r) => [r.language, r.read, r.write, r.speak, r.certification])}
          />
        </FormCard>
      );

    case 'Reference Details': {
      const setRef = patchGroup('reference');
      return (
        <FormCard title="Referrals & Past Applications">
          <DetailFieldGrid
            items={[
              { label: 'Were you referred by Alumni or Active Student?', value: details.reference.referredByAlumni, editControl: select(details.reference.referredByAlumni, YES_NO, setRef('referredByAlumni'), 'Referred by Alumni') },
              { label: 'Were you referred by Educational Consultant of S P Jain?', value: details.reference.referredByConsultant, editControl: select(details.reference.referredByConsultant, YES_NO, setRef('referredByConsultant'), 'Referred by Consultant') },
              { label: 'How did you hear about S P Jain?', value: details.reference.heardAboutUs, editControl: input(details.reference.heardAboutUs, setRef('heardAboutUs'), 'Heard About Us') },
              { label: 'Consultant Name', value: details.reference.consultantName, editControl: input(details.reference.consultantName, setRef('consultantName'), 'Consultant Name') },
              { label: 'Alumni Name', value: details.reference.alumniName, editControl: input(details.reference.alumniName, setRef('alumniName'), 'Alumni Name') },
              { label: 'Alumni Email', value: details.reference.alumniEmail, editControl: input(details.reference.alumniEmail, setRef('alumniEmail'), 'Alumni Email') },
              { label: 'Alumni Mobile', value: details.reference.alumniMobile, editControl: input(details.reference.alumniMobile, setRef('alumniMobile'), 'Alumni Mobile') },
              { label: 'Year', value: details.reference.alumniYear, editControl: input(details.reference.alumniYear, setRef('alumniYear'), 'Alumni Year') },
              { label: 'Have you applied to SP Jain-Dubai/Mumbai/Singapore/Sydney in the past?', value: details.reference.appliedInPast, editControl: select(details.reference.appliedInPast, YES_NO, setRef('appliedInPast'), 'Applied in Past') },
              { label: 'Batch', value: details.reference.pastBatch, editControl: input(details.reference.pastBatch, setRef('pastBatch'), 'Past Batch') },
              { label: 'Application Number', value: details.reference.pastApplicationNumber, editControl: input(details.reference.pastApplicationNumber, setRef('pastApplicationNumber'), 'Past Application Number') },
              { label: 'Are you preparing for any other entrance examination? (Yes / No)?', value: details.reference.preparingOtherExam, editControl: select(details.reference.preparingOtherExam, YES_NO, setRef('preparingOtherExam'), 'Preparing Other Exam') },
              { label: "Can you, please share Name of Entrance Test and your Training Institute if any? (Please note this question is just for research purpose and won't have any impact on your application)", value: details.reference.otherExamAndInstitute, wide: true, editControl: input(details.reference.otherExamAndInstitute, setRef('otherExamAndInstitute'), 'Other Exam And Institute') },
            ]}
          />
        </FormCard>
      );
    }

    case 'Registration & Form Submission Details':
      return (
        <FormCard title="Registration & Form Submission Details">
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
        </FormCard>
      );
  }
}
