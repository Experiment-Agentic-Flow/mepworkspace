import { Injectable } from '@angular/core';

/**
 * Tag Standards Service
 *
 * Single source of truth for tag/badge implementation standards across FAB UI.
 * This service enforces consistent tag styling based on semantic meaning (category).
 *
 */

// ============================================================
// ENUMS & TYPES
// ============================================================

export enum TagCategory {
  Priority = 'Priority',
  Status = 'Status',
  Type = 'Type',
  Department = 'Department',
  Skill = 'Skill',
  Equipment = 'Equipment',
  Material = 'Material',
  Quality = 'Quality',
  Custom = 'Custom',
  Location = 'Location',
  Customer = 'Customer',
  Phase = 'Phase',
  Certification = 'Certification',
  WorkArea = 'Work Area',
  DeliverySchedule = 'Delivery Schedule',
  ProjectType = 'Project Type',
  MaterialType = 'Material Type',
}

export enum TagType {
  UserDefined = 'User Defined',     // Pills - Modus WC preferred
  Status = 'Status',                 // Modus WC preferred
  Priority = 'Priority',             // Modus WC preferred
  Count = 'Count & Metric',          // Modus WC preferred
  Department = 'Department',         // Custom CSS with custom colors
  Action = 'Action',                 // Custom CSS (filter/action chips)
  Scope = 'Scope & Metadata',        // Custom CSS (outlined)
  User = 'User Avatar',              // Custom CSS with avatar
}

// ============================================================
// MODUS SEMANTIC COLORS
// ============================================================

export interface SemanticColor {
  value: string;
  label: string;
  token: string;
  modusProp: 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary';
}

export const MODUS_SEMANTIC_COLORS: SemanticColor[] = [
  { value: '#1e8a44', label: 'Success / Active', token: '--modus-wc-color-success', modusProp: 'success' },
  { value: '#0063a3', label: 'Primary / Normal', token: '--modus-wc-color-primary', modusProp: 'primary' },
  { value: '#fbad26', label: 'Secondary / Amber', token: '--modus-wc-color-secondary', modusProp: 'secondary' },
  { value: '#e87722', label: 'Warning / High', token: '--modus-wc-color-warning', modusProp: 'warning' },
  { value: '#da212c', label: 'Danger / Urgent', token: '--modus-wc-color-danger', modusProp: 'danger' },
  { value: '#6a6e79', label: 'Tertiary / Low', token: '--modus-wc-color-tertiary', modusProp: 'tertiary' },
];

// ============================================================
// TAG STANDARDS SERVICE
// ============================================================

@Injectable({
  providedIn: 'root'
})
export class TagStandardsService {

  /**
   * Map TagCategory to TagType
   * This determines which visual implementation to use
   */
  getTagTypeFromCategory(category: TagCategory): TagType {
    switch (category) {
      case TagCategory.Status:
        return TagType.Status;

      case TagCategory.Priority:
        return TagType.Priority;

      case TagCategory.Department:
        return TagType.Department;

      // User-defined categories (skills, locations, phases, etc.)
      case TagCategory.Skill:
      case TagCategory.Location:
      case TagCategory.Phase:
      case TagCategory.Customer:
      case TagCategory.Certification:
      case TagCategory.WorkArea:
      case TagCategory.DeliverySchedule:
      case TagCategory.ProjectType:
      case TagCategory.MaterialType:
      case TagCategory.Custom:
        return TagType.UserDefined;

      // Equipment/Material/Quality are informational counts
      case TagCategory.Equipment:
      case TagCategory.Material:
      case TagCategory.Quality:
        return TagType.Count;

      // Type is scope/metadata
      case TagCategory.Type:
        return TagType.Scope;

      default:
        return TagType.UserDefined;
    }
  }

  /**
   * Get Modus color property from hex value
   */
  getModusColorFromHex(hex: string): SemanticColor | undefined {
    return MODUS_SEMANTIC_COLORS.find(c => c.value.toLowerCase() === hex.toLowerCase());
  }
}
