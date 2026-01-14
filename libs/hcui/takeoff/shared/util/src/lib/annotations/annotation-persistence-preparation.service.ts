import { inject, Injectable } from '@angular/core';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';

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
      annotationsToDeleteInfo: [],
      actionType: allData.actionType,
    };

    const linkedPersistenceData: {
      annotationDetails: {
        annotationGroup: AnnotationGroup;
        countedCount: number;
        countedLength: number;
      };
    }[] = [];

    allData.groupsToSave.forEach((groupToSave) => {
      if (groupToSave.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getMeasurementQuantities(groupToSave);
        linkedPersistenceData.push({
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
      annotationIdentifierList: allData.annotationsToDeleteInfo,
      estimateLineItemQuantityUpdates: [],
      annotationGroups: [],
    };
    allData.groupsToSave.forEach((groupToSave) => {
      updateTakeoffInformation.annotationGroups.push({
        annotationGroup: groupToSave,
        crudOperation: CrudOperation.save,
      });
      if (groupToSave.estimateLineItemId) {
        const qty = this.annotationQuantityProcessor.getMeasurementQuantities(groupToSave);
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

      updateTakeoffInformation.annotationGroups.push({
        annotationGroup: groupForDeletion,
        crudOperation: CrudOperation.delete,
      });
    });

    return updateTakeoffInformation;
  }
}
