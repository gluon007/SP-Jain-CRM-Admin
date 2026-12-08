import type { UserDetailsData } from '../../../types/crm';
import {
  createFieldHelpers,
  DetailFieldGrid,
  DetailTable,
  FormCard,
  YES_NO,
} from '../detailFieldPrimitives';
import { EducationBlockCard } from '../EducationBlockCard';

interface AcademicProps {
  details: UserDetailsData;
  editing: boolean;
  onUpdateDetails: (updater: (prev: UserDetailsData) => UserDetailsData) => void;
}

export function EducationalDetailsSection({ details, editing, onUpdateDetails }: AcademicProps) {
  return (
    <div className="fds-card-stack">
      <EducationBlockCard
        blockKey="postGraduation"
        title="Post-Graduation Details"
        tag="Postgraduate"
        marksLabel="Post-Graduation % / CGPA"
        degreeLabel="Post-Graduation Degree"
        block={details.education.postGraduation}
        editing={editing}
        onUpdateDetails={onUpdateDetails}
      />
      <EducationBlockCard
        blockKey="graduation"
        title="Graduation Details"
        tag="Undergraduate"
        marksLabel="Graduation % / CGPA"
        degreeLabel="Bachelor's Degree"
        block={details.education.graduation}
        editing={editing}
        onUpdateDetails={onUpdateDetails}
      />
      <FormCard
        title="Semester / Year-Wise Marks"
        tag={`${details.education.semesterMarks.length} entries`}
      >
        <DetailFieldGrid
          items={[{ label: 'Select Type', value: details.education.marksType }]}
        />
        <DetailTable
          headers={['Semester / Year', 'Obtained Marks', 'Maximum Marks']}
          rows={details.education.semesterMarks.map((r) => [
            r.term,
            r.obtainedMarks,
            r.maxMarks,
          ])}
        />
      </FormCard>
      <EducationBlockCard
        blockKey="grade12"
        title="Year 12"
        tag="Higher Secondary"
        marksLabel="Y12 Final Grade"
        block={details.education.grade12}
        editing={editing}
        onUpdateDetails={onUpdateDetails}
      />
      <EducationBlockCard
        blockKey="grade10"
        title="Grade 10"
        tag="Secondary"
        marksLabel="G10 Final Grade"
        block={details.education.grade10}
        editing={editing}
        onUpdateDetails={onUpdateDetails}
      />
    </div>
  );
}

export function EvaluationTestSection({ details, editing, onUpdateDetails }: AcademicProps) {
  const { select, patchGroup } = createFieldHelpers(editing, onUpdateDetails);

  return (
    <FormCard
      title="Admission Test Scores"
      tag={`${details.evaluationTests.rows.length} entries`}
    >
      <DetailFieldGrid
        items={[
          {
            label: 'Have you gone through any Entrance / Evaluation Test?',
            value: details.evaluationTests.hasEvaluationTest,
            editControl: select(
              details.evaluationTests.hasEvaluationTest,
              YES_NO,
              patchGroup('evaluationTests')('hasEvaluationTest'),
              'Have you gone through any Entrance / Evaluation Test?',
            ),
          },
        ]}
      />
      <DetailTable
        headers={['Test Type', 'Score / Percentile', 'Registration Number', 'Test Date']}
        rows={details.evaluationTests.rows.map((r) => [
          r.testName,
          r.score,
          r.registrationNo,
          r.testDate,
        ])}
      />
      <DetailFieldGrid
        columns={3}
        items={[
          { label: 'English Test', value: details.englishProficiency.englishTest },
          { label: 'English Test Score', value: details.englishProficiency.englishTestScore },
          {
            label: 'English Test Registration Number',
            value: details.englishProficiency.englishTestRegistration,
          },
        ]}
      />
    </FormCard>
  );
}

export function CertificatesSection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="Additional Certificates" tag={`${details.certificates.length} entries`}>
      <DetailTable
        headers={['Year', 'Education Type', 'Certification Name', 'Institute / University', 'City']}
        rows={details.certificates.map((r) => [
          r.year,
          r.educationType,
          r.name,
          r.issuer,
          r.city,
        ])}
      />
    </FormCard>
  );
}

export function FamilyDetailsSection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="Family Members" tag={`${details.family.length} members`}>
      <DetailTable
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
      />
    </FormCard>
  );
}

export function EmploymentDetailsSection({ details, editing, onUpdateDetails }: AcademicProps) {
  const { select, patchGroup } = createFieldHelpers(editing, onUpdateDetails);

  return (
    <FormCard
      title="Work Experience, Internship & Articleship"
      tag={`${details.employment.rows.length} entries`}
    >
      <DetailFieldGrid
        items={[
          {
            label: 'Do you have any Work Experience, Internship or Articleship?',
            value: details.employment.hasWorkExperience,
            editControl: select(
              details.employment.hasWorkExperience,
              YES_NO,
              patchGroup('employment')('hasWorkExperience'),
              'Do you have any Work Experience, Internship or Articleship?',
            ),
          },
        ]}
      />
      <DetailTable
        headers={[
          'Company / Organisation',
          'Designation',
          'Industry Type',
          'Job Type',
          'Date of Joining',
          'Date of Leaving',
        ]}
        rows={details.employment.rows.map((r) => [
          r.organization,
          r.designation,
          r.industry,
          r.employmentType,
          r.fromDate,
          r.toDate,
        ])}
      />
    </FormCard>
  );
}

export function DocumentDetailsSection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="UPLOAD DOCUMENT(S)" tag={`${details.documents.length} files`}>
      <DetailTable
        headers={['Document Name', 'Program', 'Description', 'Size', 'Uploaded', 'Status']}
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
    </FormCard>
  );
}
