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
      <FormCard title="Program Information">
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
            {
              label: 'Program',
              value: record.program,
              editControl: input(
                record.programCode,
                (v) => onUpdateRecordField({ programCode: v }),
                'Program',
              ),
            },
            { label: 'Admission Cycle', value: record.admissionCycle },
            { label: 'Campus', value: record.campus },
            {
              label: 'Specialization',
              value: details.specialization,
              editControl: input(details.specialization, patchDetail('specialization'), 'Specialization'),
            },
            {
              label: 'Second Choice',
              value: details.secondChoice,
              editControl: input(details.secondChoice, patchDetail('secondChoice'), 'Second Choice'),
            },
          ]}
        />
      </FormCard>

      <FormCard title="Identity & Contact">
        <DetailFieldGrid
          items={[
            { label: 'First Name', value: details.firstName || record.firstName, verified: true },
            { label: 'Middle Name', value: details.middleName, editControl: input(details.middleName, patchDetail('middleName'), 'Middle Name') },
            { label: 'Last Name', value: details.lastName || record.lastName, verified: true },
            { label: 'Date of Birth', value: details.dateOfBirth, editControl: input(details.dateOfBirth, patchDetail('dateOfBirth'), 'Date of Birth') },
            {
              label: 'Gender',
              value: details.gender || '--Please Select--',
              editControl: select(details.gender, ['Male', 'Female', 'Non-binary', 'Prefer not to say'], patchDetail('gender'), 'Gender'),
            },
            {
              label: 'Marital Status',
              value: details.maritalStatus || '--Please Select--',
              editControl: select(details.maritalStatus, ['Single', 'Married', 'Divorced', 'Widowed', 'Separated'], patchDetail('maritalStatus'), 'Marital Status'),
            },
            {
              label: 'Email Address',
              value: record.email,
              verified: true,
              editControl: input(record.email, (v) => onUpdateRecordField({ email: v }), 'Email Address'),
            },
            {
              label: 'Phone Number',
              value: record.contact,
              verified: true,
              editControl: input(record.contact, (v) => onUpdateRecordField({ contact: v }), 'Phone Number'),
            },
            { label: 'National ID Type', value: details.nationalIdType },
            {
              label: 'Passport / ID Number',
              value: details.passportNumber,
              verified: true,
              editControl: input(details.passportNumber, patchDetail('passportNumber'), 'Passport / ID Number'),
            },
            { label: 'Passport Expiry', value: details.passportExpiry, editControl: input(details.passportExpiry, patchDetail('passportExpiry'), 'Passport Expiry') },
            {
              label: 'Nationality',
              value: record.nationality,
              editControl: input(record.nationality, (v) => onUpdateRecordField({ nationality: v }), 'Nationality'),
            },
            {
              label: 'Other Nationality',
              value: details.nationalityOther,
              editControl: input(details.nationalityOther, patchDetail('nationalityOther'), 'Other Nationality'),
            },
          ]}
        />
      </FormCard>

      <FormCard title="Address Details">
        <DetailFieldGrid
          items={[
            { label: 'Country', value: record.country, editControl: input(record.country, (v) => onUpdateRecordField({ country: v }), 'Country') },
            { label: 'State / Province', value: record.state, editControl: input(record.state, (v) => onUpdateRecordField({ state: v }), 'State / Province') },
            { label: 'City', value: record.city, editControl: input(record.city, (v) => onUpdateRecordField({ city: v }), 'City') },
            { label: 'PIN / Postal / ZIP Code', value: record.postalCode, editControl: input(record.postalCode, (v) => onUpdateRecordField({ postalCode: v }), 'PIN / Postal / ZIP Code') },
            { label: 'Permanent Address', value: details.permanentAddress, wide: true, editControl: input(details.permanentAddress, patchDetail('permanentAddress'), 'Permanent Address') },
            { label: 'Current Address', value: details.currentAddress, wide: true, editControl: input(details.currentAddress, patchDetail('currentAddress'), 'Current Address') },
            {
              label: 'Current address is same as permanent address',
              value: details.sameAddress,
              editControl: select(details.sameAddress, YES_NO, patchDetail('sameAddress'), 'Same Address'),
            },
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
    <FormCard title="Visa Information">
      <DetailFieldGrid
        items={[
          { label: 'Do you hold a valid visa?', value: details.visa.hasVisa, editControl: select(details.visa.hasVisa, YES_NO, setVisa('hasVisa'), 'Do you hold a valid visa?') },
          { label: 'Visa Validity', value: details.visa.visaValidity, editControl: input(details.visa.visaValidity, setVisa('visaValidity'), 'Visa Validity') },
          { label: 'Visa Type', value: details.visa.visaType, editControl: input(details.visa.visaType, setVisa('visaType'), 'Visa Type') },
          { label: 'Visa Country', value: details.visa.visaCountry, editControl: input(details.visa.visaCountry, setVisa('visaCountry'), 'Visa Country') },
          { label: 'Visa Number', value: details.visa.visaNumber, editControl: input(details.visa.visaNumber, setVisa('visaNumber'), 'Visa Number') },
          { label: 'Emirates ID', value: details.visa.emiratesId, editControl: input(details.visa.emiratesId, setVisa('emiratesId'), 'Emirates ID') },
        ]}
      />
    </FormCard>
  );
}
