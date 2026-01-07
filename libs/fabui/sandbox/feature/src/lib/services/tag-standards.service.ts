import { Injectable } from '@angular/core';

/**
 * Tag Standards Service
 * 
 * Single source of truth for tag/badge implementation standards across FAB UI.
 * This service enforces consistent tag styling based on semantic meaning (category).
 * 
 * @see Tag Storybook (Settings > Tag Storybook) for visual examples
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

export enum Implementation {
  ModusWC = 'Modus WC',
  CustomCSS = 'Custom CSS',
}

export type TagScope = 'global' | 'workshop' | 'project';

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
   * Get semantic colors for dropdown/selection
   */
  getSemanticColors(): SemanticColor[] {
    return MODUS_SEMANTIC_COLORS;
  }
  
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
   * Get preferred implementation for a tag type
   */
  getPreferredImplementation(tagType: TagType): Implementation {
    switch (tagType) {
      case TagType.UserDefined:
      case TagType.Status:
      case TagType.Priority:
      case TagType.Count:
        return Implementation.ModusWC;
        
      case TagType.Department:
      case TagType.Action:
      case TagType.Scope:
      case TagType.User:
        return Implementation.CustomCSS;
        
      default:
        return Implementation.ModusWC;
    }
  }
  
  /**
   * Check if tag type uses semantic colors (limited palette)
   * vs custom colors (unlimited)
   */
  usesSemanticColors(tagType: TagType): boolean {
    return tagType === TagType.Status || 
           tagType === TagType.Priority || 
           tagType === TagType.Count ||
           tagType === TagType.UserDefined;
  }
  
  /**
   * Check if color is a valid Modus semantic color
   */
  isSemanticColor(color: string): boolean {
    return MODUS_SEMANTIC_COLORS.some(c => c.value.toLowerCase() === color.toLowerCase());
  }
  
  /**
   * Get Modus color property from hex value
   */
  getModusColorFromHex(hex: string): SemanticColor | undefined {
    return MODUS_SEMANTIC_COLORS.find(c => c.value.toLowerCase() === hex.toLowerCase());
  }
  
  /**
   * Get implementation guidance text for UI
   */
  getImplementationGuidance(tagType: TagType): string {
    switch (tagType) {
      case TagType.UserDefined:
        return '✨ Modus WC Preferred - Simple pills for categorization (skills, locations, phases)';
      case TagType.Status:
        return '✨ Modus WC Preferred - Project/work package status with semantic colors';
      case TagType.Priority:
        return '✨ Modus WC Preferred - Priority levels with semantic colors';
      case TagType.Count:
        return '✨ Modus WC Preferred - Usage counts, metrics, notification badges';
      case TagType.Department:
        return '✨ Custom CSS Preferred - Workshop departments with custom colors and icons';
      case TagType.Action:
        return '✨ Custom CSS Preferred - Filter chips and action chips (removable)';
      case TagType.Scope:
        return '✨ Custom CSS Preferred - Scope indicators and system flags';
      case TagType.User:
        return '✨ Custom CSS Preferred - User avatars with initials';
      default:
        return '';
    }
  }
  
  /**
   * Get CSS class for tag preview
   */
  getPreviewClass(tagType: TagType): string {
    switch (tagType) {
      case TagType.UserDefined:
        return 'tag-pill-preview';
      case TagType.Status:
      case TagType.Priority:
        return 'status-badge-preview';
      case TagType.Count:
        return 'count-badge-preview';
      case TagType.Department:
        return 'department-tag';
      case TagType.Action:
        return 'filter-chip';
      case TagType.Scope:
        return 'scope-badge';
      case TagType.User:
        return 'user-avatar-tag';
      default:
        return 'tag-pill-preview';
    }
  }
  
  /**
   * Validate tag configuration
   */
  validateTag(tag: {
    category: TagCategory;
    tagType?: TagType;
    color: string;
  }): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Determine expected tag type
    const expectedTagType = tag.tagType || this.getTagTypeFromCategory(tag.category);
    
    // Validate color based on tag type
    if (this.usesSemanticColors(expectedTagType)) {
      if (!this.isSemanticColor(tag.color)) {
        errors.push(`Tag type "${expectedTagType}" requires a Modus semantic color. Use one of: ${MODUS_SEMANTIC_COLORS.map(c => c.label).join(', ')}`);
      }
    }
    
    // Department tags should allow custom colors
    if (tag.category === TagCategory.Department && this.isSemanticColor(tag.color)) {
      // This is allowed, but could warn
      // errors.push('Department tags typically use custom colors for unique identification');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
  
  /**
   * Get usage guidelines for developers
   */
  getUsageGuidelines(): string[] {
    return [
      'DO: Use the category dropdown in tag creation - styling is automatic',
      'DO: Select semantic colors for Status/Priority/User Defined tags',
      'DO: Use Department category for workshop departments only',
      'DO: Follow the preferred implementation indicated by ✨',
      'DO: Keep tag names concise (1-3 words)',
      '',
      "DON'T: Manually override tag styles",
      "DON'T: Use custom colors for non-Department tags",
      "DON'T: Create duplicate tags with different colors",
      "DON'T: Mix custom CSS and Modus WC for same category",
      "DON'T: Use Department tags for non-workshop entities",
    ];
  }

  // ============================================================
  // BADGE CONFIGURATION (Auto-styling)
  // ============================================================

  /**
   * Badge types for automatic styling
   */
  static readonly BadgeType = {
    TAG_STATUS: 'tag-status',           // Status/Priority tags
    TAG_USER_DEFINED: 'tag-user-defined', // User defined tags (skills, phases, etc.)
    TAG_COUNT: 'tag-count',             // Equipment/Material/Quality counts
    USAGE_COUNT: 'usage-count',         // "X uses" badges
    CATEGORY_LABEL: 'category-label',   // Category name badges
    SCOPE: 'scope',                     // Global/Workshop/Project scope badges
  } as const;

  /**
   * Get badge configuration for a specific badge type
   * Returns the correct size, variant, and color settings
   */
  getBadgeConfig(badgeType: string, options?: { color?: string; category?: TagCategory }): {
    size: 'sm' | 'md' | 'lg';
    variant?: 'counter' | 'filled' | 'outlined';
    color: 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary';
  } {
    switch (badgeType) {
      case 'tag-status':
      case 'tag-priority':
        // Status/Priority: Regular badge, semantic color, no variant
        return {
          size: 'md',
          color: options?.color ? this.getModusColorFromHex(options.color)?.modusProp || 'tertiary' : 'tertiary'
        };

      case 'tag-user-defined':
        // User Defined: Pill with counter variant, always tertiary
        return {
          size: 'md',
          variant: 'counter',
          color: 'tertiary'
        };

      case 'tag-count':
        // Count badges: counter variant with semantic color
        return {
          size: 'md',
          variant: 'counter',
          color: options?.color ? this.getModusColorFromHex(options.color)?.modusProp || 'tertiary' : 'tertiary'
        };

      case 'usage-count':
        // Usage counts (e.g., "45 uses"): filled variant, tertiary
        return {
          size: 'md',
          variant: 'filled',
          color: 'tertiary'
        };

      case 'category-label':
        // Category labels: regular badge with category-based color
        return {
          size: 'md',
          color: this.getCategoryColor(options?.category)
        };

      case 'scope':
        // Scope badges: outlined variant
        return {
          size: 'md',
          variant: 'outlined',
          color: 'primary'
        };

      default:
        return {
          size: 'md',
          color: 'tertiary'
        };
    }
  }

  /**
   * Get the Modus color for a category
   */
  getCategoryColor(category?: TagCategory): 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary' {
    if (!category) return 'tertiary';
    
    switch (category) {
      case TagCategory.Priority:
        return 'danger';
      case TagCategory.Status:
        return 'success';
      case TagCategory.Phase:
        return 'primary';
      case TagCategory.Location:
        return 'secondary';
      case TagCategory.Department:
        return 'warning';
      default:
        return 'tertiary';
    }
  }

  /**
   * Get tag badge configuration based on category
   * This is the main method for automatic tag styling
   */
  getTagBadgeConfig(category: TagCategory, color?: string): {
    size: 'sm' | 'md' | 'lg';
    variant?: 'counter' | 'filled' | 'outlined';
    color: 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary';
    useCustomCSS: boolean;
    cssClass?: string;
  } {
    const tagType = this.getTagTypeFromCategory(category);
    
    switch (tagType) {
      case TagType.Status:
      case TagType.Priority:
        // Status/Priority: Regular Modus badge with semantic color
        return {
          size: 'md',
          color: color ? this.getModusColorFromHex(color)?.modusProp || 'tertiary' : 'tertiary',
          useCustomCSS: false
        };

      case TagType.Department:
        // Department: Custom CSS with custom color
        return {
          size: 'md',
          color: 'tertiary',
          useCustomCSS: true,
          cssClass: 'department-tag'
        };

      case TagType.Scope:
        // Scope: Outlined badge
        return {
          size: 'md',
          variant: 'outlined',
          color: 'primary',
          useCustomCSS: true,
          cssClass: 'scope-badge'
        };

      case TagType.Count:
        // Count: Badge with counter variant
        return {
          size: 'md',
          variant: 'counter',
          color: color ? this.getModusColorFromHex(color)?.modusProp || 'tertiary' : 'tertiary',
          useCustomCSS: false
        };

      case TagType.UserDefined:
      default:
        // User Defined: Pill with counter variant, always tertiary
        return {
          size: 'md',
          variant: 'counter',
          color: 'tertiary',
          useCustomCSS: false
        };
    }
  }
}

