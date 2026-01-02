import { Injectable } from '@angular/core';
import { WbsFieldUpdate, WbsNode, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { lowerFirst } from 'lodash';

/**
 * Service responsible for generating WBS field updates by comparing current and original WBS values.
 * This service can be used across different takeoff features (assemblies, line items, etc.).
 */
@Injectable({
  providedIn: 'root',
})
export class WbsUpdateGeneratorService {
  /**
   * Generates WBS field updates by comparing selected tags with original values.
   *
   * @param currentTags - Currently selected WBS tags
   * @param originalTagValues - Original WBS tag values )
   * @returns Map of WBS field numbers to their update operations
   */
  generateWbsFieldUpdates(
    currentTags: WbsNode[],
    originalTagValues: Record<string, string | null | undefined>
  ): Record<number, WbsFieldUpdate> {
    const wbsUpdates = new Map<number, WbsFieldUpdate>();

    currentTags.forEach((selectedTag) => {
      const fieldName = lowerFirst(selectedTag.nodeName);
      const originalValue = originalTagValues[fieldName];
      const newValue = selectedTag.nodeName;
      const wbsFieldNumber = parseInt(fieldName.replace(/\D/g, ''), 10);

      // Tag removed (null ID indicates cleared selection)
      if (selectedTag.id === null) {
        wbsUpdates.set(wbsFieldNumber, { action: WbsUpdateAction.Clear });
        return;
      }

      // Tag value changed
      if (newValue && originalValue !== newValue) {
        wbsUpdates.set(wbsFieldNumber, {
          action: WbsUpdateAction.Set,
          value: newValue,
          metadata: {
            nodeId: selectedTag.id,
            forestId: selectedTag.forestId,
            treeId: selectedTag.treeId,
            categoryName: fieldName, // TODO: Add translation support
          },
        });
      }
    });

    return Object.fromEntries(wbsUpdates);
  }

  /**
   * Extracts WBS field values (workBreakDown1-6) from an object.
   *
   * @param source - Object containing workBreakDown1-6 properties
   * @returns Record mapping wbs1-6 keys to their values
   */
  extractWbsValues(source): Record<string, string | null | undefined> {
    return {
      wbs1: source.workBreakDown1,
      wbs2: source.workBreakDown2,
      wbs3: source.workBreakDown3,
      wbs4: source.workBreakDown4,
      wbs5: source.workBreakDown5,
      wbs6: source.workBreakDown6,
    };
  }
}
