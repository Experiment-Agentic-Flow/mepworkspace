import type { BOMCategory, BOMItemStatus } from './bom.models';
import type { ModelFilterState } from '../model-panel/filters-tab/filter.models';

/**
 * Serializable filter snapshot for worker queries (matches grid filter signals + optional model filters).
 */
export interface BomQueryFilterPack {
  searchTerm: string;
  filterCategory: BOMCategory | 'all';
  filterWorkPackage: string;
  filterSpool: string;
  filterStatus: BOMItemStatus | 'all';
  /** From `fabui-bom-panel` when embedded in Focus etc. */
  panelFilterAssemblyId?: string | null;
  panelFilterWorkPackageId?: string | null;
  /** Model panel filter tab — optional; must be JSON-cloneable */
  externalFilter?: ModelFilterState;
}

/** DevExtreme load options passed to the worker (JSON-safe subset). */
export interface BomWorkerLoadOptions {
  skip?: number;
  take?: number;
  sort?: Array<{ selector: string; desc?: boolean }>;
}
