/**
 * Mock data for Admin Panel backend (localhost:3001).
 * Shapes match frontend: ApiResponse<T>, PaginatedData<T>, ApiUser, ApiClient, etc.
 */

// ── Auth: LoginResponseData ───────────────────────────────────

const mockLoginResponse = {
  accessToken: 'mock-access-token-' + Date.now(),
  refreshToken: 'mock-refresh-token-' + Date.now(),
  userId: 'user-1',
  email: 'admin@example.com',
  role: 'Admin',
  image: '',
  expireAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  name: 'Admin',
  surname: 'User',
};

// ── User: ApiUser (id, name, surname, email, image, partnerId, role, state) ──

const mockUsers = [
  { id: 'user-1', name: 'Admin', surname: 'User', email: 'admin@example.com', image: '', partnerId: 1, role: 1, state: 1 },
  { id: 'user-2', name: 'Jane', surname: 'Editor', email: 'jane@example.com', image: '', partnerId: 1, role: 2, state: 1 },
  { id: 'user-3', name: 'Bob', surname: 'Viewer', email: 'bob@example.com', image: '', partnerId: 1, role: 3, state: 1 },
  { id: 'user-4', name: 'Alice', surname: 'Smith', email: 'alice@example.com', image: '', partnerId: 1, role: 2, state: 2 },
  { id: 'user-5', name: 'Charlie', surname: 'Davis', email: 'charlie@example.com', image: '', partnerId: 1, role: 3, state: 1 },
];

// ── Client: ApiClientAttachment ───────────────────────────────

const emptyClientAttachment = {
  id: 'att-1',
  userName: 'System',
  name: 'doc',
  extension: 'pdf',
  size: 1024,
  creationDate: new Date().toISOString(),
};

// ── Client: ApiClient (full model for list/detail) ─────────────

