import { Injectable } from '@angular/core';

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
  UserDefined = 'User Defined',
  Status = 'Status',
  Priority = 'Priority',
  Count = 'Count & Metric',
  Department = 'Department',
  Action = 'Action',
  Scope = 'Scope & Metadata',
  User = 'User Avatar',
}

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

@Injectable({
  providedIn: 'root',
})
export class TagStandardsService {
  getTagTypeFromCategory(category: TagCategory): TagType {
    switch (category) {
      case TagCategory.Status:
        return TagType.Status;
      case TagCategory.Priority:
        return TagType.Priority;
      case TagCategory.Department:
        return TagType.Department;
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
      case TagCategory.Equipment:
      case TagCategory.Material:
      case TagCategory.Quality:
        return TagType.Count;
      case TagCategory.Type:
        return TagType.Scope;
      default:
        return TagType.UserDefined;
    }
  }

  getModusColorFromHex(hex: string): SemanticColor | undefined {
    return MODUS_SEMANTIC_COLORS.find((color) => color.value.toLowerCase() === hex.toLowerCase());
  }
}