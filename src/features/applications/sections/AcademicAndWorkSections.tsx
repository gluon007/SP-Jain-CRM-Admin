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
        marksLabel="Post-Graduation %/CGPA"
        degreeLabel="Post Graduate Degree"
        block={details.education.postGraduation}
        editing={editing}
        onUpdateDetails={onUpdateDetails}
      />
      <EducationBlockCard
        blockKey="graduation"
        title="Graduation Details"
        tag="Undergraduate"
        marksLabel="Graduation %/CGPA"
        degreeLabel="Bachelor's Degree"
        block={details.education.graduation}
        editing={editing}
        onUpdateDetails={onUpdateDetails}
      />
      <FormCard
        title="Semester/Year-wise Marks Details"
        tag={`${details.education.semesterMarks.length} entries`}
      >
        <DetailTable
          headers={['Semester / Year', 'Max Marks', 'Obtained Marks', 'Percentage']}
          rows={details.education.semesterMarks.map((r) => [
            r.term,
            r.maxMarks,
            r.obtainedMarks,
            r.percentage,
          ])}
        />
      </FormCard>
      <EducationBlockCard
        blockKey="grade12"
        title="12th Details"
        tag="Higher Secondary"
        marksLabel="Final Grade"
        block={details.education.grade12}
        editing={editing}
        onUpdateDetails={onUpdateDetails}
      />
      <EducationBlockCard
        blockKey="grade10"
        title="10th Details"
        tag="Secondary"
        marksLabel="Final Grade"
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
      title="Admission Test Scores Details"
      tag={`${details.evaluationTests.rows.length} entries`}
    >
      <DetailFieldGrid
        items={[
          {
            label: 'Any Evaluation Test',
            value: details.evaluationTests.hasEvaluationTest,
            editControl: select(
              details.evaluationTests.hasEvaluationTest,
              YES_NO,
              patchGroup('evaluationTests')('hasEvaluationTest'),
              'Any Evaluation Test',
            ),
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
    </FormCard>
  );
}

export function CertificatesSection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="Additional Certificate Details" tag={`${details.certificates.length} entries`}>
      <DetailTable
        headers={['Certificate Name', 'Issuing Organization', 'Year', 'Grade / Score']}
        rows={details.certificates.map((r) => [r.name, r.issuer, r.year, r.score])}
      />
    </FormCard>
  );
}

export function FamilyDetailsSection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="Family Information" tag={`${details.family.length} members`}>
      <DetailTable
        headers={['Relation', 'Name', 'Occupation', 'Contact', 'Email']}
        rows={details.family.map((r) => [r.relation, r.name, r.occupation, r.contact, r.email])}
      />
    </FormCard>
  );
}

export function EmploymentDetailsSection({ details, editing, onUpdateDetails }: AcademicProps) {
  const { select, patchGroup } = createFieldHelpers(editing, onUpdateDetails);

  return (
    <FormCard
      title="Work Experience & Articleship"
      tag={`${details.employment.rows.length} entries`}
    >
      <DetailFieldGrid
        items={[
          {
            label: 'Do you have any work experience',
            value: details.employment.hasWorkExperience,
            editControl: select(
              details.employment.hasWorkExperience,
              YES_NO,
              patchGroup('employment')('hasWorkExperience'),
              'Do you have any work experience',
            ),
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
    </FormCard>
  );
}

export function DocumentDetailsSection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="Uploaded Documents" tag={`${details.documents.length} files`}>
      <DetailTable
        headers={['Document Type', 'File Name', 'Uploaded Date', 'Status']}
        rows={details.documents.map((r) => [r.type, r.fileName, r.uploadedDate, r.status])}
        emptyText="No data available."
      />
    </FormCard>
  );
}
