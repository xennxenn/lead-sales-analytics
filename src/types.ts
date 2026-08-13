export interface LeadData {
  Lead_no: string;
  stage_name?: string;
  contact_name?: string;
  cs_phone?: string;
  total_amount?: number | string;
  payment_duration_days?: number | string;
  source_name?: string;
  site_name?: string;
  owner_name?: string;
  branch_no?: string;
  province?: string;
  no_of_installation?: string;
  time_frame_month?: string;
  create_date?: string;
  create_month?: string;
  create_year?: string;
  receipt_date?: string;
  discriptions?: string;
  desc_ads?: string;
  desc_opportunity?: string;
  desc_cause?: string;
  desc_quotation?: string;
  desc_remark?: string;
  fb_ads_sheet?: string;
  [key: string]: any;
}

export interface ColumnDef {
  id: string;
  label: string;
}

export interface FilterState {
  [key: string]: string[];
}

export interface DrillDownState {
  isOpen: boolean;
  title: string;
  data: LeadData[];
}

export interface AggregationResult {
  count: number;
  sum: number;
  avg: number;
  validNumbers: number;
}
