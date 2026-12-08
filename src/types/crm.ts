export type NavGroupId = 'Home' | 'Admissions' | 'Configuration' | 'Administration';

export type NavLayout = 'top' | 'side';

export type UiVersion = 'v1' | 'v2' | 'v3';

export type PageId =
  | 'Dashboard'
  | 'Registration Details'
  | 'Application Details'
  | 'Payments'
  | 'Documents'
  | 'Details Update'
  | 'Programs'
  | 'Plans'
  | 'Terms'
  | 'Campuses'
  | 'Users & Access'
  | 'System Administration'
  | 'Logs & Utilities';

export type CareerCode = 'UG' | 'PG' | 'DR';

export type ActiveInactiveStatus = 'Active' | 'Inactive';

export interface ProgramConfigRow {
  id: string;
  programCode: string;
  description: string;
  career: CareerCode;
  status: ActiveInactiveStatus;
}

export interface PlanConfigRow {
  id: string;
  planCode: string;
  description: string;
  program: string;
  career: CareerCode;
  status: ActiveInactiveStatus;
}

export interface TermConfigRow {
  id: string;
  career: CareerCode;
  termDescription: string;
  termCode: string;
  program: string;
  status: ActiveInactiveStatus;
}

export interface CampusConfigRow {
  id: string;
  program: string;
  campus: string;
  career: CareerCode;
  term: string;
  status: ActiveInactiveStatus;
}

export type PaymentStatusCode = 'Y' | 'Pending' | 'Failed';

export type PaymentChannelTab = 'all' | 'mgb-gmba-ind' | 'payment-new';

export interface PaymentRecord {
  id: string;
  applicationNo: string;
  name: string;
  program: string;
  currencyType: string;
  amountToPay: string;
  transactionId: string;
  transactionDesc: string;
  status: PaymentStatusCode;
  orderId: string;
  paidAmount: string;
  date: string;
  channel: Exclude<PaymentChannelTab, 'all'>;
  note?: string;
}

export type ApplicationStatus = 'Submitted' | 'Pending Documents' | 'Draft';

export type WorkspacePageId =
  | 'Documents'
  | 'Details Update'
  | 'Users & Access'
  | 'Logs & Utilities';

export type ConfigPageId = 'Programs' | 'Plans' | 'Terms' | 'Campuses';

export interface ReviewNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export type RegistrationCompletionStatus = 'Completed' | 'Incompleted';

export interface EducationBlock {
  completionYear: string;
  educationType: string;
  instituteOrSchool: string;
  universityOrBoard: string;
  degree: string;
  city: string;
  marksOrGrade: string;
  typeOfSchooling?: string;
  gradeType?: string;
}

export interface SemesterMarkRow {
  type?: 'Year Wise' | 'Semester Wise';
  term: string;
  obtainedMarks: string;
  maxMarks: string;
}

export interface EvaluationTestRow {
  testName: string;
  score: string;
  registrationNo: string;
  testDate: string;
}

export interface CertificateRow {
  year: string;
  educationType: string;
  name: string;
  issuer: string;
  city: string;
}

export interface FamilyMemberRow {
  relation: string;
  name: string;
  email: string;
  contact: string;
  age: string;
  qualification: string;
  occupation: string;
  annualIncome: string;
  incomeCurrency: string;
}

export interface EmploymentRow {
  organization: string;
  designation: string;
  industry: string;
  employmentType: string;
  location: string;
  fromDate: string;
  toDate: string;
  currentlyWorking: string;
  responsibilities: string;
  salaryCurrency: string;
  annualSalary: string;
}

export interface DocumentRow {
  documentName: string;
  program: string;
  description: string;
  size: string;
  uploadedDate: string;
  status: string;
}

export interface LanguageProficiencyRow {
  language: string;
  proficiency: string;
}

