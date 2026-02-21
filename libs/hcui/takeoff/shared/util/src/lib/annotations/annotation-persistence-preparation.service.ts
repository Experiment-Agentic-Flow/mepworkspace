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
      if ('estimateLineItemId' in groupToSave && groupToSave.estimateLineItemId) {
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
