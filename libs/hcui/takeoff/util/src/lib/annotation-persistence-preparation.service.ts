import { inject, Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';

@Injectable({
  providedIn: 'root',
})
export class AnnotationPersistencePreparationService {
  private annotationQuantityProcessor = inject(AnnotationQuantityProcessor);

  /**
   * @deprecated Used temporarily while the feature flag TruEst_DEV_FaultToleranceUpdate exists.
   * TODO[HON-30833]: Remove when TruEst_DEV_FaultToleranceUpdate is removed. See JIRA HON-30833.
   */
  public prepareAnnotationGroupsByLinkage(allData: AnnotationGroupPersistenceData): {
    unlinkedPersistenceData: AnnotationGroupPersistenceData;
    linkedPersistenceData: {
      annotationIdsToDelete: string[];
      annotationDetails: {
        annotationGroup: AnnotationGroup;
        countedCount: number;
        countedLength: number;
      };
    }[];
  } {
    const unlinkedPersistenceData: AnnotationGroupPersistenceData = {
      groupsToSave: [],
      groupIdsToDelete: allData.groupIdsToDelete,
      takeoffIdsToDelete: [],
      actionType: allData.actionType,
    };

    const linkedPersistenceData: {
      annotationIdsToDelete: string[],
      annotationDetails: {
        annotationGroup: AnnotationGroup;
        countedCount: number;
        countedLength: number;
      };
    }[] = [];

    allData.groupsToSave.forEach((groupToSave) => {
      if (groupToSave.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getGroupQuantities(groupToSave);
        linkedPersistenceData.push({
          annotationIdsToDelete: allData.annotationIdsToDelete,
          annotationDetails: {
            annotationGroup: groupToSave,
            countedCount: qty.countedCount,
            countedLength: qty.countedLength,
          },
        });
      } else {
        unlinkedPersistenceData.groupsToSave.push(groupToSave);
      }
    });

    return { unlinkedPersistenceData, linkedPersistenceData };
  }

  public prepareAnnotationGroupsForPersistence(
    allData: AnnotationGroupPersistenceData,
    estimateId: string
  ): UpdateTakeoffSagaRequest {
    const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
      estimateId,      
      annotationIdsToDelete: allData.annotationIdsToDelete,
      estimateLineItemQuantityUpdates: [],
      annotationGroups: [],
    };
    allData.groupsToSave.forEach((groupToSave) => {
      updateTakeoffInformation.annotationGroups.push(groupToSave);
      if (groupToSave.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getGroupQuantities(groupToSave);
        updateTakeoffInformation.estimateLineItemQuantityUpdates.push({
          estimateLineItemId: groupToSave.estimateLineItemId,
          length: qty.countedLength,
          count: qty.countedCount,
        });
      }
    });

    allData.groupIdsToDelete.forEach((groupId) => {
      const groupForDeletion: AnnotationGroup = {
        id: groupId,
        annotations: [],
        estimateId,
      } as AnnotationGroup;

      updateTakeoffInformation.annotationGroups.push(groupForDeletion);
    });

    return updateTakeoffInformation;
  }
}
