import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Pencil, Trash2, Save, X,
  Mail, Phone, MapPin, Briefcase, CreditCard, Download, FileText, Loader2,
} from 'lucide-react';
import { Button, Card, Badge, Avatar, Input, Switch, ConfirmDialog, Spinner, Tabs, Breadcrumbs, Skeleton } from '../../design-system';
import { useAppDispatch, useAppSelector } from '../../store';
import { addToast } from '../../store/slices/uiSlice';
import { clientService, ApiClient, ClientCreateRequest } from '../../services/clientService';
import { CLIENT_STATE_MAP } from '../../services/clientService';
import { getBaseUrl } from '../../services/api';
import './ClientDetails.css';

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
};

const toDateInput = (dateStr: string) => {
  if (!dateStr) return '';
  return dateStr.substring(0, 10);
};

// Convert ApiClient to editable form
const toFormData = (c: ApiClient): ClientCreateRequest => ({
  nameENG: c.nameENG || '',
  surnameENG: c.surnameENG || '',
  patronymicENG: c.patronymicENG || '',
  nameArm: c.nameArm || '',
  surnameArm: c.surnameArm || '',
  patronymicArm: c.patronymicArm || '',
  gender: c.gender || '',
  passportOrIdNumber: c.passportOrIdNumber || '',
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

export const ClientDetails: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [client, setClient] = useState<ApiClient | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ClientCreateRequest | null>(null);
  const [showDelete, setShowDelete] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Fetch client details
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await clientService.getById(Number(clientId));
        setClient(res.data);
        setForm(toFormData(res.data));
      } catch (err: any) {
        setError(err.message || 'Failed to load client');
      } finally {
        setLoading(false);
      }
    };
    if (clientId) load();
  }, [clientId]);

  const set = (field: keyof ClientCreateRequest, value: string | number | boolean) => {
    setForm(prev => prev ? { ...prev, [field]: value } : prev);
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    if (client) setForm(toFormData(client));
    setEditing(false);
  };

  const handleSave = async () => {
    if (!form || !client) return;
    setSaving(true);
    try {
      const res = await clientService.update(client.id, form);
      setClient(res.data);
      setForm(toFormData(res.data));
      setEditing(false);
      dispatch(addToast({ type: 'success', message: 'Client updated successfully' }));
    } catch (err: any) {
      dispatch(addToast({ type: 'error', message: err.message || 'Failed to update client' }));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!client) return;
    try {
      await clientService.remove(client.id);
      dispatch(addToast({ type: 'success', message: 'Client deleted successfully' }));
      navigate('/clients');
    } catch (err: any) {
      dispatch(addToast({ type: 'error', message: err.message || 'Failed to delete client' }));
    }
  };

  if (loading) {
    return (
      <div className="client-details">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Clients', href: '/clients' }, { label: '…' }]} />
        <div className="client-details__skeleton">
          <div className="client-details__skeleton-header">
            <Skeleton width={72} height={72} borderRadius="50%" />
            <div className="client-details__skeleton-title">
              <Skeleton width={200} height={24} />
              <Skeleton width={160} height={16} />
            </div>
          </div>
          <div className="client-details__skeleton-body">
            <Skeleton width="100%" height={16} />
            <Skeleton width="90%" height={16} />
            <Skeleton width="70%" height={16} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !client || !form) {
    return (
      <div className="client-details">
        <div className="client-details__not-found">
          <h2>{error || 'Client not found'}</h2>
          <Button variant="primary" onClick={() => navigate('/clients')}>Back to Clients</Button>
        </div>
      </div>
    );
  }

  const status = CLIENT_STATE_MAP[client.state] || 'inactive';
  const dis = !editing;

  const tabs = [
    { key: 'personal', label: 'Personal Info' },
    { key: 'identity', label: 'Identity & Passport' },
    { key: 'address', label: 'Addresses' },
    { key: 'financial', label: 'Financial' },
    { key: 'other', label: 'Other' },
  ];

  return (
    <div className="client-details">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Clients', href: '/clients' },
          { label: `${client.nameENG} ${client.surnameENG}` },
        ]}
      />
      {/* Back */}
      <motion.button
        className="client-details__back"
        onClick={() => navigate('/clients')}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ArrowLeft size={16} /> Back to Clients
      </motion.button>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Card className="client-details__header-card" padding="lg">
          <div className="client-details__header-top">
            <div className="client-details__header-info">
              <Avatar name={`${client.nameENG} ${client.surnameENG}`} size={64} />
              <div className="client-details__header-text">
                <h1 className="client-details__name">{client.nameENG} {client.surnameENG}</h1>
                <div className="client-details__meta">
                  {client.email && <span className="client-details__meta-item"><Mail size={14} /> {client.email}</span>}
                  {client.mobileNumber && <span className="client-details__meta-item"><Phone size={14} /> {client.mobileCode}{client.mobileNumber}</span>}
                  {client.clientCode && <span className="client-details__meta-item"><CreditCard size={14} /> {client.clientCode}</span>}
                </div>
                <div className="client-details__badges">
                  <Badge variant={status === 'active' ? 'success' : 'default'} dot>
                    {status === 'active' ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="client-details__header-actions">
              {editing ? (
                <>
                  <Button variant="default" size="sm" icon={<X size={14} />} onClick={handleCancel}>Cancel</Button>
                  <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={handleSave} loading={saving}>Save</Button>
                </>
              ) : (
                <>
                  <Button variant="default" size="sm" icon={<Pencil size={14} />} onClick={handleEdit}>Edit</Button>
                  <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setShowDelete(true)}>Delete</Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab} />

      {/* Tab content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="client-details__tab-content"
      >
        {activeTab === 'personal' && (
          <Card>
            <h3 className="client-details__section-title">Personal Information (English)</h3>
            <div className="client-details__form-grid">
              <Input label="First Name (ENG)" value={form.nameENG} onChange={e => set('nameENG', e.target.value)} disabled={dis} fullWidth />
              <Input label="Last Name (ENG)" value={form.surnameENG} onChange={e => set('surnameENG', e.target.value)} disabled={dis} fullWidth />
              <Input label="Patronymic (ENG)" value={form.patronymicENG} onChange={e => set('patronymicENG', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Personal Information (Armenian)</h3>
            <div className="client-details__form-grid">
              <Input label="First Name (ARM)" value={form.nameArm} onChange={e => set('nameArm', e.target.value)} disabled={dis} fullWidth />
              <Input label="Last Name (ARM)" value={form.surnameArm} onChange={e => set('surnameArm', e.target.value)} disabled={dis} fullWidth />
              <Input label="Patronymic (ARM)" value={form.patronymicArm} onChange={e => set('patronymicArm', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Contact</h3>
            <div className="client-details__form-grid">
              <Input label="Mobile Code" value={form.mobileCode} onChange={e => set('mobileCode', e.target.value)} disabled={dis} fullWidth />
              <Input label="Mobile Number" value={form.mobileNumber} onChange={e => set('mobileNumber', e.target.value)} disabled={dis} fullWidth />
              <Input label="Email" value={form.email} onChange={e => set('email', e.target.value)} disabled={dis} fullWidth />
              <Input label="Gender" value={form.gender} onChange={e => set('gender', e.target.value)} disabled={dis} fullWidth />
              <Input label="Date of Birth" type="date" value={toDateInput(form.dateOfBirth)} onChange={e => set('dateOfBirth', e.target.value)} disabled={dis} fullWidth />
              <Input label="Place of Birth" value={form.placeOfBirth} onChange={e => set('placeOfBirth', e.target.value)} disabled={dis} fullWidth />
            </div>

            {/* Read-only meta */}
            <h3 className="client-details__section-title">System Info</h3>
            <div className="client-details__form-grid">
              <Input label="Client Code" value={client.clientCode || ''} disabled fullWidth />
              <Input label="Created" value={formatDate(client.creationDate)} disabled fullWidth />
              <Input label="Modified" value={formatDate(client.modifiedDate)} disabled fullWidth />
              <Input label="Created By" value={client.createdUserFullName || ''} disabled fullWidth />
              <Input label="Agent" value={client.agentUserFullName || ''} disabled fullWidth />
            </div>
          </Card>
        )}

        {activeTab === 'identity' && (
          <Card>
            <h3 className="client-details__section-title">SSN</h3>
            <div className="client-details__form-grid">
              <Input label="SSN" value={form.ssn} onChange={e => set('ssn', e.target.value)} disabled={dis} fullWidth />
              <Input label="SSN Issue Date" type="date" value={toDateInput(form.ssnIssueDate)} onChange={e => set('ssnIssueDate', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Passport / ID (Primary)</h3>
            <div className="client-details__form-grid">
              <Input label="Number" value={form.passportOrIdNumber} onChange={e => set('passportOrIdNumber', e.target.value)} disabled={dis} fullWidth />
              <Input label="Country of Issue" value={form.countryOfIssue} onChange={e => set('countryOfIssue', e.target.value)} disabled={dis} fullWidth />
              <Input label="Issue Date" type="date" value={toDateInput(form.passportIssueDate)} onChange={e => set('passportIssueDate', e.target.value)} disabled={dis} fullWidth />
              <Input label="Expiry Date" type="date" value={toDateInput(form.passportExpiryDate)} onChange={e => set('passportExpiryDate', e.target.value)} disabled={dis} fullWidth />
              <Input label="Issuing Authority" value={form.passportIssuingAuthority} onChange={e => set('passportIssuingAuthority', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Passport / ID (Secondary)</h3>
            <div className="client-details__form-grid">
              <Input label="Number" value={form.passportOrIdNumber2} onChange={e => set('passportOrIdNumber2', e.target.value)} disabled={dis} fullWidth />
              <Input label="Country of Issue" value={form.countryOfIssue2} onChange={e => set('countryOfIssue2', e.target.value)} disabled={dis} fullWidth />
              <Input label="Issue Date" type="date" value={toDateInput(form.passportIssueDate2)} onChange={e => set('passportIssueDate2', e.target.value)} disabled={dis} fullWidth />
              <Input label="Expiry Date" type="date" value={toDateInput(form.passportExpiryDate2)} onChange={e => set('passportExpiryDate2', e.target.value)} disabled={dis} fullWidth />
              <Input label="Issuing Authority" value={form.passportIssuingAuthority2} onChange={e => set('passportIssuingAuthority2', e.target.value)} disabled={dis} fullWidth />
            </div>
          </Card>
        )}

        {activeTab === 'address' && (
          <Card>
            <h3 className="client-details__section-title">Registration Address (English)</h3>
            <div className="client-details__form-grid">
              <Input label="Country" value={form.regCountryEng} onChange={e => set('regCountryEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="City / Region" value={form.regCityRegionEng} onChange={e => set('regCityRegionEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="Street" value={form.regStreetEng} onChange={e => set('regStreetEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="Building" value={form.regBuildingNumber} onChange={e => set('regBuildingNumber', e.target.value)} disabled={dis} fullWidth />
              <Input label="Apartment" value={form.regApartment} onChange={e => set('regApartment', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Registration Address (Armenian)</h3>
            <div className="client-details__form-grid">
              <Input label="Country" value={form.regCountryArm} onChange={e => set('regCountryArm', e.target.value)} disabled={dis} fullWidth />
              <Input label="City / Region" value={form.regCityRegionArm} onChange={e => set('regCityRegionArm', e.target.value)} disabled={dis} fullWidth />
              <Input label="Street" value={form.regStreetArm} onChange={e => set('regStreetArm', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Residence Address (English)</h3>
            <div className="client-details__form-grid">
              <Input label="Country" value={form.resCountryEng} onChange={e => set('resCountryEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="City / Region" value={form.resCityRegionEng} onChange={e => set('resCityRegionEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="Street" value={form.resStreetEng} onChange={e => set('resStreetEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="Building" value={form.resBuildingNumber} onChange={e => set('resBuildingNumber', e.target.value)} disabled={dis} fullWidth />
              <Input label="Apartment" value={form.resApartment} onChange={e => set('resApartment', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Residence Address (Armenian)</h3>
            <div className="client-details__form-grid">
              <Input label="Country" value={form.resCountryArm} onChange={e => set('resCountryArm', e.target.value)} disabled={dis} fullWidth />
              <Input label="City / Region" value={form.resCityRegionArm} onChange={e => set('resCityRegionArm', e.target.value)} disabled={dis} fullWidth />
              <Input label="Street" value={form.resStreetArm} onChange={e => set('resStreetArm', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Place of Residence (Summary)</h3>
            <div className="client-details__form-grid">
              <Input label="Registration (ENG)" value={form.registrationPlaceOfResidenceEng} onChange={e => set('registrationPlaceOfResidenceEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="Registration (ARM)" value={form.registrationPlaceOfResidenceArm} onChange={e => set('registrationPlaceOfResidenceArm', e.target.value)} disabled={dis} fullWidth />
              <Input label="Current (ENG)" value={form.currentPlaceOfResidenceEng} onChange={e => set('currentPlaceOfResidenceEng', e.target.value)} disabled={dis} fullWidth />
              <Input label="Current (ARM)" value={form.currentPlaceOfResidenceArm} onChange={e => set('currentPlaceOfResidenceArm', e.target.value)} disabled={dis} fullWidth />
            </div>
          </Card>
        )}

        {activeTab === 'financial' && (
          <Card>
            <h3 className="client-details__section-title">Employment & Income</h3>
            <div className="client-details__form-grid">
              <Input label="Occupation" value={form.occupation} onChange={e => set('occupation', e.target.value)} disabled={dis} fullWidth />
              <Input label="Source of Income" value={form.sourceOfIncome} onChange={e => set('sourceOfIncome', e.target.value)} disabled={dis} fullWidth />
              <Input label="Monthly Income" type="number" value={form.monthlyIncome || ''} onChange={e => set('monthlyIncome', Number(e.target.value))} disabled={dis} fullWidth />
              <Input label="Center of Vital Interests" value={form.centerOfVitalInterests} onChange={e => set('centerOfVitalInterests', e.target.value)} disabled={dis} fullWidth />
              <Input label="Monthly Turnover" type="number" value={form.monthlyTurnover || ''} onChange={e => set('monthlyTurnover', Number(e.target.value))} disabled={dis} fullWidth />
              <Input label="Source of Funds" value={form.sourceOfFunds} onChange={e => set('sourceOfFunds', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Transfers</h3>
            <div className="client-details__form-grid">
              <Input label="Incoming Transfers" value={form.incomingTransfersCountriesAndPurpose} onChange={e => set('incomingTransfersCountriesAndPurpose', e.target.value)} disabled={dis} fullWidth />
              <Input label="Outgoing Transfers" value={form.outgoingTransfersCountriesAndPurpose} onChange={e => set('outgoingTransfersCountriesAndPurpose', e.target.value)} disabled={dis} fullWidth />
            </div>

            <h3 className="client-details__section-title">Banking</h3>
            <div className="client-details__form-grid">
              <Input label="Other RA Bank Accounts" value={form.otherRaBankAccountTypes} onChange={e => set('otherRaBankAccountTypes', e.target.value)} disabled={dis} fullWidth />
              <Input label="Purpose of Cooperation" value={form.purposeOfCooperationWithBank} onChange={e => set('purposeOfCooperationWithBank', e.target.value)} disabled={dis} fullWidth />
            </div>
          </Card>
        )}

        {activeTab === 'other' && (
          <Card>
            <h3 className="client-details__section-title">Flags</h3>
            <div className="client-details__flags">
              <Switch
                checked={form.isPoliticallyExposedPerson}
                onChange={v => editing && set('isPoliticallyExposedPerson', v)}
                label="Politically Exposed Person"
                disabled={dis}
              />
              <Switch
                checked={form.hasRestrictionsOnFunds}
                onChange={v => editing && set('hasRestrictionsOnFunds', v)}
                label="Has Restrictions on Funds"
                disabled={dis}
              />
            </div>

            <h3 className="client-details__section-title">Statement Preferences</h3>
            <div className="client-details__form-grid">
              <Input label="Account Statement Type" type="number" value={form.accountStatementGivingType} onChange={e => set('accountStatementGivingType', Number(e.target.value))} disabled={dis} fullWidth />
              <Input label="Card Statement Type" type="number" value={form.cardStatementGivingType} onChange={e => set('cardStatementGivingType', Number(e.target.value))} disabled={dis} fullWidth />
              <Input label="Contract Statement Type" type="number" value={form.contractStatementGivingType} onChange={e => set('contractStatementGivingType', Number(e.target.value))} disabled={dis} fullWidth />
            </div>

            {/* <h3 className="client-details__section-title">Agent</h3>
            <div className="client-details__form-grid">
              <Input label="Agent User ID" value={form.agentUserId} onChange={e => set('agentUserId', e.target.value)} disabled={dis} fullWidth />
            </div> */}

            {client.attachments && client.attachments.length > 0 && (
              <>
                <h3 className="client-details__section-title">Attachments ({client.attachments.length})</h3>
                <div className="client-details__attachments">
                  {client.attachments.map(att => (
                    <div key={att.id} className="client-details__attachment">
                      <div className="client-details__attachment-info">
                        <FileText size={16} className="client-details__attachment-icon" />
                        <div>
                          <span className="client-details__attachment-name">{att.name}.{att.extension}</span>
                          <span className="client-details__attachment-meta">
                            {att.size >= 1024 * 1024
                              ? `${(att.size / (1024 * 1024)).toFixed(1)} MB`
                              : `${(att.size / 1024).toFixed(1)} KB`}
                            {att.userName && ` · ${att.userName}`}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`client-details__attachment-download ${downloadingId === att.id ? 'client-details__attachment-download--loading' : ''}`}
                        disabled={downloadingId === att.id}
                        onClick={() => {
                          setDownloadingId(att.id);
                          const token = localStorage.getItem('accessToken');
                          const url = `${getBaseUrl()}/Attachment/download/${att.id}`;
                          fetch(url, {
                            headers: token ? { Authorization: `Bearer ${token}` } : {},
                          })
                            .then(res => {
                              if (!res.ok) throw new Error('Download failed');
                              return res.blob();
                            })
                            .then(blob => {
                              const a = document.createElement('a');
                              a.href = URL.createObjectURL(blob);
                              a.download = `${att.name}.${att.extension}`;
                              a.click();
                              URL.revokeObjectURL(a.href);
                            })
                            .catch(() => {
                              dispatch(addToast({ type: 'error', message: 'Failed to download file' }));
                            })
                            .finally(() => {
                              setDownloadingId(null);
                            });
                        }}
                        title={downloadingId === att.id ? 'Downloading...' : 'Download'}
                      >
                        {downloadingId === att.id ? (
                          <Loader2 size={16} className="client-details__attachment-spinner" />
                        ) : (
                          <Download size={16} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        )}
      </motion.div>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Client"
        message={`Are you sure you want to delete ${client.nameENG} ${client.surnameENG}? This action can't be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};
