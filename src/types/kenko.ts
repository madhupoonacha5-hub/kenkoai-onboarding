export type StudioKey = 'core' | 'pulse' | 'prana' | 'custom';

export type EngineMode = 'post_sale' | 'ae_trial';

export type MetricViewMode = 'executive' | 'operational';

export type ParityMode = 'kenko' | 'mindbody';

export type PhoneTab = 'home' | 'sched' | 'bk' | 'ai';

export interface StudioProfile {
  key: StudioKey;
  name: string;
  website: string;
  hex: string;
  bg: string;
  ink: string;
  dark: boolean;
  classes: string[];
  instructors: string[];
  bringNote: string;
  monthlyArpuUsd: number;
  avgMemberAutoPayUsd: number;
}

export interface RawCsvRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  pack: string;
  exp: string;
  card: string;
}

export interface CsvHeaders {
  id: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  pack: string | null;
  exp: string | null;
  card: string | null;
}

export interface ActiveEntitlement {
  plan: string;
  status: 'active' | 'expired';
  expires_at: string | null;
}

export type RecollectStatus = 'none' | 'pending' | 'sent' | 'collected';

export interface CleanedMember extends RawCsvRow {
  ph: string | null;
  e164: string | null;
  rawPhone: string;
  member_uuid: string;
  active_entitlement: ActiveEntitlement | null;
  stripe_recollect_flag: boolean;
  recollect_status: RecollectStatus;
}

export interface AuditDiffEntry {
  type: 'Duplicate' | 'Phone' | 'Payment token';
  before: string;
  after: string;
}

export interface MigrationStats {
  totalRows: number;
  uniqueMembers: number;
  duplicatesMerged: number;
  phonesNormalized: number;
  phonesNeedReview: number;
  activePacks: number;
  flaggedTokens: number;
  flaggedMembers: CleanedMember[];
  auditDiffs: AuditDiffEntry[];
  members: CleanedMember[];
}

export interface LoadedDataset {
  rows: RawCsvRow[];
  hdrs: CsvHeaders;
  stats: MigrationStats;
  fileName: string;
}

export interface ClassSession {
  id: number;
  dayOffset: number;
  time: string;
  name: string;
  instructor: string;
  capacity: number;
  spotsLeft: number;
}

export interface BookingRecord {
  classId: number;
  spot: number;
}

export interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
}

export interface RoadmapMilestone {
  id: string;
  phase: '30' | '60' | '90';
  phaseLabel: string;
  title: string;
  currentlySimulated: string;
  productionTarget: string;
  strategy: 'Build' | 'Buy' | 'Build + Buy';
  owner: string;
  impact: string;
}
