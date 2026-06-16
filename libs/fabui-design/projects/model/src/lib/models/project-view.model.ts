import type { Project as FabuiProject } from '@hcworkspace/fabui/projects/models';
import type { MaterialType } from './project-material-type.model';
import type { ProjectPriority } from './project-priority.model';
import type { ProjectSettings } from './project-settings.model';

/**
 * App-facing project shape for fabui-design: canonical Corsa `Project` plus demo-only UI fields.
 *
 * Canonical API fields live on the nested Corsa shape (`jobsiteAddress`, `trimbleConnect`,
 * `createInfo`, `updateInfo`). Flat form-state fields that mirror site address (`addressLine1`,
 * `city`, …) are kept here for wizard/settings form backing — they are NOT populated by the API
 * mapper and should be treated as form-local state, not as a source of truth for Corsa data.
 */
export interface ProjectViewModel extends Omit<FabuiProject, 'generalContractor'> {
  /** fabui-design treats this as a plain display name string (not the Corsa association object). */
  generalContractor?: string;
  /** Demo / analytics (not first-class on Corsa) */
  completion?: number;
  teamSize?: number;
  budget?: number;
  spent?: number;

  /** Legacy label — often mirrored from `name` or city/state */
  location?: string;
  locationRegion?: string;
  endDate?: string;

  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  /** Site / jobsite country (ISO 3166-1 alpha-2), mirrors `jobsiteAddress.country`. */
  country?: string;

  projectSightMode?: 'create' | 'link';
  projectSightPortfolio?: string;
  trimbleConnectMode?: 'create' | 'link';
  autoSyncAccess?: boolean;

  foreman?: string;
  projectManager?: string;
  architect?: string;
  constructionManager?: string;
  superintendent?: string;
  fieldEngineer?: string;

  customerContactPerson?: string;
  customerEmail?: string;
  customerPhone?: string;

  shippingStreetAddress?: string;
  shippingCity?: string;
  shippingProvinceState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingContactPerson?: string;
  shippingContactPhone?: string;
  shippingSpecialInstructions?: string;

  contractStartDate?: string;
  contractEndDate?: string;
  contractValue?: number;
  contractType?: string;

  fabricationStart?: string;
  fabricationEnd?: string;
  assemblyStart?: string;
  assemblyEnd?: string;
  qaStart?: string;
  qaEnd?: string;
  targetShippingDate?: string;

  notaryName?: string;
  notaryState?: string;
  notaryCounty?: string;
  notaryCommissionExpires?: string;

  additionalProvinceState?: string;
  additionalTerritory?: string;
  additionalRegion?: string;
  additionalCountry?: string;

  buildingType?: string;

  /** Corsa demo / sandbox UI (see apps/fabui-design/docs/CORSA_DEMO_API_SPEC.md) */
  priority?: ProjectPriority | string;
  materialType?: MaterialType | string;
  primaryMaterial?: string | null;

  settings?: ProjectSettings;
}
