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
      itemIds: string[];
      annotationDetails: {
        annotationGroup: AnnotationGroup;
        countedCount: number;
        countedLength: number;
      };
    }[];
  } {
    const unlinkedPersistenceData: AnnotationGroupPersistenceData = {
      groupsToCreate: [],
      groupsToUpdate: [],
      groupIdsToDelete: allData.groupIdsToDelete,
      takeoffIdsToDelete: [],
      actionType: allData.actionType,
    };

    const linkedPersistenceData: {
      itemIds: string[];
      annotationDetails: {
        annotationGroup: AnnotationGroup;
        countedCount: number;
        countedLength: number;
      };
    }[] = [];

    allData.groupsToCreate.forEach((groupToCreate) => {
      if (groupToCreate.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getGroupQuantities(groupToCreate);
        linkedPersistenceData.push({
          itemIds: allData.takeoffIdsToDelete,
          annotationDetails: {
            annotationGroup: groupToCreate,
            countedCount: qty.countedCount,
            countedLength: qty.countedLength,
          },
        });
      } else {
        unlinkedPersistenceData.groupsToCreate.push(groupToCreate);
      }
    });

    allData.groupsToUpdate.forEach((groupToUpdate) => {
      if (groupToUpdate.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getGroupQuantities(groupToUpdate);
        linkedPersistenceData.push({
          itemIds: allData.takeoffIdsToDelete,
          annotationDetails: {
            annotationGroup: groupToUpdate,
            countedCount: qty.countedCount,
            countedLength: qty.countedLength,
          },
        });
      } else {
        unlinkedPersistenceData.groupsToUpdate.push(groupToUpdate);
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
      estimateLineItemQuantityUpdates: [],
      annotationGroups: [],
    };

    allData.groupsToCreate.forEach((groupToCreate) => {
      updateTakeoffInformation.annotationGroups.push(groupToCreate);
      if (groupToCreate.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getGroupQuantities(groupToCreate);
        updateTakeoffInformation.estimateLineItemQuantityUpdates.push({
          estimateLineItemId: groupToCreate.estimateLineItemId,
          length: qty.countedLength,
          count: qty.countedCount,
        });
      }
    });

    allData.groupsToUpdate.forEach((groupToUpdate) => {
      updateTakeoffInformation.annotationGroups.push(groupToUpdate);
      if (groupToUpdate.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getGroupQuantities(groupToUpdate);
        updateTakeoffInformation.estimateLineItemQuantityUpdates.push({
          estimateLineItemId: groupToUpdate.estimateLineItemId,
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