const mockClients = [
  {
    id: 1,
    creationDate: '2025-01-15T10:00:00Z',
    state: 1,
    modifiedDate: '2025-02-01T14:30:00Z',
    clientCode: 'CLI-001',
    gender: 'M',
    nameENG: 'John',
    surnameENG: 'Doe',
    patronymicENG: '',
    nameArm: 'Ջոն',
    surnameArm: 'Դո',
    patronymicArm: '',
    passportOrIdNumber: 'AN123456',
    countryOfIssue: 'AM',
    passportIssueDate: '2020-01-01',
    passportExpiryDate: '2030-01-01',
    passportIssuingAuthority: 'Passport Office',
    passportOrIdNumber2: '',
    countryOfIssue2: '',
    passportIssueDate2: '',
    passportExpiryDate2: '',
    passportIssuingAuthority2: '',
    dateOfBirth: '1990-05-15',
    placeOfBirth: 'Yerevan',
    ssn: '',
    ssnIssueDate: null,
    regCountryEng: 'Armenia',
    regCityRegionEng: 'Yerevan',
    regStreetEng: 'Main St 1',
    regCountryArm: 'Հայաստան',
    regCityRegionArm: 'Երևան',
    regStreetArm: 'Գլխավոր 1',
    regBuildingNumber: '1',
    regApartment: '5',
    resCountryEng: 'Armenia',
    resCityRegionEng: 'Yerevan',
    resStreetEng: 'Main St 1',
    resCountryArm: 'Հայաստան',
    resCityRegionArm: 'Երևան',
    resStreetArm: 'Գլխավոր 1',
    resBuildingNumber: '1',
    resApartment: '5',
    registrationPlaceOfResidenceEng: 'Yerevan',
    registrationPlaceOfResidenceArm: 'Երևան',
    currentPlaceOfResidenceEng: 'Yerevan',
    currentPlaceOfResidenceArm: 'Երևան',
    mobileCode: '+374',
    mobileNumber: '99123456',
    email: 'john.doe@example.com',
    occupation: 'Engineer',
    sourceOfIncome: 'Employment',
    monthlyIncome: 5000,
    centerOfVitalInterests: 'Armenia',
    monthlyTurnover: 10000,
    sourceOfFunds: 'Salary',
    incomingTransfersCountriesAndPurpose: '',
    outgoingTransfersCountriesAndPurpose: '',
    otherRaBankAccountTypes: '',
    purposeOfCooperationWithBank: 'Personal',
    isPoliticallyExposedPerson: false,
    accountStatementGivingType: 1,
    cardStatementGivingType: 1,
    contractStatementGivingType: 1,
    hasRestrictionsOnFunds: false,
    comment: '',
    createdByUserId: 'user-1',
    agentUserId: 'user-2',
    createdUserFullName: 'Admin User',
    agentUserFullName: 'Jane Editor',
    attachments: [emptyClientAttachment],
  },
  {
    id: 2,
    creationDate: '2025-02-10T09:00:00Z',
    state: 1,
    modifiedDate: '2025-02-10T09:00:00Z',
    clientCode: 'CLI-002',
    gender: 'F',
    nameENG: 'Maria',
    surnameENG: 'Smith',
    patronymicENG: '',
    nameArm: 'Մարիա',
    surnameArm: 'Սմիթ',
    patronymicArm: '',
    passportOrIdNumber: 'AN654321',
    countryOfIssue: 'AM',
    passportIssueDate: '2019-06-01',
    passportExpiryDate: '2029-06-01',
    passportIssuingAuthority: 'Passport Office',
    passportOrIdNumber2: '',
    countryOfIssue2: '',
    passportIssueDate2: '',
    passportExpiryDate2: '',
    passportIssuingAuthority2: '',
    dateOfBirth: '1985-11-20',
    placeOfBirth: 'Gyumri',
    ssn: '',
    ssnIssueDate: null,
    regCountryEng: 'Armenia',
    regCityRegionEng: 'Shirak',
    regStreetEng: 'Street 2',
    regCountryArm: 'Հայաստան',
    regCityRegionArm: 'Շիրակ',
    regStreetArm: 'Փողոց 2',
    regBuildingNumber: '10',
    regApartment: '3',
    resCountryEng: 'Armenia',
    resCityRegionEng: 'Shirak',
    resStreetEng: 'Street 2',
    resCountryArm: 'Հայաստան',
    resCityRegionArm: 'Շիրակ',
    resStreetArm: 'Փողոց 2',
    resBuildingNumber: '10',
    resApartment: '3',
    registrationPlaceOfResidenceEng: 'Gyumri',
    registrationPlaceOfResidenceArm: 'Գյումրի',
    currentPlaceOfResidenceEng: 'Gyumri',
    currentPlaceOfResidenceArm: 'Գյումրի',
    mobileCode: '+374',
    mobileNumber: '77111222',
    email: 'maria.smith@example.com',
    occupation: 'Teacher',
    sourceOfIncome: 'Employment',
    monthlyIncome: 3500,
    centerOfVitalInterests: 'Armenia',
    monthlyTurnover: 5000,
    sourceOfFunds: 'Salary',
    incomingTransfersCountriesAndPurpose: '',
    outgoingTransfersCountriesAndPurpose: '',
    otherRaBankAccountTypes: '',
    purposeOfCooperationWithBank: 'Personal',
    isPoliticallyExposedPerson: false,
    accountStatementGivingType: 1,
    cardStatementGivingType: 1,
    contractStatementGivingType: 1,
    hasRestrictionsOnFunds: false,
    comment: '',
    createdByUserId: 'user-1',
    agentUserId: 'user-1',
    createdUserFullName: 'Admin User',
    agentUserFullName: 'Admin User',
    attachments: [],
  },
];

// ── History: ApiHistoryRecord ─────────────────────────────────

