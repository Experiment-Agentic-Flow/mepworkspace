import {
  WorkPackageDepartmentStatus,
  WorkPackageStatus,
} from '../models/work-package.model';

/** Demo overrides applied after registry mapping for prototype work packages. */
export interface WorkPackageSeedProfile {
  status: WorkPackageStatus;
  isOnHold?: boolean;
  isAtRisk?: boolean;
  progress?: number;
  workAreaSlugs?: string[];
  departmentStatus?: WorkPackageDepartmentStatus;
  /** Workshop overview card progress for WPs without model-linked assemblies. */
  assemblyProgress?: { completed: number; total: number };
  /** Demo estimated hours per work area for prioritization board totals. */
  estimatedHoursByWorkArea?: Partial<Record<string, number>>;
}

/**
 * Curated lifecycle + condition variety for Westminster and University Science seeds.
 * Workshop Overview shows Released to Shop + In Progress; prioritization board shows all non-Draft.
 * HNG-L4-001 (wp-1779187767707-0mqt1a) demonstrates multi-work-area assignment: one WP in two columns.
 */
export const WORK_PACKAGE_SEED_PROFILES: Record<string, WorkPackageSeedProfile> = {
  // Westminster — Downtown Office Complex (PROJ-001)
  'wp-1779181704021-bfsgz0': {
    status: 'In Progress',
    workAreaSlugs: ['copper'],
    progress: 48,
    isAtRisk: true,
    estimatedHoursByWorkArea: { copper: 40 },
    departmentStatus: { fabrication: 'In Progress', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779182010299-g3shdk': {
    status: 'Ready for Fab',
    workAreaSlugs: ['copper'],
    progress: 0,
    departmentStatus: { fabrication: 'Not Started', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779183131761-a5la0w': {
    status: 'In Progress',
    workAreaSlugs: ['carbon-steel'],
    progress: 76,
    estimatedHoursByWorkArea: { 'carbon-steel': 120 },
    departmentStatus: { fabrication: 'In Progress', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779185468557-yuyt80': {
    status: 'In Progress',
    workAreaSlugs: ['carbon-steel'],
    progress: 34,
    assemblyProgress: { completed: 2, total: 8 },
    departmentStatus: { fabrication: 'In Progress', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779186075419-a790nu': {
    status: 'Released to Shop',
    workAreaSlugs: ['pvc'],
    progress: 12,
    isOnHold: true,
    departmentStatus: { fabrication: 'Not Started', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779187282100-ne5so6': {
    status: 'Released to Shop',
    workAreaSlugs: ['copper'],
    progress: 8,
    assemblyProgress: { completed: 4, total: 12 },
    estimatedHoursByWorkArea: { copper: 25 },
    departmentStatus: { fabrication: 'In Progress', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779187392539-zd4um9': {
    status: 'Completed',
    workAreaSlugs: ['pvc'],
    progress: 100,
    departmentStatus: { fabrication: 'Complete', shipping: 'Complete', field: 'Not Started' },
  },
  // Multi-work-area demo: Hangers tag + Carbon/Stainless materials → two board columns, 1/2 badges
  'wp-1779187767707-0mqt1a': {
    status: 'In Progress',
    workAreaSlugs: ['hangers', 'carbon-steel'],
    progress: 82,
    estimatedHoursByWorkArea: { hangers: 18, 'carbon-steel': 42 },
    departmentStatus: { fabrication: 'In Progress', shipping: 'In Progress', field: 'Not Started' },
  },
  'wp-1779187887409-7fpsmt': {
    status: 'Released to Shop',
    workAreaSlugs: ['hangers'],
    progress: 20,
    assemblyProgress: { completed: 1, total: 5 },
    departmentStatus: { fabrication: 'Not Started', shipping: 'Not Started', field: 'Not Started' },
  },
  // Sheet shop — duct (not on pipe-shop workshop overview)
  'wp-1779182709640-erceqd': {
    status: 'Ready for Fab',
    workAreaSlugs: ['duct'],
    progress: 0,
    departmentStatus: { fabrication: 'Not Started', shipping: 'Not Started', field: 'Not Started' },
  },
  // University Science Building (PROJ-006)
  'wp-1779266168830-kx5slm': {
    status: 'In Progress',
    workAreaSlugs: ['copper'],
    progress: 22,
    isAtRisk: true,
    assemblyProgress: { completed: 2, total: 6 },
    estimatedHoursByWorkArea: { copper: 32 },
    departmentStatus: { fabrication: 'In Progress', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779266384662-yfpix3': {
    status: 'Ready for Fab',
    workAreaSlugs: ['copper'],
    progress: 0,
    departmentStatus: { fabrication: 'Not Started', shipping: 'Not Started', field: 'Not Started' },
  },
  'wp-1779267238720-bu70dc': {
    status: 'In Progress',
    workAreaSlugs: ['hangers'],
    progress: 64,
    departmentStatus: { fabrication: 'In Progress', shipping: 'Not Started', field: 'Not Started' },
  },
};
