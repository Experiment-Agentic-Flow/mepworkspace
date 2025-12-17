import { inject, Injectable, Signal } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { FeatureFlags } from '../../../.././../../takeoff-flags';
import { featureScopeName } from '../../../transloco.scope';

/**
 * Helper service for Takeoff Audit Trail Grid toolbar functionality
 *
 * Provides helper methods for button states and tooltip text
 * to reduce complexity in the main component and increase reusability
 */
@Injectable()
export class TakeoffAuditTrailGridToolbarHelperService {
  private featureFlagsApi = inject(FeatureFlagsApi);

  constructor(private translocoService: TranslocoService) {}

  isReplaceAssemblyEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_ReplaceAssembly);

  /**
   * Determines if the replace button should be disabled based on selection and the TruEst_ReplaceAssembly feature flag.
   *
   * The button is disabled if:
   * - No row or multiple rows are selected
   * - The selected row is a typical or a designation
   * - The selected row is an assembly and the feature flag TruEst_ReplaceAssembly is disabled
   *
   * The button is enabled only for a single selected item or assembly when TruEst_ReplaceAssembly is enabled.
   *
   * @param rows - Currently selected rows
   * @returns true if replace button should be disabled, false otherwise
   */
  isReplaceButtonDisabled(rows: EstimateLineItem[]): boolean {
    // No selection or multiple selection disables
    if (rows.length !== 1) {
      return true;
    }

    const selectedItem = rows[0];

    // Typical or designation disables
    if (selectedItem.catalog === Catalog.Typical || selectedItem.assemblyCategory === AssemblyCategory.Designation) {
      return true;
    }

    // Assembly
    if (selectedItem.isAssembly) {
      return !this.isReplaceAssemblyEnabled();
    }

    // Regular item is always enabled
    return false;
  }

  /**
   * Returns the appropriate tooltip text for the replace button based on selection and the TruEst_ReplaceAssembly feature flag.
   *
   * Tooltip logic:
   * - If no row or multiple rows are selected:
   *     - With FF TruEst_ReplaceAssembly enabled: returns "To replace an item or assembly, select one row"
   *     - With FF disabled: returns "To replace an item, select one row"
   * - If a typical is selected: returns "Typicals cannot be replaced"
   * - If a designation is selected: returns "Designations cannot be replaced"
   * - If an assembly is selected:
   *     - With FF enabled: returns "Replace assembly"
   *     - With FF disabled: returns "Assemblies cannot be replaced"
   * - If a regular item is selected: returns "Replace item"
   *
   * @param rows - Currently selected rows in the grid
   * @returns Tooltip text appropriate for current selection and feature flag state
   */
  getReplaceButtonTooltip(rows: EstimateLineItem[]): string {
    // No selection or multiple selection
    if (rows.length !== 1) {
      return this.translocoService.translate(
        this.isReplaceAssemblyEnabled()
          ? `${featureScopeName}.disabledReplaceButtonTooltipForReplaceAssemblyFeature`
          : `${featureScopeName}.disabledReplaceButtonTooltip`
      );
    }

    const selectedItem = rows[0];

    // Typical: always disabled
    if (selectedItem.catalog === Catalog.Typical) {
      return this.translocoService.translate(`${featureScopeName}.disabledReplaceTypicalTooltip`);
    }

    // Designation: always disabled
    if (selectedItem.assemblyCategory === AssemblyCategory.Designation) {
      return this.translocoService.translate(`${featureScopeName}.disabledReplaceDesignationTooltip`);
    }

    // Assembly
    if (selectedItem.isAssembly) {
      if (this.isReplaceAssemblyEnabled()) {
        return this.translocoService.translate(`${featureScopeName}.enabledReplaceAssemblyButtonTooltip`);
      } else {
        return this.translocoService.translate(`${featureScopeName}.disabledReplaceAssemblyTooltip`);
      }
    }

    // Regular item
    return this.translocoService.translate(`${featureScopeName}.enabledReplaceItemButtonTooltip`);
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
   * @returns Localized tooltip text appropriate for current selection and feature state
   */
  getEditButtonTooltip(rows: EstimateLineItem[], isTypicalsEnabled: boolean, isDesignationsEnabled: boolean): string {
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

    if (isTypicalsEnabled && isDesignationsEnabled) {
      return this.translocoService.translate(
        `${featureScopeName}.disabledEditAssemblyDesignationOrTypicalButtonTooltip`
      );
    } else if (isTypicalsEnabled) {
      return this.translocoService.translate(`${featureScopeName}.disabledEditAssemblyOrTypicalButtonTooltip`);
    } else if (isDesignationsEnabled) {
      return this.translocoService.translate(`${featureScopeName}.disabledEditAssemblyOrDesignationButtonTooltip`);
    } else {
      return this.translocoService.translate(`${featureScopeName}.disabledEditAssemblyButtonTooltip`);
    }
  }

  allowDuplicate(rows: EstimateLineItem[]): DuplicateStatus {
    if (rows.length === 0) {
      return 'DisableDuplicateButton';
    }

    if (rows.some((row) => row.catalog === Catalog.Typical)) {
      return 'InvalidSelectionForDuplicate';
    }

    return 'ValidSelectionForDuplicate';
  }

  allowChangeWorkBreakdown(rows: EstimateLineItem[]): ChangeWorkBreakdownStatus {
    if (rows.length === 0) {
      return 'DisableChangeWorkBreakdownButton';
    }

    if (rows.some((row) => row.catalog === Catalog.Typical)) {
      return 'InvalidSelectionForChangeWorkBreakdown';
    }

    return 'ValidSelectionForChangeWorkBreakdown';
  }

  /**
   * Determines if the link button should be disabled based on selection state
   *
   * The button is disabled if:
   * - No row or multiple rows are selected
   * - The selected row is already linked (has annotationGroupId)
   * - The selected row is a typical
   *
   * @param rows - Currently selected rows
   * @returns true if link button should be disabled, false otherwise
   */
  isLinkButtonDisabled(rows: EstimateLineItem[]): boolean {
    if (!rows || rows.length === 0) {
      return true;
    }

    return rows.length != 1 || !!rows[0].annotationGroupId || rows[0].catalog === Catalog.Typical;
  }

  /**
   * Determines if the unlink button should be disabled based on selection state
   *
   * The button is disabled if:
   * - No row or multiple rows are selected
   * - The selected row is not linked (no annotationGroupId)
   * - The selected row is an automatic fitting
   * - The selected row is a typical
   *
   * @param rows - Currently selected rows
   * @returns true if unlink button should be disabled, false otherwise
   */
  isUnlinkButtonDisabled(rows: EstimateLineItem[]): boolean {
    if (!rows) {
      return true;
    }

    return (
      rows.length != 1 ||
      !rows[0].annotationGroupId ||
      !!rows[0].isAutomaticFitting ||
      rows[0].catalog === Catalog.Typical
    );
  }

  /**
   * Determines if the link button should be visible based on selection state and graphical takeoff availability
   *
   * The button is hidden if:
   * - Graphical takeoff is not available
   * - All selected rows are linked and none are typicals
   *
   * @param rows - Currently selected rows
   * @param hasGraphicalTakeoff - Whether graphical takeoff is available
   * @returns true if link button should be visible, false otherwise
   */
  isLinkButtonVisible(rows: EstimateLineItem[], hasGraphicalTakeoff: boolean): boolean {
    if (!hasGraphicalTakeoff) {
      return false;
    }

    if (!rows || rows.length === 0) {
      return true;
    }

    const hasTypicals = rows.some((row) => row.catalog === Catalog.Typical);
    const hasUnlinked = rows.some((row) => !row.annotationGroupId && row.catalog !== Catalog.Typical);

    return hasTypicals || hasUnlinked;
  }

  /**
   * Determines if the unlink button should be visible based on selection state and graphical takeoff availability
   *
   * The button is hidden if:
   * - Graphical takeoff is not available
   * - No rows are selected
   * - Any selected row is not linked or is a typical
   *
   * @param rows - Currently selected rows
   * @param hasGraphicalTakeoff - Whether graphical takeoff is available
   * @returns true if unlink button should be visible, false otherwise
   */
  isUnlinkButtonVisible(rows: EstimateLineItem[], hasGraphicalTakeoff: boolean): boolean {
    if (!hasGraphicalTakeoff) {
      return false;
    }

    if (!rows || rows.length === 0) {
      return false;
    }

    return (
      (rows.length === 1 || rows.length > 1) &&
      rows.every((row) => row.annotationGroupId && row.catalog !== Catalog.Typical)
    );
  }
  
  /**
   * Determines if items can be added to a typical.
   * Items cannot be added if:
   * - No items are selected
   * - Any selected item is already a typical (typicals cannot be nested)
   *
   * @param rows - Currently selected rows in the grid
   * @returns true if items can be added to typical, false otherwise
   */
  canAddToTypical(rows: EstimateLineItem[]): boolean {
    if (rows.length === 0) {
      return false;
    }

    // Cannot add typicals to typicals
    if (rows.some((row) => row.catalog === Catalog.Typical)) {
      return false;
    }

    return true;
  }
}

export type ChangeWorkBreakdownStatus =
  | 'DisableChangeWorkBreakdownButton'
  | 'ValidSelectionForChangeWorkBreakdown'
  | 'InvalidSelectionForChangeWorkBreakdown';

export type DuplicateStatus = 'DisableDuplicateButton' | 'ValidSelectionForDuplicate' | 'InvalidSelectionForDuplicate';
