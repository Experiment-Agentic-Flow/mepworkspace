import { ProjectSettings } from './project-settings.model';
import { ProjectPermissions } from './user.model';

/**
 * Project Model
 * Represents a fabrication project in the system
 */

export enum ProjectStatus {
  Active = 'in-progress',
  OnHold = 'on-hold',
  Completed = 'completed',
  Planning = 'pending',
}

export enum ProjectPriority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Critical = 'critical',
}

export type MaterialType = 'steel' | 'piping' | 'mechanical' | 'mixed';

// Extended Corsa-style project interface
export interface Project {
  // Basic Info (Quick Create)
  id: string;
  name: string;
  prefix?: string;
  sequence?: string;
  suffix?: string;
  number?: string;
  company?: string;
  projectPhoto?: string;
  assignedShop?: string;
  startDate: string;
  endDate?: string;
  
  // External System Integration
  projectSightMode?: 'create' | 'link';
  projectSightPortfolio?: string;
  trimbleConnectMode?: 'create' | 'link';
  autoSyncAccess?: boolean;
  
  // Project Identification
  location: string;
  locationRegion?: string; // North America, Europe, Asia, Australia
  addressLine1?: string; // Street address
  addressLine2?: string; // Apartment, suite, unit, building, floor, etc.
  city?: string;
  state?: string; // State, province, region
  postalCode?: string; // ZIP or postal code
  status: ProjectStatus;
  priority: ProjectPriority;
  description: string;
  
  // Materials & Budget
  primaryMaterial?: string;
  materialType: MaterialType;
  budget: number;
  spent: number;
  estimatedCompletion: string;
  actualCompletion?: string;
  buildingType?: string; // Commercial, Industrial, Residential, Infrastructure
  projectType?: string; // Pipe, Mechanical, Fire Protection, HVAC, Plumbing, Electrical, etc.
  tags?: string[];
  
  // Key Contacts
  foreman?: string;
  projectManager?: string;
  architect?: string;
  generalContractor?: string; // General contractor company
  constructionManager?: string;
  superintendent?: string;
  fieldEngineer?: string;
  
  // Customer Information
  customerContactPerson?: string;
  customerEmail?: string;
  customerPhone?: string;
  
  // Shipping Details
  shippingStreetAddress?: string;
  shippingCity?: string;
  shippingProvinceState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingContactPerson?: string;
  shippingContactPhone?: string;
  shippingSpecialInstructions?: string;
  
  // Contract Information
  contractStartDate?: string;
  contractEndDate?: string;
  contractValue?: number;
  contractType?: string;
  contractDetails?: string;
  
  // Schedule Breakdown
  fabricationStart?: string;
  fabricationEnd?: string;
  assemblyStart?: string;
  assemblyEnd?: string;
  qaStart?: string;
  qaEnd?: string;
  targetShippingDate?: string;
  
  // Public Notary
  notaryName?: string;
  notaryState?: string;
  notaryCounty?: string;
  notaryCommissionExpires?: string;
  
  // Additional Locations
  additionalProvinceState?: string;
  additionalTerritory?: string;
  additionalRegion?: string;
  additionalCountry?: string;
  
  // Additional Notes
  notes?: string;
  
  // Display/UI fields
  completion: number;
  teamSize: number;
  color?: string;
  
  // Settings & Permissions
  settings?: ProjectSettings;
  permissions?: ProjectPermissions;
  
  // Metadata
  createdAt?: string;
  createdBy?: string;
  lastModifiedAt?: string;
  lastModifiedBy?: string;
}

/**
 * Convert project name to URL-friendly slug
 * Example: "Alpha Building - Chicago Office" => "alpha-building-chicago-office"
 */
export function projectNameToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Find project by slug (URL-friendly name)
 */
export function findProjectBySlug(projects: Project[], slug: string): Project | undefined {
  return projects.find(p => projectNameToSlug(p.name) === slug);
}