const mockHistory = [
  { id: 1, createdByUser: 'Admin User', createdByUserImage: null, clientName: 'John Doe', clientId: 101, agentUser: 'Jane Editor', agentUserImage: null, type: 'Client', action: 'Created', creationDate: '2025-02-01T14:30:00Z' },
  { id: 2, createdByUser: 'Jane Editor', createdByUserImage: null, clientName: 'Maria Smith', clientId: 102, agentUser: 'Admin User', agentUserImage: null, type: 'Client', action: 'Created', creationDate: '2025-02-10T09:00:00Z' },
  { id: 3, createdByUser: 'Admin User', createdByUserImage: null, clientName: 'John Doe', clientId: 101, agentUser: 'Jane Editor', agentUserImage: null, type: 'Client', action: 'Updated', creationDate: '2025-02-05T11:00:00Z' },
  { id: 4, createdByUser: 'Admin User', createdByUserImage: null, clientName: 'Alex Brown', clientId: 103, agentUser: 'Bob Viewer', agentUserImage: null, type: 'Client', action: 'Created', creationDate: '2025-02-12T16:00:00Z' },
  { id: 5, createdByUser: 'Jane Editor', createdByUserImage: null, clientName: 'Maria Smith', clientId: 102, agentUser: 'Admin User', agentUserImage: null, type: 'Client', action: 'Updated', creationDate: '2025-02-11T10:30:00Z' },
];

// ── Report: ReportSummary, ReportSummaryItem ───────────────────

const mockReportSummary = {
  clients: { currentCount: 156, previousCount: 142, percentageChange: 9.86, trend: 1 },
  accounts: { currentCount: 312, previousCount: 298, percentageChange: 4.7, trend: 1 },
  cards: { currentCount: 289, previousCount: 275, percentageChange: 5.09, trend: 1 },
};

// ── Report: ApiReportRecord ──────────────────────────────────

const mockReportList = [
  { userName: 'Admin User', clientsCount: 45, accountsCount: 90, cardsCount: 85 },
  { userName: 'Jane Editor', clientsCount: 62, accountsCount: 124, cardsCount: 98 },
  { userName: 'Bob Viewer', clientsCount: 49, accountsCount: 98, cardsCount: 106 },
];

// ── Settings: CountryOption, PhoneFormat, Community ──────────

const mockCountries = [
  { countryISO: 'AM', nameArm: 'Հայաստան', nameEng: 'Armenia' },
  { countryISO: 'US', nameArm: 'ԱՄՆ', nameEng: 'United States' },
  { countryISO: 'RU', nameArm: 'Ռուսաստան', nameEng: 'Russia' },
  { countryISO: 'GE', nameArm: 'Վրաստան', nameEng: 'Georgia' },
];

const mockPhoneFormats = [
  { id: 1, isoCode: 'AM', countryName: 'Armenia', dialCode: '+374', format: '## ### ###', example: '91 123 456', minDigits: 8, maxDigits: 8 },
  { id: 2, isoCode: 'US', countryName: 'United States', dialCode: '+1', format: '(###) ###-####', example: '(201) 555-0123', minDigits: 10, maxDigits: 10 },
];

const mockCommunities = [
  { code: 'YEREVAN', nameArm: 'Երևան', nameEng: 'Yerevan' },
  { code: 'GYUMRI', nameArm: 'Գյումրի', nameEng: 'Gyumri' },
  { code: 'VANADZOR', nameArm: 'Վանաձոր', nameEng: 'Vanadzor' },
];

// ── Settings: AgentUser ───────────────────────────────────────

const mockAgents = [
  { id: 'user-1', fullName: 'Admin User' },
  { id: 'user-2', fullName: 'Jane Editor' },
];

// Client check status: 1=NotFound, 2=Exist, 3=Closed, 4=AlreadyWilcoClient, 5=AlreadyHaveApplication
const CLIENT_CHECK = { NotFound: 1, Exist: 2, Closed: 3, AlreadyWilcoClient: 4, AlreadyHaveApplication: 5 };

// ── Response helpers (ApiResponse<T>, PaginatedData<T>) ────────

function success(data) {
  return { success: true, data, errors: [], message: '' };
}

function paginate(items, pageNumber, pageSize) {
  const start = (pageNumber - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  return { items: slice, totalCount: items.length, pageNumber, pageSize };
}

export {
  mockLoginResponse,
  mockUsers,
  mockClients,
  mockHistory,
  mockReportSummary,
  mockReportList,
  mockCountries,
  mockPhoneFormats,
  mockCommunities,
  mockAgents,
  CLIENT_CHECK,
  success,
  paginate,
  emptyClientAttachment,
};
