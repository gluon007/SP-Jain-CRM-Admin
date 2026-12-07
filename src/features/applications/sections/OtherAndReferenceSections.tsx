import type { UserDetailsData } from '../../../types/crm';
import {
  createFieldHelpers,
  DetailFieldGrid,
  DetailTable,
  FormCard,
  YES_NO,
} from '../detailFieldPrimitives';

interface SectionEditProps {
  details: UserDetailsData;
  editing: boolean;
  onUpdateDetails: (updater: (prev: UserDetailsData) => UserDetailsData) => void;
}

export function OtherDetailsSection({ details, editing, onUpdateDetails }: SectionEditProps) {
  const { input, textarea, select, patchGroup } = createFieldHelpers(editing, onUpdateDetails);
  const setOther = patchGroup('other');

  return (
    <FormCard title="Funding, Achievements & Preferences">
      <DetailFieldGrid
        items={[
          {
            label: 'How do you plan to fund your education',
            value: details.other.fundingPlan,
            editControl: select(
              details.other.fundingPlan,
              ['Self-Funding', 'Bank Loan', 'Family / Parents', 'Company Sponsored'],
              setOther('fundingPlan'),
              'Funding Plan',
            ),
          },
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

export function LanguageProficiencySection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="Language Proficiency Details" tag={`${details.languages.length} entries`}>
      <DetailTable
        headers={['Language', 'Read', 'Write', 'Speak', 'Certification']}
        rows={details.languages.map((r) => [r.language, r.read, r.write, r.speak, r.certification])}
      />
    </FormCard>
  );
}

export function ReferenceDetailsSection({ details, editing, onUpdateDetails }: SectionEditProps) {
  const { input, select, patchGroup } = createFieldHelpers(editing, onUpdateDetails);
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

export function FormSubmissionSection({ details }: { details: UserDetailsData }) {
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
