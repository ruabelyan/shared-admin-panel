import { api, ApiResponse, PaginatedData, getBaseUrl } from './api';

// ── Passport check status enum ──────────────────────────────

export enum ClientCheckStatusEnum {
  NotFound = 1,
  Exist = 2,
  Closed = 3,
  AlreadyWilcoClient = 4,
  AlreadyHaveApplication = 5,
}

// ── API Client model (matches backend response) ─────────────

export interface ApiClientAttachment {
  id: string;
  userName: string;
  name: string;
  extension: string;
  size: number;
  creationDate: string;
}

export interface ApiClient {
  id: number;
  creationDate: string;
  state: number;
  modifiedDate: string;
  clientCode: string;
  gender: string;
  nameENG: string;
  surnameENG: string;
  patronymicENG: string;
  nameArm: string;
  surnameArm: string;
  patronymicArm: string;
  passportOrIdNumber: string;
  countryOfIssue: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  passportIssuingAuthority: string;
  passportOrIdNumber2: string;
  countryOfIssue2: string;
  passportIssueDate2: string;
  passportExpiryDate2: string;
  passportIssuingAuthority2: string;
  dateOfBirth: string;
  placeOfBirth: string;
  ssn: string;
  ssnIssueDate: string;
  regCountryEng: string;
  regCityRegionEng: string;
  regStreetEng: string;
  regCountryArm: string;
  regCityRegionArm: string;
  regStreetArm: string;
  regBuildingNumber: string;
  regApartment: string;
  resCountryEng: string;
  resCityRegionEng: string;
  resStreetEng: string;
  resCountryArm: string;
  resCityRegionArm: string;
  resStreetArm: string;
  resBuildingNumber: string;
  resApartment: string;
  registrationPlaceOfResidenceEng: string;
  registrationPlaceOfResidenceArm: string;
  currentPlaceOfResidenceEng: string;
  currentPlaceOfResidenceArm: string;
  mobileCode: string;
  mobileNumber: string;
  email: string;
  occupation: string;
  sourceOfIncome: string;
  monthlyIncome: number;
  centerOfVitalInterests: string;
  monthlyTurnover: number;
  sourceOfFunds: string;
  incomingTransfersCountriesAndPurpose: string;
  outgoingTransfersCountriesAndPurpose: string;
  otherRaBankAccountTypes: string;
  purposeOfCooperationWithBank: string;
  isPoliticallyExposedPerson: boolean;
  accountStatementGivingType: number;
  cardStatementGivingType: number;
  contractStatementGivingType: number;
  hasRestrictionsOnFunds: boolean;
  comment: string;
  createdByUserId: string;
  agentUserId: string;
  createdUserFullName: string;
  agentUserFullName: string;
  attachments: ApiClientAttachment[];
}

// ── Create / Update request model ────────────────────────────

export interface ClientCreateRequest {
  nameENG: string;
  surnameENG: string;
  patronymicENG: string;
  nameArm: string;
  surnameArm: string;
  patronymicArm: string;
  passportOrIdNumber: string;
  countryOfIssue: string;
  passportIssueDate: string | null;
  passportExpiryDate: string | null;
  passportIssuingAuthority: string;
  gender: string;
  passportOrIdNumber2: string;
  countryOfIssue2: string;
  passportIssueDate2: string | null;
  passportExpiryDate2: string | null;
  passportIssuingAuthority2: string;
  dateOfBirth: string | null;
  placeOfBirth: string;
  ssn: string;
  ssnIssueDate: string | null;
  regCountryEng: string;
  regCityRegionEng: string;
  regStreetEng: string;
  regCountryArm: string;
  regCityRegionArm: string;
  regStreetArm: string;
  regBuildingNumber: string;
  regApartment: string;
  resCountryEng: string;
  resCityRegionEng: string;
  resStreetEng: string;
  resCountryArm: string;
  resCityRegionArm: string;
  resStreetArm: string;
  resBuildingNumber: string;
  resApartment: string;
  registrationPlaceOfResidenceEng: string;
  registrationPlaceOfResidenceArm: string;
  currentPlaceOfResidenceEng: string;
  currentPlaceOfResidenceArm: string;
  mobileCode: string;
  mobileNumber: string;
  email: string;
  occupation: string;
  sourceOfIncome: string;
  monthlyIncome: number;
  centerOfVitalInterests: string;
  monthlyTurnover: number;
  sourceOfFunds: string;
  incomingTransfersCountriesAndPurpose: string;
  outgoingTransfersCountriesAndPurpose: string;
  otherRaBankAccountTypes: string;
  purposeOfCooperationWithBank: string;
  isPoliticallyExposedPerson: boolean;
  hasRestrictionsOnFunds: boolean;
  accountStatementGivingType: number;
  cardStatementGivingType: number;
  contractStatementGivingType: number;
  attachmentIds: string[];
  agentUserId: string;
}

