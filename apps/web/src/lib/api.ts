import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface OverviewMetrics {
  prs_scanned_7d: number;
  high_findings_7d: number;
  mean_time_to_fix_minutes: number;
  compliance_mode_coverage: {
    standard: number;
    pci: number;
    hipaa: number;
  };
  latest_runs: ScanRunSummary[];
}

export interface ScanRunSummary {
  id: number;
  repo: string;
  pr: number;
  commit: string;
  mode: string;
  started: string;
  duration: string;
  result: string;
  high: number;
  med: number;
  low: number;
}

export interface Finding {
  id: number;
  tool: string;
  rule_id?: string;
  file?: string;
  start_line?: number;
  end_line?: number;
  severity?: string;
  owasp_category?: string;
  message?: string;
  code_preview?: string;
  has_patch: boolean;
  repo_name: string;
  pr_number: number;
}

export interface Policy {
  id: number;
  org_id: string;
  min_severity_to_fail: string;
  require_formatting: boolean;
  allow_autofix: boolean;
  mode: string;
  updated_at: string;
}

// API functions
export const apiClient = {
  // Overview metrics
  getOverviewMetrics: (orgId?: string) =>
    api.get<OverviewMetrics>('/metrics/overview', { params: { org_id: orgId } }),

  // Scan runs
  getScanRuns: (params?: {
    repo_id?: number;
    mode?: string;
    result?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    page_size?: number;
  }) => api.get('/runs', { params }),

  getScanRunDetails: (runId: number) => api.get(`/runs/${runId}`),

  // Findings
  getFindings: (params?: {
    repo_id?: number;
    tool?: string;
    severity?: string;
    owasp?: string;
    page?: number;
    page_size?: number;
  }) => api.get('/findings', { params }),

  getFindingDetails: (findingId: number) => api.get(`/findings/${findingId}`),

  requestAutofix: (findingId: number) => api.post(`/findings/${findingId}/autofix`),

  // Policies
  getPolicies: (orgId?: string) => api.get<Policy[]>('/policies', { params: { org_id: orgId } }),

  getPolicy: (orgId: string) => api.get<Policy>(`/policies/${orgId}`),

  createOrUpdatePolicy: (policy: Omit<Policy, 'id' | 'updated_at'>) =>
    api.post<Policy>('/policies', policy),

  updatePolicy: (orgId: string, policy: Partial<Policy>) =>
    api.put<Policy>(`/policies/${orgId}`, policy),

  // Reports
  getComplianceReports: (orgId?: string) =>
    api.get('/reports/compliance', { params: { org_id: orgId } }),
};
