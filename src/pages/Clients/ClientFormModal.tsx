import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Plus, Trash2, Upload, FileText, X } from 'lucide-react';
import { Button, Input, Modal, Switch, Spinner, Select } from '../../design-system';
import type { SelectOption } from '../../design-system';
import type { ClientCreateRequest, ApiClient } from '../../services/clientService';
import { clientService, ClientCheckStatusEnum } from '../../services/clientService';
import { settingsService } from '../../services/settingsService';
import './ClientFormModal.css';

interface ClientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ClientCreateRequest) => void;
  loading?: boolean;
}

const emptyForm: ClientCreateRequest = {
  nameENG: '', surnameENG: '', patronymicENG: '',
  nameArm: '', surnameArm: '', patronymicArm: '',
  gender: '',
  passportOrIdNumber: '', countryOfIssue: '',
  passportIssueDate: '', passportExpiryDate: '', passportIssuingAuthority: '',
  passportOrIdNumber2: '', countryOfIssue2: '',
  passportIssueDate2: '', passportExpiryDate2: '', passportIssuingAuthority2: '',
  dateOfBirth: '', placeOfBirth: '',
  ssn: '', ssnIssueDate: '',
  regCountryEng: '', regCityRegionEng: '', regStreetEng: '',
  regCountryArm: '', regCityRegionArm: '', regStreetArm: '',
  regBuildingNumber: '', regApartment: '',
  resCountryEng: '', resCityRegionEng: '', resStreetEng: '',
  resCountryArm: '', resCityRegionArm: '', resStreetArm: '',
  resBuildingNumber: '', resApartment: '',
  registrationPlaceOfResidenceEng: '', registrationPlaceOfResidenceArm: '',
  currentPlaceOfResidenceEng: '', currentPlaceOfResidenceArm: '',
  mobileCode: '', mobileNumber: '', email: '',
  occupation: '', sourceOfIncome: '', monthlyIncome: 0,
  centerOfVitalInterests: '', monthlyTurnover: 0, sourceOfFunds: '',
  incomingTransfersCountriesAndPurpose: '', outgoingTransfersCountriesAndPurpose: '',
  otherRaBankAccountTypes: '', purposeOfCooperationWithBank: '',
  isPoliticallyExposedPerson: false, hasRestrictionsOnFunds: false,
  accountStatementGivingType: 1, cardStatementGivingType: 1, contractStatementGivingType: 1,
  attachmentIds: [], agentUserId: '',
};

const GENDER_OPTIONS: SelectOption[] = [
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
];

interface UploadedFile {
  id: string;
  fileName: string;
}

interface AttachmentRow {
  type: number;
  label: string;
  files: UploadedFile[];
  uploading: boolean;
  progress: number;
}

const DOCUMENT_TYPES: { type: number; label: string }[] = [
  { type: 1, label: 'Passport' },
  { type: 2, label: 'Proof of source of funds' },
  { type: 3, label: 'Certificate of property ownership' },
  { type: 4, label: 'Employment contract concluded in the Republic of Armenia' },
  { type: 5, label: 'Certificate of state registration as an individual/sole entrepreneur in Armenia' },
  { type: 6, label: 'Certificate of state registration of a legal entity in Armenia' },
  { type: 7, label: 'FATCA, CRS' },
  { type: 8, label: 'Other document attachments' },
];

const initialAttachments = (): AttachmentRow[] =>
  DOCUMENT_TYPES.map(d => ({ type: d.type, label: d.label, files: [], uploading: false, progress: 0 }));

const getStatusMessage = (status: ClientCheckStatusEnum | null): string | null => {
  switch (status) {
    case ClientCheckStatusEnum.Closed:
      return 'This client was previously closed. Data has been pre-filled.';
    case ClientCheckStatusEnum.AlreadyWilcoClient:
      return 'This passport belongs to an existing Wilco client.';
    case ClientCheckStatusEnum.AlreadyHaveApplication:
      return 'There is already an active application for this passport.';
    default:
      return null;
  }
};

const getStatusColor = (status: ClientCheckStatusEnum | null): string => {
  switch (status) {
    case ClientCheckStatusEnum.Closed:
      return 'var(--color-warning-600, #F79009)';
    case ClientCheckStatusEnum.AlreadyWilcoClient:
    case ClientCheckStatusEnum.AlreadyHaveApplication:
      return 'var(--color-danger-600, #F04438)';
    default:
      return '';
  }
};

