import { Injectable } from '@angular/core';
import { WbsFieldUpdate, WbsNode, WbsNodeExtended, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { lowerFirst } from 'lodash';

/**
 * Service responsible for generating WBS field updates by comparing current and original WBS values.
 * This service can be used across different takeoff features
 */
@Injectable({
  providedIn: 'root',
})
export class WbsUpdateGeneratorService {
  /**
   * Generates WBS field updates by comparing current tags with original values.
   *
   * @param currentTags - Currently selected WBS tags
   * @param originalTagValues - Original WBS tag values )
   * @returns Map of WBS field numbers to their update operations
   */
  generateWbsFieldUpdates(
    currentTags: WbsNodeExtended[],
    originalTagValues: Map<number, string | null | undefined>
  ): Record<number, WbsFieldUpdate> {
    const wbsUpdates = new Map<number, WbsFieldUpdate>();

    currentTags.forEach((currentTag) => {
      const wbsTreeNumber = parseInt(currentTag.treeName.replace(/\D/g, ''), 10);
      const originalTagValue = originalTagValues.get(wbsTreeNumber);
      const currentTagValue = currentTag.nodeName;

      // Tag removed (null ID indicates cleared selection)
      if (currentTag.id === null) {
        wbsUpdates.set(wbsTreeNumber, { action: WbsUpdateAction.Clear });
        return;
      }

      // Tag value changed
      if (currentTagValue && originalTagValue !== currentTagValue) {
        wbsUpdates.set(wbsTreeNumber, {
          action: WbsUpdateAction.Set,
          value: currentTagValue,
          metadata: {
            nodeId: currentTag.id,
            forestId: currentTag.forestId,
            treeId: currentTag.treeId,
            categoryName: currentTag.treeName, // TODO: Add translation support
          },
        });
      }
    });

    return Object.fromEntries(wbsUpdates);
  }

  /**
   * Extracts WBS field values (WorkBreakDown1-6) from an object.
   *
   * @param source - Object containing WorkBreakdown1-6 properties
   * @returns Map of WBS field numbers (1-6) to their values
   */
  extractWbsValues(sourceWithWbs): Map<number, string | null | undefined> {
    const wbsValues = new Map<number, string | null | undefined>();
    for (var i = 1; i <= 6; i++) {
      const fieldName = `workBreakdown${i}`;
      wbsValues.set(i, sourceWithWbs[fieldName]);
    }

    return wbsValues;
  }
}
