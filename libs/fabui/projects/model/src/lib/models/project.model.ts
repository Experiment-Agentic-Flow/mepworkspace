//!!! please design the system fist !!!

import { TDateISO } from './tdate-iso.model';
import { ProjectSettings } from './project-settings.model';
import { ProjectStatus } from './project-status.model';
import { ProjectPriority } from './project-priority.model';
import { MaterialType } from './project-material-type.model';

//!!! please design the system properly !!!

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
  startDate: TDateISO; // ISO 8601 string
  endDate?: TDateISO;   // ISO 8601 string
  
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
  estimatedCompletion: TDateISO;  // ISO 8601 string
  actualCompletion?: TDateISO;    // ISO 8601 string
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
  contractStartDate?: TDateISO;  // ISO 8601 string
  contractEndDate?: TDateISO;    // ISO 8601 string
  contractValue?: number;
  contractType?: string;
  contractDetails?: string;
  
  // Schedule Breakdown
  fabricationStart?: TDateISO;    // ISO 8601 string
  fabricationEnd?: TDateISO;      // ISO 8601 string
  assemblyStart?: TDateISO;       // ISO 8601 string
  assemblyEnd?: TDateISO;         // ISO 8601 string
  qaStart?: TDateISO;             // ISO 8601 string
  qaEnd?: TDateISO;               // ISO 8601 string
  targetShippingDate?: TDateISO;  // ISO 8601 string
  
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
  //permissions?: ProjectPermissions; //this is user-specific, maybe it should not be set in the project model
  
  // Metadata
  createdAt?: TDateISO;       // ISO 8601 string
  createdBy?: string;
  lastModifiedAt?: TDateISO;  // ISO 8601 string
  lastModifiedBy?: string;
}