import type { EducationBlock, UserDetailsData } from '../../types/crm';
import { createFieldHelpers, DetailFieldGrid, FormCard, type FieldItem } from './detailFieldPrimitives';

interface EducationBlockCardProps {
  blockKey: 'postGraduation' | 'graduation' | 'grade12' | 'grade10';
  title: string;
  tag: string;
  marksLabel: string;
  degreeLabel?: string;
  block: EducationBlock;
  editing: boolean;
  onUpdateDetails: (updater: (prev: UserDetailsData) => UserDetailsData) => void;
}

const EDUCATION_TYPES = ['Full-Time', 'Full Time', 'Part Time', 'Distance'];
const GRADE_TYPES = ['Percentage', 'CGPA', 'IB Point', 'Letter Grade', 'GPA'];

/** Renders an editable or read-only academic history block (degree or school level). */
export function EducationBlockCard({
  blockKey,
  title,
  tag,
  marksLabel,
  degreeLabel,
  block,
  editing,
  onUpdateDetails,
}: EducationBlockCardProps) {
  const { input, select } = createFieldHelpers(editing, onUpdateDetails);
  const isSchool = blockKey === 'grade12' || blockKey === 'grade10';

  const patchEdu = (key: keyof EducationBlock) => (val: string) =>
    onUpdateDetails((prev) => ({
      ...prev,
      education: {
        ...prev.education,
        [blockKey]: { ...prev.education[blockKey], [key]: val },
      },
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
          editControl: select(block.educationType, EDUCATION_TYPES, patchEdu('educationType'), `${title} Education Type`),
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
          editControl: select(block.gradeType ?? '', GRADE_TYPES, patchEdu('gradeType'), `${title} Grade Type`),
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
          editControl: select(block.educationType, EDUCATION_TYPES, patchEdu('educationType'), `${title} Education Type`),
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
}
