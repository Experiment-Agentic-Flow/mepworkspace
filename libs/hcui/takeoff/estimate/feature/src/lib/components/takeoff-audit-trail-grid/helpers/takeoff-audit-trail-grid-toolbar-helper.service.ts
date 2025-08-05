import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { featureScopeName } from '../../../transloco.scope';

/**
 * Helper service for Takeoff Audit Trail Grid toolbar functionality
 * 
 * Provides helper methods for button states and tooltip text
 * to reduce complexity in the main component and increase reusability
 */
@Injectable()
export class TakeoffAuditTrailGridToolbarHelperService {
  constructor(private translocoService: TranslocoService) {}

  /**
   * Determines if the replace button should be disabled based on selection state
   * 
   * The button is enabled only when:
   * 1. Exactly one row is selected
   * 2. The selected item is not a typical
   * 3. The selected item is not an assembly
   * 
   * @param rows - Currently selected rows
   * @returns true if replace button should be disabled, false otherwise
   */
  isReplaceButtonDisabled(rows: EstimateLineItem[]): boolean {
    return rows.length !== 1 || 
           rows[0]?.catalog === Catalog.Typical || 
           !!rows[0]?.isAssembly;
  }

  /**
   * Determines the appropriate tooltip text for the replace button based on selection state
   * 
   * The function follows these rules:
   * 1. For multiple selections: show "Select one item to replace" tooltip
   * 2. For a single selected item:
   *    - If it's a typical: show "Typicals cannot be replaced" tooltip
   *    - If it's an assembly:
   *      - If it's a designation: show specific "Designations cannot be replaced" tooltip
   *      - Otherwise: show standard "Assemblies cannot be replaced" tooltip
   *    - If it's a regular item: show enabled "Replace selected item" tooltip
   * 
   * @param rows - Currently selected rows in the grid
   * @returns Localized tooltip text appropriate for current selection
   */
  getReplaceButtonTooltip(rows: EstimateLineItem[]): string {    
    // Check for invalid selections first
    if (rows.length !== 1) {
      return this.translocoService.translate(`${featureScopeName}.disabledReplaceButtonTooltip`);
    }
    
    const selectedItem = rows[0];
    
    // Handle different item types
    if (selectedItem.catalog === Catalog.Typical) {
      return this.translocoService.translate(`${featureScopeName}.disabledReplaceTypicalTooltip`);
    }
    
    if (selectedItem.isAssembly) {
      return selectedItem.assemblyCategory === AssemblyCategory.Designation
        ? this.translocoService.translate(`${featureScopeName}.disabeldReplaceDesignationTooltip`)
        : this.translocoService.translate(`${featureScopeName}.disabledReplaceAssemblyTooltip`);
    }
    
    // Default case: regular item that can be replaced
    return this.translocoService.translate(`${featureScopeName}.enabledReplaceButtonTooltip`);
  }

  /**
   * Determines if the edit button should be disabled based on selection state
   * This is a simplified version of the previous implementation that focuses on core requirements:
   * 1. Exactly one row must be selected
   * 2. The selected item must be either a typical or an assembly
   * 
   * Note: Feature flag restrictions (typicals/designations enabled) are 
   * handled in the getEditButtonTooltip function to keep this logic clean.
   * 
   * @param rows - Currently selected rows
   * @returns true if edit button should be disabled, false otherwise
   */
  isEditButtonDisabled(rows: EstimateLineItem[]): boolean {
    return rows.length !== 1 || !(rows[0]?.catalog === Catalog.Typical || rows[0]?.isAssembly);
  }

  /**
   * Determines the appropriate tooltip text for the edit button based on selection state
   * and feature flags (typicals/designations enabled)
   * 
   * The function follows these rules:
   * 1. For a single selected typical item: show "Edit Typical" tooltip
   * 2. For a single selected assembly:
   *    - If it's a designation: show "Edit Designation" tooltip
   *    - Otherwise: show standard "Edit Assembly" tooltip
   * 3. For no selection or multiple selections: show appropriate disabled message
   *    based on which features are enabled (typical/designation)
   * 
   * @param rows - Currently selected rows in the grid
   * @param isTypicalsEnabled - Signal indicating if typicals feature is enabled
   * @param isDesignationsEnabled - Signal indicating if designations feature is enabled
   * @param hasGraphicalTakeoff - Flag indicating if graphical takeoff is available
   * @param isTypicalsGraphicalTakeoffEnabled - Signal indicating if typicals with graphical takeoff is enabled
   * @returns Localized tooltip text appropriate for current selection and feature state
   */
  getEditButtonTooltip(
    rows: EstimateLineItem[], 
    isTypicalsEnabled: boolean, 
    isDesignationsEnabled: boolean,
    hasGraphicalTakeoff: boolean,
    isTypicalsGraphicalTakeoffEnabled: boolean
  ): string {
    // Single selection with enabled item type - show specific edit tooltip
    if (rows.length === 1) {
      const selectedRow = rows[0];

      // Handle typical items
      if (selectedRow.catalog === Catalog.Typical) {
        return this.translocoService.translate(`${featureScopeName}.editTypicalButtonTooltip`);
      }

      // Handle assemblies
      if (selectedRow.isAssembly) {
        // Handle designation items
        if (selectedRow.assemblyCategory === AssemblyCategory.Designation) {
          return this.translocoService.translate(`${featureScopeName}.editDesignationButtonTooltip`);
        } else {
          return this.translocoService.translate(`${featureScopeName}.editAssemblyButtonTooltip`);
        }
      }
    }

    // Check for features availability to determine which item types can be edited
    // This affects the tooltip message for cases where selection requirements aren't met
    const isTypicalsFeatureEnabled =
      (isTypicalsEnabled && !hasGraphicalTakeoff) ||
      (hasGraphicalTakeoff && isTypicalsGraphicalTakeoffEnabled);

    // All other cases - return appropriate disabled message based on feature flags
    // The message adapts to show only the relevant editable item types based on enabled features
    if (isTypicalsEnabled && isDesignationsEnabled) {
      return this.translocoService.translate(
        `${featureScopeName}.disabledEditAssemblyDesignationOrTypicalButtonTooltip`
      );
    } else if (isTypicalsFeatureEnabled) {
      return this.translocoService.translate(`${featureScopeName}.disabledEditAssemblyOrTypicalButtonTooltip`);
    } else if (isDesignationsEnabled) {
      return this.translocoService.translate(`${featureScopeName}.disabledEditAssemblyOrDesignationButtonTooltip`);
    } else {
      return this.translocoService.translate(`${featureScopeName}.disabledEditAssemblyButtonTooltip`);
    }
  }
}