// Map ApiClient fields to form
const apiClientToForm = (c: ApiClient): Omit<ClientCreateRequest, 'passportOrIdNumber'> => ({
  nameENG: c.nameENG || '',
  surnameENG: c.surnameENG || '',
  patronymicENG: c.patronymicENG || '',
  nameArm: c.nameArm || '',
  surnameArm: c.surnameArm || '',
  patronymicArm: c.patronymicArm || '',
  gender: c.gender || '',
  countryOfIssue: c.countryOfIssue || '',
  passportIssueDate: c.passportIssueDate || '',
  passportExpiryDate: c.passportExpiryDate || '',
  passportIssuingAuthority: c.passportIssuingAuthority || '',
  passportOrIdNumber2: c.passportOrIdNumber2 || '',
  countryOfIssue2: c.countryOfIssue2 || '',
  passportIssueDate2: c.passportIssueDate2 || '',
  passportExpiryDate2: c.passportExpiryDate2 || '',
  passportIssuingAuthority2: c.passportIssuingAuthority2 || '',
  dateOfBirth: c.dateOfBirth || '',
  placeOfBirth: c.placeOfBirth || '',
  ssn: c.ssn || '',
  ssnIssueDate: c.ssnIssueDate || '',
  regCountryEng: c.regCountryEng || '',
  regCityRegionEng: c.regCityRegionEng || '',
  regStreetEng: c.regStreetEng || '',
  regCountryArm: c.regCountryArm || '',
  regCityRegionArm: c.regCityRegionArm || '',
  regStreetArm: c.regStreetArm || '',
  regBuildingNumber: c.regBuildingNumber || '',
  regApartment: c.regApartment || '',
  resCountryEng: c.resCountryEng || '',
  resCityRegionEng: c.resCityRegionEng || '',
  resStreetEng: c.resStreetEng || '',
  resCountryArm: c.resCountryArm || '',
  resCityRegionArm: c.resCityRegionArm || '',
  resStreetArm: c.resStreetArm || '',
  resBuildingNumber: c.resBuildingNumber || '',
  resApartment: c.resApartment || '',
  registrationPlaceOfResidenceEng: c.registrationPlaceOfResidenceEng || '',
  registrationPlaceOfResidenceArm: c.registrationPlaceOfResidenceArm || '',
  currentPlaceOfResidenceEng: c.currentPlaceOfResidenceEng || '',
  currentPlaceOfResidenceArm: c.currentPlaceOfResidenceArm || '',
  mobileCode: c.mobileCode || '',
  mobileNumber: c.mobileNumber || '',
  email: c.email || '',
  occupation: c.occupation || '',
  sourceOfIncome: c.sourceOfIncome || '',
  monthlyIncome: c.monthlyIncome || 0,
  centerOfVitalInterests: c.centerOfVitalInterests || '',
  monthlyTurnover: c.monthlyTurnover || 0,
  sourceOfFunds: c.sourceOfFunds || '',
  incomingTransfersCountriesAndPurpose: c.incomingTransfersCountriesAndPurpose || '',
  outgoingTransfersCountriesAndPurpose: c.outgoingTransfersCountriesAndPurpose || '',
  otherRaBankAccountTypes: c.otherRaBankAccountTypes || '',
  purposeOfCooperationWithBank: c.purposeOfCooperationWithBank || '',
  isPoliticallyExposedPerson: c.isPoliticallyExposedPerson || false,
  hasRestrictionsOnFunds: c.hasRestrictionsOnFunds || false,
  accountStatementGivingType: c.accountStatementGivingType || 1,
  cardStatementGivingType: c.cardStatementGivingType || 1,
  contractStatementGivingType: c.contractStatementGivingType || 1,
  attachmentIds: (c.attachments || []).map(a => a.id),
  agentUserId: c.agentUserId || '',
});

