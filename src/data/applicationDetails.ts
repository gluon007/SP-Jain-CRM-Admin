import type { ApplicationRecord, UserDetailsData } from '../types/crm';

export const USER_DETAIL_SECTIONS = [
  'Personal Details',
  'Visa Details',
  'Educational Details',
  'Additional Certificate Details',
  'Evaluation Test Details',
  'Employment Details',
  'Family Details',
  'Other Details',
  'Language Proficiency Details',
  'Document Details',
  'Reference Details',
  'Registration & Form Submission Details',
] as const;

export type UserDetailSectionId = (typeof USER_DETAIL_SECTIONS)[number];

const DEFAULT_SPECIALIZATION_MAP: Record<string, string> = {
  MGB: 'GF - Global Finance',
  GMBA: 'CM - Consulting Management',
  BBA: 'Bachelor of Business Administration',
};

export function createUserDetails(record: ApplicationRecord): UserDetailsData {
  if (record.details) return record.details;

  const isCompleted = record.applicationStatus === 'Completed';
  const specialization = DEFAULT_SPECIALIZATION_MAP[record.programCode] ?? 'Not applicable';
  const isBachelor = ['BBA', 'BDS', 'BEC', 'BMP', 'DSP', 'DIB'].includes(record.programCode);

  return {
    specialization,
    secondChoice: isBachelor ? '' : 'None',
    firstName: record.firstName,
    middleName: '',
    lastName: record.lastName,
    dateOfBirth: isCompleted ? '2001-03-14' : '',
    nationalIdType: 'Passport Number',
    nationalityOther: '',
    permanentAddress: isCompleted ? `42 Marine Lines, ${record.city}` : '',
    currentAddress: isCompleted ? `42 Marine Lines, ${record.city}` : '',
    sameAddress: isCompleted ? 'Yes' : 'No',
    passportNumber: isCompleted ? 'Z4829104' : '',
    passportExpiry: isCompleted ? '2031-08-18' : '',
    gender: isCompleted ? 'Prefer not to say' : '',
    maritalStatus: isCompleted ? 'Single' : '',
    visa: {
      hasVisa: 'No',
      visaValidity: '',
      visaType: '',
      visaCountry: '',
      visaNumber: '',
      emiratesId: '',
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
      graduation:
        isCompleted && !isBachelor
          ? {
              completionYear: '2023',
              educationType: 'Full Time',
              instituteOrSchool: 'National College of Commerce',
              universityOrBoard: 'University of Mumbai',
              degree: 'Bachelor of Commerce',
              city: record.city,
              marksOrGrade: '81.40',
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
      marksType: 'Year Wise',
      semesterMarks:
        isCompleted && !isBachelor
          ? [
              { type: 'Year Wise', term: 'Year 1', obtainedMarks: '78', maxMarks: '100' },
              { type: 'Year Wise', term: 'Year 2', obtainedMarks: '81', maxMarks: '100' },
              { type: 'Year Wise', term: 'Year 3', obtainedMarks: '84', maxMarks: '100' },
            ]
          : [],
      grade12: isCompleted
        ? {
            completionYear: '2020',
            educationType: 'Full Time',
            instituteOrSchool: 'Delhi Public School',
            universityOrBoard: 'CBSE',
            degree: '',
            city: record.city,
            marksOrGrade: '88',
            typeOfSchooling: 'CBSE',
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
            educationType: 'Full Time',
            instituteOrSchool: 'Delhi Public School',
            universityOrBoard: 'CBSE',
            degree: '',
            city: record.city,
            marksOrGrade: '91',
            typeOfSchooling: 'CBSE',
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
      hasEvaluationTest: isCompleted ? 'Yes' : 'No',
      rows: isCompleted
        ? [
            {
              testName: 'SPJAT',
              score: '72',
              registrationNo: `SPJAT-${record.userId}`,
              testDate: '2025-06-10',
            },
          ]
        : [],
    },
    englishProficiency: {
      englishTest: isCompleted ? 'IELTS' : '',
      englishTestScore: isCompleted ? '7.5' : '',
      englishTestRegistration: isCompleted ? 'IELTS259041' : '',
    },
    certificates: [],
    family: isCompleted
      ? [
          {
            relation: 'Father',
            name: `Rajesh ${record.lastName || 'Mehta'}`,
            email: 'family.contact@example.com',
            contact: record.contact,
            age: '52',
            qualification: "Bachelor's Degree",
            occupation: 'Business / Self Employed',
            annualIncome: '1800000',
            incomeCurrency: 'INR',
          },
        ]
      : [],
    employment: {
      hasWorkExperience: isCompleted ? 'Yes' : 'No',
      rows: isCompleted
        ? [
            {
              organization: 'Northstar Consulting Pvt. Ltd.',
              designation: 'Business Analyst',
              industry: 'Consulting',
              employmentType: 'Full Time',
              location: record.city,
              fromDate: '2023-07-01',
              toDate: '2024-12-31',
              currentlyWorking: 'No',
              responsibilities: 'Led cross-market financial modeling and client strategy reviews.',
              salaryCurrency: 'INR',
              annualSalary: '950000',
            },
          ]
        : [],
    },
    documents: isCompleted
      ? [
          {
            documentName: 'passport_copy.pdf',
            program: record.program,
            description: 'Valid passport bio page',
            size: '420 KB',
            uploadedDate: record.date,
            status: 'Submitted',
          },
          {
            documentName: 'graduation_transcript.pdf',
            program: record.program,
            description: 'Consolidated undergraduate marksheet',
            size: '1.1 MB',
            uploadedDate: record.date,
            status: 'Submitted',
          },
        ]
      : [],
    other: {
      academicAchievements: '',
      sportsAchievement: '',
      professionalAchievements: '',
      extraCurricular: '',
      sop: '',
      fundingPlan: isCompleted ? 'Parents / Family Support' : '',
      fundingSpecify: '',
      scholarshipDependent: isCompleted ? 'No' : '',
      dependentsCount: isCompleted ? '0' : '',
      campusAccommodation: isCompleted ? 'Yes' : '',
      postDegreePlan: isCompleted ? 'Join a Multinational Corporation' : '',
      companySponsored: 'No',
      companyName: '',
      sponsorDetails: '',
      physicalDisability: 'No',
      disabilityDetails: '',
      languageSpoken: isCompleted ? 'English' : '',
    },
    languages: isCompleted
      ? [
          {
            language: 'Hindi',
            proficiency: 'Native / Bilingual',
          },
        ]
      : [],
    reference: {
      appliedInPast: 'No',
      pastBatch: '',
      pastApplicationNumber: '',
      referredByConsultant: 'No',
      consultantName: '',
      heardAboutUs: isCompleted ? 'SP Jain Website' : '',
      referredByAlumni: 'No',
      alumniName: '',
      alumniEmail: '',
      alumniMobile: '',
      alumniYear: '',
      preparingOtherExam: 'No',
      examName: '',
      otherExamAndInstitute: '',
      declarationAccepted: isCompleted ? 'Yes' : 'No',
      originalDocsUndertakingAccepted: isCompleted ? 'Yes' : 'No',
    },
    submission: {
      timezone: 'Singapore Standard Time (SGT)',
      registrationYear: '2026',
      registrationDate: record.date,
      registrationTime: record.submittedTime ?? '2:31 PM',
      submissionDate: isCompleted ? record.date : '',
      submissionTime: isCompleted ? (record.submittedTime ?? '10:42 AM') : '',
    },
  };
}
