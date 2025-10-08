import { TestBed } from '@angular/core/testing';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationToDeleteInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationPersistencePreparationService } from './annotation-persistence-preparation.service';

class MockAnnotationQuantityProcessor {
  getGroupQuantities(group: any) {
    return {
      countedCount: group.mockCount ?? 1,
      countedLength: group.mockLength ?? 10,
    };
  }
}

describe('AnnotationPersistencePreparationService', () => {
  let service: AnnotationPersistencePreparationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AnnotationPersistencePreparationService,
        { provide: AnnotationQuantityProcessor, useClass: MockAnnotationQuantityProcessor },
      ],
    });

    service = TestBed.inject(AnnotationPersistencePreparationService);
  });

  describe('prepareAnnotationGroupsByLinkage (deprecated)', () => {
    it('should prepare annotation groups by building linked and unlinked persistence data correctly', () => {
      const data: AnnotationGroupPersistenceData = {
        groupsToSave: [
          { id: 'g1', annotations: [], estimateLineItemId: 'li1' } as any,
          { id: 'g2', annotations: [] } as any,
          { id: 'g3', annotations: [], estimateLineItemId: 'li2' } as any,
          { id: 'g4', annotations: [] } as any,
        ],
        groupIdsToDelete: ['del1'],
        annotationsToDeleteInfo: [
          { measurementId: 'm-1', annotationId: 'a-1' },
          { measurementId: 'm-2', annotationId: 'a-2' },
        ],
        actionType: 'bulk' as any,
      };

      const { linkedPersistenceData, unlinkedPersistenceData } = service.prepareAnnotationGroupsByLinkage(data);

      expect(linkedPersistenceData.length).toBe(2);
      expect(linkedPersistenceData.map((l) => l.annotationDetails.annotationGroup.id)).toEqual(['g1', 'g3']);
      expect(unlinkedPersistenceData.groupsToSave.map((g) => g.id)).toEqual(['g2', 'g4']);
      expect(unlinkedPersistenceData.groupIdsToDelete).toEqual(['del1']);
    });
  });

  describe('prepareAnnotationGroupsForPersistence', () => {
    it('should prepare all annotation groups for persistence by building UpdateTakeoffSagaRequest', () => {
      const estimateId = 'est-123';
      const data: AnnotationGroupPersistenceData = {
        groupsToSave: [
          { id: 'c1', annotations: [], estimateLineItemId: 'li1', mockCount: 5, mockLength: 15 } as any,
          { id: 'c2', annotations: [] } as any,
          { id: 'u1', annotations: [], estimateLineItemId: 'li2', mockCount: 2, mockLength: 8 } as any,
          { id: 'u2', annotations: [] } as any,
        ],
        groupIdsToDelete: ['d1', 'd2'],
        annotationsToDeleteInfo: [{ measurementId: 'measurement1', annotationId: 'annot1' } as AnnotationToDeleteInfo],
        actionType: 'bulk' as any,
      };

      const result: UpdateTakeoffSagaRequest = service.prepareAnnotationGroupsForPersistence(data, estimateId);

      // Should include all saved and deletion placeholder groups with correct structure
      expect(result.annotationGroups.map((g) => g.annotationGroup.id)).toEqual(['c1', 'c2', 'u1', 'u2', 'd1', 'd2']);
      // Should have correct crudOperation for save and delete
      expect(result.annotationGroups.slice(0, 4).every((g) => g.crudOperation === 'save')).toBeTrue();
      expect(result.annotationGroups.slice(4).every((g) => g.crudOperation === 'delete')).toBeTrue();

      // Quantity updates only for linked groups (c1, u1)
      expect(result.estimateLineItemQuantityUpdates).toEqual([
        { estimateLineItemId: 'li1', length: 15, count: 5 },
        { estimateLineItemId: 'li2', length: 8, count: 2 },
      ]);

      expect(result.annotationIdentifierList).toEqual(data.annotationsToDeleteInfo);

      // Deletion placeholder groups should have estimateId set
      const deletionGroups = result.annotationGroups.filter((g) => ['d1', 'd2'].includes(g.annotationGroup.id));
      deletionGroups.forEach((g) => expect(g.annotationGroup.estimateId).toBe(estimateId));
    });
  });
});