export const ClientFormModal: React.FC<ClientFormModalProps> = ({
  isOpen, onClose, onSubmit, loading,
}) => {
  const [form, setForm] = useState<ClientCreateRequest>({ ...emptyForm });
  const [passportCheckStatus, setPassportCheckStatus] = useState<ClientCheckStatusEnum | null>(null);
  const [isCheckingPassport, setIsCheckingPassport] = useState(false);
  const [fieldsEnabled, setFieldsEnabled] = useState(false);
  const [isClientFromAs, setIsClientFromAs] = useState(false);
  const [showSecondPassport, setShowSecondPassport] = useState(false);
  const [showAlreadyWilcoPopup, setShowAlreadyWilcoPopup] = useState(false);
  const [showAlreadyAppPopup, setShowAlreadyAppPopup] = useState(false);
  const passportCheckTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Attachments
  const [attachments, setAttachments] = useState<AttachmentRow[]>(initialAttachments());
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Dropdown data
  const [countryOptions, setCountryOptions] = useState<SelectOption[]>([]);
  const [phoneFormatOptions, setPhoneFormatOptions] = useState<SelectOption[]>([]);
  const [communityOptions, setCommunityOptions] = useState<SelectOption[]>([]);
  const [agentOptions, setAgentOptions] = useState<SelectOption[]>([]);
  const [dropdownsLoading, setDropdownsLoading] = useState(false);

  // Fetch dropdown data when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setDropdownsLoading(true);

    Promise.all([
      settingsService.getCountries().catch(() => null),
      settingsService.getPhoneFormats().catch(() => null),
      settingsService.getCommunities().catch(() => null),
      settingsService.getAgents().catch(() => null),
    ]).then(([countriesRes, phoneRes, communitiesRes, agentsRes]) => {
      if (cancelled) return;

      if (countriesRes?.data) {
        const items = Array.isArray(countriesRes.data) ? countriesRes.data : [];
        setCountryOptions(items.map((c: any) => ({
          value: c.countryISO || '',
          label: c.nameEng || c.nameArm || c.countryISO || '',
        })));
      }

      if (phoneRes?.data) {
        const items = Array.isArray(phoneRes.data) ? phoneRes.data : [];
        setPhoneFormatOptions(items.map((p: any) => ({
          value: p.dialCode || '',
          label: `${p.dialCode} ${p.countryName || ''}`,
        })));
      }

      if (communitiesRes?.data) {
        const items = Array.isArray(communitiesRes.data) ? communitiesRes.data : [];
        setCommunityOptions(items.map((c: any) => ({
          value: c.code || '',
          label: c.nameEng || c.nameArm || c.code || '',
        })));
      }

      if (agentsRes?.data) {
        const items = Array.isArray(agentsRes.data) ? agentsRes.data : [];
        setAgentOptions(items.map((a: any) => ({
          value: a.id ?? a.userId ?? '',
          label: a.fullName ?? a.name ?? '',
        })));
      }

      setDropdownsLoading(false);
    });

    return () => { cancelled = true; };
  }, [isOpen]);

  const set = (field: keyof ClientCreateRequest, value: string | number | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  // Reset everything on close
  const handleClose = () => {
    setForm({ ...emptyForm });
    setPassportCheckStatus(null);
    setIsCheckingPassport(false);
    setFieldsEnabled(false);
    setIsClientFromAs(false);
    setShowSecondPassport(false);
    setShowAlreadyWilcoPopup(false);
    setShowAlreadyAppPopup(false);
    setAttachments(initialAttachments());
    if (passportCheckTimeoutRef.current) {
      clearTimeout(passportCheckTimeoutRef.current);
    }
    onClose();
  };

  // Fetch existing client data and populate form
  const fetchAndPopulate = useCallback(async (passport: string) => {
    try {
      const res = await clientService.getByPassport(passport);
      if (res.success && res.data) {
        const clientData = res.data;
        const mapped = apiClientToForm(clientData);
        setForm(prev => ({ ...prev, ...mapped }));
        if (clientData.passportOrIdNumber2) {
          setShowSecondPassport(true);
        }
      }
    } catch {
      // silently fail — user can fill manually
    }
  }, []);

  // Passport check handler
  const handlePassportCheck = useCallback(async (passport: string) => {
    if (!passport.trim()) return;
    setIsCheckingPassport(true);
    try {
      const res = await clientService.checkPassport(passport);
      const status = res.data as ClientCheckStatusEnum;
      setPassportCheckStatus(status);

      if (status === ClientCheckStatusEnum.NotFound) {
        setFieldsEnabled(true);
        setIsClientFromAs(false);
      } else if (status === ClientCheckStatusEnum.Exist) {
        setFieldsEnabled(true);
        setIsClientFromAs(true);
        await fetchAndPopulate(passport);
      } else if (status === ClientCheckStatusEnum.Closed) {
        setFieldsEnabled(true);
        setIsClientFromAs(false);
        await fetchAndPopulate(passport);
      } else if (status === ClientCheckStatusEnum.AlreadyWilcoClient) {
        setShowAlreadyWilcoPopup(true);
        setFieldsEnabled(false);
      } else if (status === ClientCheckStatusEnum.AlreadyHaveApplication) {
        setShowAlreadyAppPopup(true);
        setFieldsEnabled(false);
      }
    } catch {
      setFieldsEnabled(true);
      setPassportCheckStatus(null);
    } finally {
      setIsCheckingPassport(false);
    }
  }, [fetchAndPopulate]);

  // Passport input change with debounce
  const handlePassportChange = (value: string) => {
    set('passportOrIdNumber', value);

    if (passportCheckTimeoutRef.current) {
      clearTimeout(passportCheckTimeoutRef.current);
    }

    setPassportCheckStatus(null);
    setFieldsEnabled(false);
    setIsClientFromAs(false);
    setShowSecondPassport(false);

    if (!value.trim()) {
      setForm({ ...emptyForm });
      return;
    }

    setForm(prev => ({ ...emptyForm, passportOrIdNumber: prev.passportOrIdNumber }));

    passportCheckTimeoutRef.current = setTimeout(() => {
      handlePassportCheck(value);
    }, 1000);
  };

  const handleRemoveSecondPassport = () => {
    set('passportOrIdNumber2', '');
    set('countryOfIssue2', '');
    set('passportIssueDate2', '');
    set('passportExpiryDate2', '');
    set('passportIssuingAuthority2', '');
    setShowSecondPassport(false);
  };

  const handleFileUpload = async (index: number, file: File) => {
    const docType = attachments[index].type;
    setAttachments(prev => prev.map((r, i) => i === index ? { ...r, uploading: true, progress: 0 } : r));
    try {
      const res = await clientService.uploadAttachment(file, docType, (percent) => {
        setAttachments(prev => prev.map((r, i) => i === index ? { ...r, progress: percent } : r));
      });
      const id = res.data || '';
      if (id) {
        setAttachments(prev => prev.map((r, i) =>
          i === index ? { ...r, uploading: false, progress: 0, files: [...r.files, { id, fileName: file.name }] } : r
        ));
        setForm(prev => ({ ...prev, attachmentIds: [...prev.attachmentIds, id] }));
      }
    } catch {
      setAttachments(prev => prev.map((r, i) => i === index ? { ...r, uploading: false, progress: 0 } : r));
    }
  };

  const handleRemoveAttachment = (rowIndex: number, fileIndex: number) => {
    const fileId = attachments[rowIndex].files[fileIndex].id;
    setAttachments(prev => prev.map((r, i) =>
      i === rowIndex ? { ...r, files: r.files.filter((_, fi) => fi !== fileIndex) } : r
    ));
    setForm(prev => ({ ...prev, attachmentIds: prev.attachmentIds.filter(id => id !== fileId) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  const nameFieldsLocked = isClientFromAs;
  const dis = !fieldsEnabled;

  const statusMessage = getStatusMessage(passportCheckStatus);
  const statusColor = getStatusColor(passportCheckStatus);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Client" size="lg">
      <form className="client-form" onSubmit={handleSubmit}>
        {/* Passport/ID — always enabled, first step */}
        <h4 className="client-form__section-title">Passport / ID Information</h4>
        <div className="client-form__grid">
          <div className="client-form__passport-field">
            <Input
              label="Passport / ID Number *"
              value={form.passportOrIdNumber}
              onChange={e => handlePassportChange(e.target.value)}
              fullWidth
              placeholder="Enter passport/ID number"
            />
            {isCheckingPassport && (
              <div className="client-form__passport-checking">
                <Spinner size={14} /> Checking passport...
              </div>
            )}
            {statusMessage && (
              <div className="client-form__passport-status" style={{ color: statusColor }}>
                {statusMessage}
              </div>
            )}
          </div>
          <Select
            label="Country of Issue *"
            options={countryOptions}
            value={form.countryOfIssue}
            onChange={v => set('countryOfIssue', v)}
            placeholder="Select country"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
          <Input label="Issue Date *" type="date" value={form.passportIssueDate ? String(form.passportIssueDate).substring(0, 10) : ''} onChange={e => set('passportIssueDate', e.target.value)} fullWidth disabled={dis} />
          <Input label="Expiry Date *" type="date" value={form.passportExpiryDate ? String(form.passportExpiryDate).substring(0, 10) : ''} onChange={e => set('passportExpiryDate', e.target.value)} fullWidth disabled={dis} />
          <Input label="Issuing Authority *" value={form.passportIssuingAuthority} onChange={e => set('passportIssuingAuthority', e.target.value)} fullWidth disabled={dis} />
          <Input label="Date of Birth *" type="date" value={form.dateOfBirth ? String(form.dateOfBirth).substring(0, 10) : ''} onChange={e => set('dateOfBirth', e.target.value)} fullWidth disabled={dis} />
          <Select
            label="Place of Birth *"
            options={countryOptions}
            value={form.placeOfBirth}
            onChange={v => set('placeOfBirth', v)}
            placeholder="Select country"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
          <Select
            label="Gender *"
            options={GENDER_OPTIONS}
            value={form.gender}
            onChange={v => set('gender', v)}
            placeholder="Select gender"
            disabled={dis}
            fullWidth
          />
          <Input label="SSN" value={form.ssn} onChange={e => set('ssn', e.target.value)} fullWidth disabled={dis} />
          <Input label="SSN Issue Date" type="date" value={form.ssnIssueDate ? String(form.ssnIssueDate).substring(0, 10) : ''} onChange={e => set('ssnIssueDate', e.target.value)} fullWidth disabled={dis} />
        </div>

        {/* Add 2nd Passport button */}
        {!showSecondPassport && fieldsEnabled && (
          <div className="client-form__add-passport">
            <Button
              type="button"
              variant="danger"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => setShowSecondPassport(true)}
            >
              Add 2nd Passport/ID
            </Button>
          </div>
        )}

        {/* Second Passport */}
        {showSecondPassport && (
          <>
            <div className="client-form__section-header">
              <h4 className="client-form__section-title" style={{ flex: 1 }}>2nd Passport / ID</h4>
              <Button
                type="button"
                variant="danger"
                size="sm"
                icon={<Trash2 size={14} />}
                onClick={handleRemoveSecondPassport}
              >
                Remove
              </Button>
            </div>
            <div className="client-form__grid">
              <Input label="Passport/ID Number" value={form.passportOrIdNumber2} onChange={e => set('passportOrIdNumber2', e.target.value)} fullWidth disabled={dis} />
              <Select
                label="Country of Issue"
                options={countryOptions}
                value={form.countryOfIssue2}
                onChange={v => set('countryOfIssue2', v)}
                placeholder="Select country"
                disabled={dis || dropdownsLoading}
                fullWidth
              />
              <Input label="Issue Date" type="date" value={form.passportIssueDate2 ? String(form.passportIssueDate2).substring(0, 10) : ''} onChange={e => set('passportIssueDate2', e.target.value)} fullWidth disabled={dis} />
              <Input label="Expiry Date" type="date" value={form.passportExpiryDate2 ? String(form.passportExpiryDate2).substring(0, 10) : ''} onChange={e => set('passportExpiryDate2', e.target.value)} fullWidth disabled={dis} />
              <Input label="Issuing Authority" value={form.passportIssuingAuthority2} onChange={e => set('passportIssuingAuthority2', e.target.value)} fullWidth disabled={dis} />
            </div>
          </>
        )}

        {/* Personal Info (English) — locked if from AS */}
        <h4 className="client-form__section-title">Personal Information (English)</h4>
        <div className="client-form__grid">
          <Input label="First Name (ENG) *" value={form.nameENG} onChange={e => set('nameENG', e.target.value)} fullWidth disabled={dis || nameFieldsLocked} required />
          <Input label="Last Name (ENG) *" value={form.surnameENG} onChange={e => set('surnameENG', e.target.value)} fullWidth disabled={dis || nameFieldsLocked} required />
          <Input label="Patronymic (ENG)" value={form.patronymicENG} onChange={e => set('patronymicENG', e.target.value)} fullWidth disabled={dis || nameFieldsLocked} />
        </div>

        {/* Personal Info (Armenian) — locked if from AS */}
        <h4 className="client-form__section-title">Personal Information (Armenian)</h4>
        <div className="client-form__grid">
          <Input label="First Name (ARM)" value={form.nameArm} onChange={e => set('nameArm', e.target.value)} fullWidth disabled={dis || nameFieldsLocked} />
          <Input label="Last Name (ARM)" value={form.surnameArm} onChange={e => set('surnameArm', e.target.value)} fullWidth disabled={dis || nameFieldsLocked} />
          <Input label="Patronymic (ARM)" value={form.patronymicArm} onChange={e => set('patronymicArm', e.target.value)} fullWidth disabled={dis || nameFieldsLocked} />
        </div>

        {/* Contact */}
        <h4 className="client-form__section-title">Contact</h4>
        <div className="client-form__grid">
          <Select
            label="Mobile Code"
            options={phoneFormatOptions}
            value={form.mobileCode}
            onChange={v => set('mobileCode', v)}
            placeholder="Select code"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
          <Input label="Mobile Number" value={form.mobileNumber} onChange={e => set('mobileNumber', e.target.value)} fullWidth disabled={dis} />
          <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} fullWidth disabled={dis} />
        </div>

        {/* Registration Address */}
        <h4 className="client-form__section-title">Registration Address</h4>
        <div className="client-form__grid">
          <Select
            label="Country (ENG)"
            options={countryOptions}
            value={form.regCountryEng}
            onChange={v => set('regCountryEng', v)}
            placeholder="Select country"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
          <Select
            label="City / Region (ENG)"
            options={communityOptions}
            value={form.regCityRegionEng}
            onChange={v => set('regCityRegionEng', v)}
            placeholder="Select community"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
          <Input label="Street (ENG)" value={form.regStreetEng} onChange={e => set('regStreetEng', e.target.value)} fullWidth disabled={dis} />
          <Input label="Building" value={form.regBuildingNumber} onChange={e => set('regBuildingNumber', e.target.value)} fullWidth disabled={dis} />
          <Input label="Apartment" value={form.regApartment} onChange={e => set('regApartment', e.target.value)} fullWidth disabled={dis} />
        </div>

        {/* Residence Address */}
        <h4 className="client-form__section-title">Residence Address</h4>
        <div className="client-form__grid">
          <Select
            label="Country (ENG)"
            options={countryOptions}
            value={form.resCountryEng}
            onChange={v => set('resCountryEng', v)}
            placeholder="Select country"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
          <Select
            label="City / Region (ENG)"
            options={communityOptions}
            value={form.resCityRegionEng}
            onChange={v => set('resCityRegionEng', v)}
            placeholder="Select community"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
          <Input label="Street (ENG)" value={form.resStreetEng} onChange={e => set('resStreetEng', e.target.value)} fullWidth disabled={dis} />
          <Input label="Building" value={form.resBuildingNumber} onChange={e => set('resBuildingNumber', e.target.value)} fullWidth disabled={dis} />
          <Input label="Apartment" value={form.resApartment} onChange={e => set('resApartment', e.target.value)} fullWidth disabled={dis} />
        </div>

        {/* Financial */}
        <h4 className="client-form__section-title">Financial Information</h4>
        <div className="client-form__grid">
          <Input label="Occupation" value={form.occupation} onChange={e => set('occupation', e.target.value)} fullWidth disabled={dis} />
          <Input label="Source of Income" value={form.sourceOfIncome} onChange={e => set('sourceOfIncome', e.target.value)} fullWidth disabled={dis} />
          <Input label="Monthly Income" type="number" value={form.monthlyIncome || ''} onChange={e => set('monthlyIncome', Number(e.target.value))} fullWidth disabled={dis} />
          <Input label="Monthly Turnover" type="number" value={form.monthlyTurnover || ''} onChange={e => set('monthlyTurnover', Number(e.target.value))} fullWidth disabled={dis} />
          <Input label="Source of Funds" value={form.sourceOfFunds} onChange={e => set('sourceOfFunds', e.target.value)} fullWidth disabled={dis} />
          <Input label="Purpose of Cooperation" value={form.purposeOfCooperationWithBank} onChange={e => set('purposeOfCooperationWithBank', e.target.value)} fullWidth disabled={dis} />
        </div>

        {/* Flags */}
        <h4 className="client-form__section-title">Additional</h4>
        <div className="client-form__flags">
          <Switch
            checked={form.isPoliticallyExposedPerson}
            onChange={v => fieldsEnabled && set('isPoliticallyExposedPerson', v)}
            label="Politically Exposed Person"
            disabled={dis}
          />
          <Switch
            checked={form.hasRestrictionsOnFunds}
            onChange={v => fieldsEnabled && set('hasRestrictionsOnFunds', v)}
            label="Has Restrictions on Funds"
            disabled={dis}
          />
        </div>

        {/* Agent / Relationship Manager */}
        <h4 className="client-form__section-title">Relationship Manager</h4>
        <div className="client-form__grid">
          <Select
            label="Agent"
            options={agentOptions}
            value={form.agentUserId}
            onChange={v => set('agentUserId', v)}
            placeholder="Select agent"
            disabled={dis || dropdownsLoading}
            fullWidth
          />
        </div>

        {/* Document Attachments */}
        <h4 className="client-form__section-title">Document Attachments</h4>
        <div className="client-form__attachments">
          {attachments.map((row, rowIdx) => (
            <div key={row.type} className="attachment-row">
              <div className="attachment-row__header">
                <div className="attachment-row__label">
                  <FileText size={14} />
                  <span>{row.label}</span>
                </div>
                <div className="attachment-row__actions">
                  <input
                    type="file"
                    ref={el => { fileInputRefs.current[rowIdx] = el; }}
                    className="attachment-row__input"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(rowIdx, file);
                      e.target.value = '';
                    }}
                    disabled={dis}
                  />
                  <div
                    className={`attachment-row__upload-wrap${row.uploading ? ' attachment-row__upload-wrap--active' : ''}`}
                    style={row.uploading ? { '--upload-progress': `${row.progress * 3.6}deg` } as React.CSSProperties : undefined}
                  >
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      icon={row.uploading ? <Spinner size={14} /> : <Upload size={14} />}
                      onClick={() => fileInputRefs.current[rowIdx]?.click()}
                      disabled={dis || row.uploading}
                    >
                      {row.uploading ? `${row.progress}%` : 'Upload file'}
                    </Button>
                  </div>
                </div>
              </div>
              {row.files.length > 0 && (
                <div className="attachment-row__files">
                  {row.files.map((f, fIdx) => (
                    <div key={f.id} className="attachment-file">
                      <FileText size={12} />
                      <span className="attachment-file__name">{f.fileName}</span>
                      <button
                        type="button"
                        className="attachment-file__remove"
                        onClick={() => handleRemoveAttachment(rowIdx, fIdx)}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="client-form__actions">
          <Button variant="default" type="button" onClick={handleClose}>Cancel</Button>
          <Button
            variant="primary"
            type="submit"
            loading={loading}
            disabled={!fieldsEnabled || passportCheckStatus === ClientCheckStatusEnum.AlreadyWilcoClient || passportCheckStatus === ClientCheckStatusEnum.AlreadyHaveApplication}
          >
            Create Client
          </Button>
        </div>
      </form>

      {/* Already Wilco Client popup */}
      {showAlreadyWilcoPopup && (
        <div className="client-form__popup-overlay" onClick={() => setShowAlreadyWilcoPopup(false)}>
          <div className="client-form__popup" onClick={e => e.stopPropagation()}>
            <h3>Already a Wilco Client</h3>
            <p>This passport belongs to an existing Wilco client. You cannot create a duplicate record.</p>
            <Button variant="primary" onClick={() => setShowAlreadyWilcoPopup(false)}>OK</Button>
          </div>
        </div>
      )}

      {/* Already Have Application popup */}
      {showAlreadyAppPopup && (
        <div className="client-form__popup-overlay" onClick={() => setShowAlreadyAppPopup(false)}>
          <div className="client-form__popup" onClick={e => e.stopPropagation()}>
            <h3>Application Exists</h3>
            <p>There is already an active application for this passport number.</p>
            <Button variant="primary" onClick={() => setShowAlreadyAppPopup(false)}>OK</Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
