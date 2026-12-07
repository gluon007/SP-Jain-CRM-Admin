import type { UserDetailSectionId } from '../../data/applicationDetails';
import type { ApplicationRecord, UserDetailsData } from '../../types/crm';
import {
  CertificatesSection,
  DocumentDetailsSection,
  EducationalDetailsSection,
  EmploymentDetailsSection,
  EvaluationTestSection,
  FamilyDetailsSection,
} from './sections/AcademicAndWorkSections';
import {
  FormSubmissionSection,
  LanguageProficiencySection,
  OtherDetailsSection,
  ReferenceDetailsSection,
} from './sections/OtherAndReferenceSections';
import {
  PersonalDetailsSection,
  type RecordFieldPatcher,
  VisaDetailsSection,
} from './sections/PersonalAndVisaSections';

interface ApplicationDetailSectionProps {
  section: UserDetailSectionId;
  record: ApplicationRecord;
  details: UserDetailsData;
  editing: boolean;
  onUpdateRecordField: RecordFieldPatcher;
  onUpdateDetails: (updater: (prev: UserDetailsData) => UserDetailsData) => void;
}

/** Routes each section identifier to its dedicated form card module. */
export function ApplicationDetailSection({
  section,
  record,
  details,
  editing,
  onUpdateRecordField,
  onUpdateDetails,
}: ApplicationDetailSectionProps) {
  switch (section) {
    case 'Personal Details':
      return (
        <PersonalDetailsSection
          record={record}
          details={details}
          editing={editing}
          onUpdateRecordField={onUpdateRecordField}
          onUpdateDetails={onUpdateDetails}
        />
      );
    case 'Visa Details':
      return (
        <VisaDetailsSection
          details={details}
          editing={editing}
          onUpdateDetails={onUpdateDetails}
        />
      );
    case 'Educational Details':
      return (
        <EducationalDetailsSection
          details={details}
          editing={editing}
          onUpdateDetails={onUpdateDetails}
        />
      );
    case 'Evaluation Test Details':
      return (
        <EvaluationTestSection
          details={details}
          editing={editing}
          onUpdateDetails={onUpdateDetails}
        />
      );
    case 'Additional Certificate Details':
      return <CertificatesSection details={details} />;
    case 'Family Details':
      return <FamilyDetailsSection details={details} />;
    case 'Employment Details':
      return (
        <EmploymentDetailsSection
          details={details}
          editing={editing}
          onUpdateDetails={onUpdateDetails}
        />
      );
    case 'Document Details':
      return <DocumentDetailsSection details={details} />;
    case 'Other Details':
      return (
        <OtherDetailsSection
          details={details}
          editing={editing}
          onUpdateDetails={onUpdateDetails}
        />
      );
    case 'Language Proficiency Details':
      return <LanguageProficiencySection details={details} />;
    case 'Reference Details':
      return (
        <ReferenceDetailsSection
          details={details}
          editing={editing}
          onUpdateDetails={onUpdateDetails}
        />
      );
    case 'Registration & Form Submission Details':
      return <FormSubmissionSection details={details} />;
  }
}
