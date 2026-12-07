import type { ApplicationRecord, UserDetailsData } from '../../../types/crm';
import {
  createFieldHelpers,
  DetailFieldGrid,
  FormCard,
  YES_NO,
} from '../detailFieldPrimitives';

export type RecordFieldPatcher = (
  patch: Partial<
    Pick<
      ApplicationRecord,
      | 'email'
      | 'contact'
      | 'nationality'
      | 'city'
      | 'postalCode'
      | 'psApplicationNumber'
      | 'programCode'
      | 'country'
      | 'state'
    >
  >,
) => void;

interface PersonalAndVisaProps {
  record: ApplicationRecord;
  details: UserDetailsData;
  editing: boolean;
  onUpdateRecordField: RecordFieldPatcher;
  onUpdateDetails: (updater: (prev: UserDetailsData) => UserDetailsData) => void;
}

export function PersonalDetailsSection({
  record,
  details,
  editing,
  onUpdateRecordField,
  onUpdateDetails,
}: PersonalAndVisaProps) {
  const { input, select, patchDetail } = createFieldHelpers(editing, onUpdateDetails);

  return (
    <div className="fds-card-stack">
      <FormCard title="Program & Identifiers">
        <DetailFieldGrid
          columns={3}
          items={[
            { label: 'User ID', value: record.userId, verified: true },
            { label: 'Application Number', value: record.applicationNumber },
            {
              label: 'PS Application Number',
              value: record.psApplicationNumber,
              editControl: input(
                record.psApplicationNumber,
                (v) => onUpdateRecordField({ psApplicationNumber: v }),
                'PS Application Number',
              ),
            },
            { label: 'Employee ID', value: record.emplId },
            {
              label: 'Admission',
              value: details.admissionTermCode,
              editControl: input(details.admissionTermCode, patchDetail('admissionTermCode'), 'Admission'),
            },
            {
              label: 'Program',
              value: record.programCode,
              editControl: input(
                record.programCode,
                (v) => onUpdateRecordField({ programCode: v }),
                'Program',
              ),
            },
            { label: 'Plan', value: details.plan, editControl: input(details.plan, patchDetail('plan'), 'Plan') },
            { label: 'Plan 2', value: details.plan2, editControl: input(details.plan2, patchDetail('plan2'), 'Plan 2') },
            { label: 'Campus', value: details.campusCode, editControl: input(details.campusCode, patchDetail('campusCode'), 'Campus') },
          ]}
        />
      </FormCard>

      <FormCard title="Identity & Contact">
        <DetailFieldGrid
          items={[
            { label: 'Name', value: record.name, verified: true },
            { label: 'Date of Birth', value: details.dateOfBirth, editControl: input(details.dateOfBirth, patchDetail('dateOfBirth'), 'Date of Birth') },
            {
              label: 'Gender',
              value: details.gender || '--Please Select--',
              editControl: select(details.gender, ['Male', 'Female', 'Other'], patchDetail('gender'), 'Gender'),
            },
            {
              label: 'Marital Status',
              value: details.maritalStatus || '--Please Select--',
              editControl: select(details.maritalStatus, ['Single', 'Married', 'Other'], patchDetail('maritalStatus'), 'Marital Status'),
            },
            {
              label: 'Email',
              value: record.email,
              verified: true,
              editControl: input(record.email, (v) => onUpdateRecordField({ email: v }), 'Email'),
            },
            {
              label: 'Contact Number',
              value: record.contact,
              verified: true,
              editControl: input(record.contact, (v) => onUpdateRecordField({ contact: v }), 'Contact Number'),
            },
            { label: 'National ID Type', value: details.nationalIdType },
            {
              label: 'Passport Number',
              value: details.passportNumber,
              verified: true,
              editControl: input(details.passportNumber, patchDetail('passportNumber'), 'Passport Number'),
            },
            { label: 'Passport Expiry', value: details.passportExpiry, editControl: input(details.passportExpiry, patchDetail('passportExpiry'), 'Passport Expiry') },
            {
              label: 'Nationality',
              value: record.nationality,
              editControl: input(record.nationality, (v) => onUpdateRecordField({ nationality: v }), 'Nationality'),
            },
            {
              label: 'Nationality (If Others)',
              value: details.nationalityOther,
              editControl: input(details.nationalityOther, patchDetail('nationalityOther'), 'Nationality (If Others)'),
            },
          ]}
        />
      </FormCard>

      <FormCard title="Address Details">
        <DetailFieldGrid
          items={[
            { label: 'Country', value: record.country, editControl: input(record.country, (v) => onUpdateRecordField({ country: v }), 'Country') },
            { label: 'State', value: record.state, editControl: input(record.state, (v) => onUpdateRecordField({ state: v }), 'State') },
            { label: 'City', value: record.city, editControl: input(record.city, (v) => onUpdateRecordField({ city: v }), 'City') },
            { label: 'Pin Code', value: record.postalCode, editControl: input(record.postalCode, (v) => onUpdateRecordField({ postalCode: v }), 'Pin Code') },
            { label: 'Current Address', value: details.currentAddress, wide: true, editControl: input(details.currentAddress, patchDetail('currentAddress'), 'Current Address') },
            { label: 'Permanent Address', value: details.permanentAddress, wide: true, editControl: input(details.permanentAddress, patchDetail('permanentAddress'), 'Permanent Address') },
          ]}
        />
      </FormCard>
    </div>
  );
}

export function VisaDetailsSection({
  details,
  editing,
  onUpdateDetails,
}: Pick<PersonalAndVisaProps, 'details' | 'editing' | 'onUpdateDetails'>) {
  const { input, select, patchGroup } = createFieldHelpers(editing, onUpdateDetails);
  const setVisa = patchGroup('visa');

  return (
    <FormCard title="Visa & Residency Details">
      <DetailFieldGrid
        items={[
          { label: 'Do you have VISA?', value: details.visa.hasVisa, editControl: select(details.visa.hasVisa, [...YES_NO, '0'], setVisa('hasVisa'), 'Do you have VISA?') },
          { label: 'Validity Period', value: details.visa.validityPeriod, editControl: input(details.visa.validityPeriod, setVisa('validityPeriod'), 'Validity Period') },
          { label: 'Visa Information', value: details.visa.visaInformation, editControl: input(details.visa.visaInformation, setVisa('visaInformation'), 'Visa Information') },
          { label: 'Country', value: details.visa.country, editControl: input(details.visa.country, setVisa('country'), 'Visa Country') },
          { label: 'Emirates ID', value: details.visa.emiratesId, editControl: input(details.visa.emiratesId, setVisa('emiratesId'), 'Emirates ID') },
          { label: 'Visa ID', value: details.visa.visaId, editControl: input(details.visa.visaId, setVisa('visaId'), 'Visa ID') },
        ]}
      />
    </FormCard>
  );
}