// ── List request model ───────────────────────────────────────

export interface ClientQueryRequest {
  userId: string;
  query: {
    pagination: {
      pageNumber: number;
      pageSize: number;
    };
    sorting: {
      sortBy: string;
      desc: boolean;
    };
    filters: {
      field: string;
      value: string;
    }[];
  };
}

// ── State maps ───────────────────────────────────────────────

export const CLIENT_STATE_MAP: Record<number, 'active' | 'inactive'> = {
  1: 'active',
  2: 'inactive',
};

// ── Sanitize empty date fields → null ────────────────────────

const DATE_FIELDS: (keyof ClientCreateRequest)[] = [
  'passportIssueDate', 'passportExpiryDate',
  'passportIssueDate2', 'passportExpiryDate2',
  'dateOfBirth', 'ssnIssueDate',
];

const sanitizeDates = (data: ClientCreateRequest): ClientCreateRequest => {
  const result = { ...data };
  for (const key of DATE_FIELDS) {
    if (!(result as any)[key]) {
      (result as any)[key] = null;
    }
  }
  return result;
};

// ── Service ──────────────────────────────────────────────────

export const clientService = {
  async getAll(params: {
    userId: string;
    pageNumber: number;
    pageSize: number;
    sortBy: string;
    desc: boolean;
    filters?: { field: string; value: string }[];
  }) {
    const body: ClientQueryRequest = {
      userId: params.userId,
      query: {
        pagination: {
          pageNumber: params.pageNumber,
          pageSize: params.pageSize,
        },
        sorting: {
          sortBy: params.sortBy,
          desc: params.desc,
        },
        filters: params.filters || [],
      },
    };

    return api.post<ApiResponse<PaginatedData<ApiClient>>>('/Client/list', body);
  },

  async getById(id: number) {
    return api.get<ApiResponse<ApiClient>>(`/Client/${id}`);
  },

  async create(data: ClientCreateRequest) {
    return api.post<ApiResponse<ApiClient>>('/Client/create', sanitizeDates(data));
  },

  async update(id: number, data: ClientCreateRequest) {
    return api.post<ApiResponse<ApiClient>>('/Client/update', { id, ...sanitizeDates(data) });
  },

  async remove(id: number) {
    return api.delete<ApiResponse<null>>(`/Client/${id}`);
  },

  async checkPassport(passport: string) {
    return api.post<ApiResponse<ClientCheckStatusEnum>>(`/Client/check-client-exist?passport=${encodeURIComponent(passport)}`, {});
  },

  async getByPassport(passport: string) {
    return api.post<ApiResponse<ApiClient>>(`/Client/get-existingclient-Info?passport=${encodeURIComponent(passport)}`, {});
  },

  uploadAttachment(
    file: File,
    attachmentType: number,
    onProgress?: (percent: number) => void,
  ): Promise<ApiResponse<string>> {
    const token = localStorage.getItem('accessToken');
    const formData = new FormData();
    formData.append('File', file);
    formData.append('Name', crypto.randomUUID());
    formData.append('Extension', file.name.split('.').pop() || '');
    formData.append('AttachmentType', String(attachmentType));

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${getBaseUrl()}/Attachment/upload`);
      if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300 && data.success !== false) {
            resolve(data);
          } else {
            reject(new Error(data.message || 'Upload failed'));
          }
        } catch {
          reject(new Error('Invalid response from server'));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during upload'));
      xhr.send(formData);
    });
  },
};
