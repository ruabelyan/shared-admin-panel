import { api, ApiResponse } from './api';

// ── Response types ──────────────────────────────────────────

export interface CountryOption {
  countryISO: string;
  nameArm: string;
  nameEng: string;
}

export interface PhoneFormat {
  id: number;
  isoCode: string;
  countryName: string;
  dialCode: string;
  format: string;
  example: string;
  minDigits: number;
  maxDigits: number;
}

export interface Community {
  code: string;
  nameArm: string;
  nameEng: string;
}

export interface AgentUser {
  id: string;
  fullName: string;
}

// ── Service ──────────────────────────────────────────────────

export const settingsService = {
  async getCountries() {
    return api.get<ApiResponse<CountryOption[]>>('/Settings/countries');
  },

  async getPhoneFormats() {
    return api.get<ApiResponse<PhoneFormat[]>>('/Settings/phone-formats');
  },

  async getCommunities() {
    return api.get<ApiResponse<Community[]>>('/Settings/communities');
  },

  async getAgents() {
    return api.get<ApiResponse<AgentUser[]>>('/User/list-agents');
  },
};
