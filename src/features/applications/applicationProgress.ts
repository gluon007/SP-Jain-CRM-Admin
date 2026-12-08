import type { UserDetailSectionId } from '../../data/applicationDetails';
import type { ApplicationRecord, UserDetailsData } from '../../types/crm';

export type FdsTabId =
  | 'Personal'
  | 'Academic'
  | 'Experience'
  | 'Family'
  | 'Other Details'
  | 'References';

export interface FdsTabDefinition {
  id: FdsTabId;
  step: number;
  stepTitle: string;
  sections: UserDetailSectionId[];
}

export const FDS_TABS: FdsTabDefinition[] = [
  {
    id: 'Personal',
    step: 1,
    stepTitle: 'Step 1: Personal Details',
    sections: ['Personal Details', 'Visa Details'],
  },
  {
    id: 'Academic',
    step: 2,
    stepTitle: 'Step 2: Educational Details',
    sections: [
      'Educational Details',
      'Additional Certificate Details',
      'Evaluation Test Details',
    ],
  },
  {
    id: 'Experience',
    step: 3,
    stepTitle: 'Step 3: Employment Details',
    sections: ['Employment Details'],
  },
  {
    id: 'Family',
    step: 4,
    stepTitle: 'Step 4: Family Details',
    sections: ['Family Details'],
  },
  {
    id: 'Other Details',
    step: 5,
    stepTitle: 'Step 5: Other Details',
    sections: ['Other Details', 'Language Proficiency Details', 'Document Details'],
  },
  {
    id: 'References',
    step: 6,
    stepTitle: 'Step 6: References',
    sections: ['Reference Details', 'Registration & Form Submission Details'],
  },
];

function pctFilled(values: Array<string | undefined>): number {
  if (values.length === 0) return 0;
  const filled = values.filter(
    (v) => Boolean(v && v.trim() && v.trim() !== '--Please Select--'),
  ).length;
  return Math.round((filled / values.length) * 100);
}

/** Computes completion percentage per FDS registration step tab. */
export function computeTabProgress(
  record: ApplicationRecord,
  details: UserDetailsData,
): Record<FdsTabId, number> {
  const { education, employment, family, other, reference, submission } = details;
  return {
    Personal: pctFilled([
      record.userId,
      record.program,
      record.admissionCycle,
      record.campus,
      details.specialization,
      record.name,
      details.dateOfBirth,
      record.email,
      record.contact,
      details.passportNumber,
      details.passportExpiry,
      record.nationality,
      record.country,
      record.city,
      record.postalCode,
      details.currentAddress,
      details.permanentAddress,
      details.gender,
      details.maritalStatus,
    ]),
    Academic: pctFilled([
      education.graduation.completionYear,
      education.graduation.educationType,
      education.graduation.degree,
      education.graduation.marksOrGrade,
      education.graduation.universityOrBoard,
      education.graduation.instituteOrSchool,
      education.grade12.instituteOrSchool,
      education.grade12.marksOrGrade,
      education.grade10.instituteOrSchool,
      education.grade10.marksOrGrade,
      details.evaluationTests.hasEvaluationTest,
    ]),
    Experience:
      employment.rows.length > 0 || employment.hasWorkExperience === 'No'
        ? 100
        : employment.hasWorkExperience
          ? 25
          : 0,
    Family: family.length > 0 ? 100 : 0,
    'Other Details': pctFilled([
      other.fundingPlan,
      other.campusAccommodation,
      other.companySponsored,
      other.physicalDisability,
      other.postDegreePlan,
      other.languageSpoken,
      details.documents.length > 0 ? 'docs' : '',
      details.languages.length > 0 ? 'langs' : '',
    ]),
    References: pctFilled([
      reference.heardAboutUs,
      reference.appliedInPast,
      reference.referredByAlumni,
      reference.referredByConsultant,
      reference.preparingOtherExam,
      submission.submissionDate,
    ]),
  };
}
