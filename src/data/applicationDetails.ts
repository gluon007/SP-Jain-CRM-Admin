import type { ApplicationRecord, UserDetailsData } from '../types/crm';

export const USER_DETAIL_SECTIONS = [
  'Personal Details',
  'Visa Details',
  'Educational Details',
  'Evaluation Test Details',
  'Additional Certificate Details',
  'Family Details',
  'Employment Details',
  'Document Details',
  'Other Details',
  'Language Proficiency Details',
  'Reference Details',
  'Registration & Form Submission Details',
] as const;

export type UserDetailSectionId = (typeof USER_DETAIL_SECTIONS)[number];

const CAMPUS_CODE_MAP: Record<string, string> = {
  Dubai: 'DXB',
  Singapore: 'SGP',
  Sydney: 'SYD',
  Mumbai: 'MUM',
};

const PLAN_CODE_MAP: Record<string, string> = {
  MGB: 'MGB_MM',
  GMBA: 'GMBA_FT',
  BBA: 'BBA_UG',
};

export function createUserDetails(record: ApplicationRecord): UserDetailsData {
  if (record.details) return record.details;

  const isCompleted = record.applicationStatus === 'Completed';
  const campusCode = CAMPUS_CODE_MAP[record.campus] ?? 'SGP';
  const plan = PLAN_CODE_MAP[record.programCode] ?? `${record.programCode}_FT`;

  return {
    admissionTermCode: '2612',
    plan,
    plan2: '',
    campusCode,
    dateOfBirth: isCompleted ? '14/03/2001' : '',
    nationalIdType: 'PASS',
    nationalityOther: '',
    permanentAddress: isCompleted ? `42 Marine Lines, ${record.city}` : '',
    currentAddress: `Sector 14, ${record.city}`,
    passportNumber: isCompleted ? 'SPJNA00000' : '',
    passportExpiry: isCompleted ? '18/08/2031' : '',
    gender: '',
    maritalStatus: '',
    visa: {
      hasVisa: '0',
      validityPeriod: '',
      visaInformation: '0',
      country: '0',
      emiratesId: '',
      visaId: '',
    },
    education: {
      postGraduation: {
        completionYear: '',
        educationType: '',
        instituteOrSchool: '',
        universityOrBoard: '',
        degree: '',
        city: '',
        marksOrGrade: '',
      },
      graduation: isCompleted
        ? {
            completionYear: '2023',
            educationType: 'Full-Time',
            instituteOrSchool: 'National College of Commerce',
            universityOrBoard: 'University of Mumbai',
            degree: 'Bachelor of Commerce',
            city: record.city,
            marksOrGrade: '81.4%',
          }
        : {
            completionYear: '',
            educationType: '',
            instituteOrSchool: '',
            universityOrBoard: '',
            degree: '',
            city: '',
            marksOrGrade: '',
          },
      semesterMarks: isCompleted
        ? [
            { term: 'Year 1', maxMarks: '100', obtainedMarks: '78', percentage: '78%' },
            { term: 'Year 2', maxMarks: '100', obtainedMarks: '81', percentage: '81%' },
            { term: 'Year 3', maxMarks: '100', obtainedMarks: '84', percentage: '84%' },
          ]
        : [],
      grade12: isCompleted
        ? {
            completionYear: '2020',
            educationType: 'Full-Time',
            instituteOrSchool: 'Delhi Public School',
            universityOrBoard: 'CBSE',
            degree: '',
            city: record.city,
            marksOrGrade: '88%',
            typeOfSchooling: 'Regular',
            gradeType: 'Percentage',
          }
        : {
            completionYear: '',
            educationType: '',
            instituteOrSchool: '',
            universityOrBoard: '',
            degree: '',
            city: '',
            marksOrGrade: '',
            typeOfSchooling: '',
            gradeType: '',
          },
      grade10: isCompleted
        ? {
            completionYear: '2018',
            educationType: 'Full-Time',
            instituteOrSchool: 'Delhi Public School',
            universityOrBoard: 'CBSE',
            degree: '',
            city: record.city,
            marksOrGrade: '91%',
            typeOfSchooling: 'Regular',
            gradeType: 'Percentage',
          }
        : {
            completionYear: '',
            educationType: '',
            instituteOrSchool: '',
            universityOrBoard: '',
            degree: '',
            city: '',
            marksOrGrade: '',
            typeOfSchooling: '',
            gradeType: '',
          },
    },
    evaluationTests: {
      hasEvaluationTest: isCompleted ? 'Yes' : '',
      rows: isCompleted
        ? [
            {
              testName: 'SPJAT',
              score: '72 / 100',
              testDate: '10 Jun 2025',
              registrationNo: `SPJAT-${record.userId}`,
            },
          ]
        : [],
    },
    certificates: [],
    family: isCompleted
      ? [
          {
            relation: 'Parent',
            name: `R. ${record.lastName || 'Mehta'}`,
            occupation: 'Business',
            contact: record.contact,
            email: 'family.contact@example.com',
          },
        ]
      : [],
    employment: {
      hasWorkExperience: isCompleted ? 'Yes' : '',
      rows: isCompleted
        ? [
            {
              organization: 'Northstar Consulting',
              designation: 'Business Analyst',
              fromDate: 'Jul 2023',
              toDate: 'Dec 2024',
              duration: '18 months',
            },
          ]
        : [],
    },
    documents: isCompleted
      ? [
          {
            type: 'Passport',
            fileName: 'passport_copy.pdf',
            uploadedDate: record.date,
            status: 'Submitted',
          },
          {
            type: 'Graduation Transcript',
            fileName: 'transcript_sem1_6.pdf',
            uploadedDate: record.date,
            status: 'Submitted',
          },
        ]
      : [],
    other: {
      fundingPlan: isCompleted ? 'Family / Education Loan' : '',
      fundingSpecify: '',
      dependentsCount: 'None',
      scholarshipDependent: isCompleted ? 'No' : '',
      campusAccommodation: isCompleted ? 'Yes' : '',
      academicAchievements: '',
      professionalAchievements: '',
      extraCurricular: '',
      sportsAchievement: '',
      postDegreePlan: isCompleted
        ? 'Lead cross-border strategy initiatives in global consulting.'
        : '',
      companySponsored: 'No',
      classSession: '',
      physicalDisability: 'No',
      languageSpoken: 'English, Hindi',
    },
    languages: isCompleted
      ? [
          {
            language: 'English',
            read: 'Fluent',
            write: 'Fluent',
            speak: 'Fluent',
            certification: 'IELTS 7.5',
          },
        ]
      : [],
    reference: {
      referredByAlumni: 'No',
      referredByConsultant: 'No',
      heardAboutUs: 'Website',
      consultantName: '',
      alumniName: '',
      alumniEmail: '',
      alumniMobile: '',
      alumniYear: '',
      appliedInPast: 'No',
      pastBatch: '',
      pastApplicationNumber: '',
      preparingOtherExam: 'No',
      otherExamAndInstitute: '',
    },
    submission: {
      timezone: 'Singapore Standard Time (SGT)',
      registrationDate: record.date,
      registrationTime: record.submittedTime ?? '2:31 PM',
      submissionDate: isCompleted ? record.date : '',
      submissionTime: isCompleted ? (record.submittedTime ?? '10:42 AM') : '',
      source: record.source,
    },
  };
}
