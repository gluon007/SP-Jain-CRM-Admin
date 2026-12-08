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
            label: 'How do you plan to fund your education?',
            value: details.other.fundingPlan,
            editControl: select(
              details.other.fundingPlan,
              [
                'Self-funded / Personal Savings',
                'Bank Loan Only',
                'Company Sponsorship',
                'Education Loan + Savings',
                'Scholarships / Grants',
                'Parents / Family Support',
                'Combination of Sources',
                'Government Scholarship',
              ],
              setOther('fundingPlan'),
              'Funding Plan',
            ),
          },
          { label: 'Please specify your funding source', value: details.other.fundingSpecify, editControl: input(details.other.fundingSpecify, setOther('fundingSpecify'), 'Funding Source') },
          { label: 'Number of dependents supported by your income', value: details.other.dependentsCount, editControl: input(details.other.dependentsCount, setOther('dependentsCount'), 'Dependents Count') },
          { label: 'Will your decision to join depend on receiving a scholarship?', value: details.other.scholarshipDependent, editControl: select(details.other.scholarshipDependent, YES_NO, setOther('scholarshipDependent'), 'Scholarship Dependent') },
          { label: 'Do you need campus accommodation?', value: details.other.campusAccommodation, editControl: select(details.other.campusAccommodation, YES_NO, setOther('campusAccommodation'), 'Campus Accommodation') },
          { label: 'Are you sponsored by your company?', value: details.other.companySponsored, editControl: select(details.other.companySponsored, YES_NO, setOther('companySponsored'), 'Company Sponsored') },
          { label: 'Company name', value: details.other.companyName, editControl: input(details.other.companyName, setOther('companyName'), 'Company Name') },
          { label: 'Sponsor details', value: details.other.sponsorDetails, wide: true, editControl: textarea(details.other.sponsorDetails, setOther('sponsorDetails'), 'Sponsor Details') },
          { label: 'Do you have a physical disability?', value: details.other.physicalDisability, editControl: select(details.other.physicalDisability, YES_NO, setOther('physicalDisability'), 'Physical Disability') },
          { label: 'Please provide details', value: details.other.disabilityDetails, editControl: textarea(details.other.disabilityDetails, setOther('disabilityDetails'), 'Disability Details') },
          { label: 'Language Spoken at Home', value: details.other.languageSpoken, editControl: input(details.other.languageSpoken, setOther('languageSpoken'), 'Language Spoken at Home') },
          { label: "What do you plan to do after finishing a Master's degree at SP Jain?", value: details.other.postDegreePlan, wide: true, editControl: input(details.other.postDegreePlan, setOther('postDegreePlan'), 'Post-Degree Plan') },
          { label: 'Statement of Purpose', value: details.other.sop, wide: true, editControl: textarea(details.other.sop, setOther('sop'), 'Statement of Purpose') },
          { label: 'Exceptional Academic Achievements', value: details.other.academicAchievements, wide: true, editControl: textarea(details.other.academicAchievements, setOther('academicAchievements'), 'Academic Achievements', 'Only 2000 Characters') },
          { label: 'Professional Achievements', value: details.other.professionalAchievements, wide: true, editControl: textarea(details.other.professionalAchievements, setOther('professionalAchievements'), 'Professional Achievements', 'Only 2000 Characters') },
          { label: 'Extra-Curricular Activities', value: details.other.extraCurricular, wide: true, editControl: textarea(details.other.extraCurricular, setOther('extraCurricular'), 'Extra-Curricular Activities', 'Only 2000 Characters') },
          { label: 'Sports Achievement', value: details.other.sportsAchievement, wide: true, editControl: textarea(details.other.sportsAchievement, setOther('sportsAchievement'), 'Sports Achievement') },
        ]}
      />
    </FormCard>
  );
}

export function LanguageProficiencySection({ details }: { details: UserDetailsData }) {
  return (
    <FormCard title="Additional Language Proficiencies" tag={`${details.languages.length} entries`}>
      <DetailTable
        headers={['Language Name', 'Proficiency Level']}
        rows={details.languages.map((r) => [r.language, r.proficiency])}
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
          { label: 'Have you applied to SP Jain before?', value: details.reference.appliedInPast, editControl: select(details.reference.appliedInPast, YES_NO, setRef('appliedInPast'), 'Applied Before') },
          { label: 'Batch / Year', value: details.reference.pastBatch, editControl: input(details.reference.pastBatch, setRef('pastBatch'), 'Batch / Year') },
          { label: 'Application Number', value: details.reference.pastApplicationNumber, editControl: input(details.reference.pastApplicationNumber, setRef('pastApplicationNumber'), 'Application Number') },
          { label: 'Were you referred by an educational consultant?', value: details.reference.referredByConsultant, editControl: select(details.reference.referredByConsultant, YES_NO, setRef('referredByConsultant'), 'Referred by Consultant') },
          { label: 'Consultant Name', value: details.reference.consultantName, editControl: input(details.reference.consultantName, setRef('consultantName'), 'Consultant Name') },
          { label: 'How did you hear about SP Jain?', value: details.reference.heardAboutUs, editControl: input(details.reference.heardAboutUs, setRef('heardAboutUs'), 'How Did You Hear About SP Jain?') },
          { label: 'Were you referred by an SP Jain alumnus or active student?', value: details.reference.referredByAlumni, editControl: select(details.reference.referredByAlumni, YES_NO, setRef('referredByAlumni'), 'Referred by Alumni') },
          { label: 'Alumni Student / Alumni Name', value: details.reference.alumniName, editControl: input(details.reference.alumniName, setRef('alumniName'), 'Alumni Name') },
          { label: 'Email', value: details.reference.alumniEmail, editControl: input(details.reference.alumniEmail, setRef('alumniEmail'), 'Alumni Email') },
          { label: 'Mobile Number', value: details.reference.alumniMobile, editControl: input(details.reference.alumniMobile, setRef('alumniMobile'), 'Alumni Mobile') },
          { label: 'Year (Batch/Graduation Year)', value: details.reference.alumniYear, editControl: input(details.reference.alumniYear, setRef('alumniYear'), 'Alumni Year') },
          { label: 'Are you preparing for any other entrance examination?', value: details.reference.preparingOtherExam, editControl: select(details.reference.preparingOtherExam, YES_NO, setRef('preparingOtherExam'), 'Preparing Other Exams') },
          { label: 'Entrance Examination', value: details.reference.examName, editControl: input(details.reference.examName, setRef('examName'), 'Entrance Examination') },
          { label: 'If other, please specify the name of the examination and the institute', value: details.reference.otherExamAndInstitute, wide: true, editControl: input(details.reference.otherExamAndInstitute, setRef('otherExamAndInstitute'), 'Other Exam And Institute') },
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
          { label: 'Registration Year', value: details.submission.registrationYear },
          { label: 'Registration Date', value: details.submission.registrationDate },
          { label: 'Registration Time', value: details.submission.registrationTime },
          { label: 'Submission Date', value: details.submission.submissionDate },
          { label: 'Submission Time', value: details.submission.submissionTime },
        ]}
      />
    </FormCard>
  );
}