export interface UserDetailsData {
  specialization: string;
  secondChoice: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  nationalIdType: string;
  nationalityOther: string;
  permanentAddress: string;
  currentAddress: string;
  sameAddress: string;
  passportNumber: string;
  passportExpiry: string;
  gender: string;
  maritalStatus: string;
  visa: {
    hasVisa: string;
    visaValidity: string;
    visaType: string;
    visaCountry: string;
    visaNumber: string;
    emiratesId: string;
  };
  education: {
    postGraduation: EducationBlock;
    graduation: EducationBlock;
    marksType: 'Year Wise' | 'Semester Wise';
    semesterMarks: SemesterMarkRow[];
    grade12: EducationBlock;
    grade10: EducationBlock;
  };
  evaluationTests: {
    hasEvaluationTest: string;
    rows: EvaluationTestRow[];
  };
  englishProficiency: {
    englishTest: string;
    englishTestScore: string;
    englishTestRegistration: string;
  };
  certificates: CertificateRow[];
  family: FamilyMemberRow[];
  employment: {
    hasWorkExperience: string;
    rows: EmploymentRow[];
  };
  documents: DocumentRow[];
  other: {
    academicAchievements: string;
    sportsAchievement: string;
    professionalAchievements: string;
    extraCurricular: string;
    sop: string;
    fundingPlan: string;
    fundingSpecify: string;
    scholarshipDependent: string;
    dependentsCount: string;
    campusAccommodation: string;
    postDegreePlan: string;
    companySponsored: string;
    companyName: string;
    sponsorDetails: string;
    physicalDisability: string;
    disabilityDetails: string;
    languageSpoken: string;
  };
  languages: LanguageProficiencyRow[];
  reference: {
    appliedInPast: string;
    pastBatch: string;
    pastApplicationNumber: string;
    referredByConsultant: string;
    consultantName: string;
    heardAboutUs: string;
    referredByAlumni: string;
    alumniName: string;
    alumniEmail: string;
    alumniMobile: string;
    alumniYear: string;
    preparingOtherExam: string;
    examName: string;
    otherExamAndInstitute: string;
    declarationAccepted: string;
    originalDocsUndertakingAccepted: string;
  };
  submission: {
    timezone: string;
    registrationYear: string;
    registrationDate: string;
    registrationTime: string;
    submissionDate: string;
    submissionTime: string;
  };
}

export interface ApplicationRecord {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  contact: string;
  program: string;
  programCode: string;
  admissionCycle: string;
  campus: string;
  country: string;
  nationality: string;
  state: string;
  city: string;
  postalCode: string;
  date: string;
  submittedTime?: string;
  supportReq: 'Yes' | 'No' | '0';
  applicationStatus: RegistrationCompletionStatus;
  source: string;
  progress: number;
  applicationNumber: string;
  psApplicationNumber: string;
  emplId: string;
  status: ApplicationStatus;
  reviewer: string;
  notes?: ReviewNote[];
  details?: UserDetailsData;
}

export interface NewApplicationDraft {
  name: string;
  email: string;
  program: string;
  campus: string;
}

export interface WorkspaceRow {
  id: string;
  name: string;
  detail: string;
  extra: string;
  status: string;
  date: string;
  note?: string;
}

export interface SystemSettings {
  name: string;
  email: string;
  notifications: boolean;
}

export interface NavGroupConfig {
  id: NavGroupId;
  icon: IconName;
  items: PageId[];
}

export type IconName =
  | 'grid'
  | 'home'
  | 'search'
  | 'arrow'
  | 'file'
  | 'users'
  | 'creditCard'
  | 'folder'
  | 'edit'
  | 'sliders'
  | 'book'
  | 'layers'
  | 'calendar'
  | 'mapPin'
  | 'settings'
  | 'activity'
  | 'shield'
  | 'alert'
  | 'clock'
  | 'check'
  | 'down'
  | 'plus'
  | 'bell'
  | 'export'
  | 'sidebar'
  | 'topnav'
  | 'menu'
  | 'eye'
  | 'printer';

export type BadgeTone = 'green' | 'blue' | 'amber' | 'gray';

export type AppModalState = { type: 'my-account' } | null;
