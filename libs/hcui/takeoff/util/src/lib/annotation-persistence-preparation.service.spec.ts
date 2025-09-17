import { TestBed } from '@angular/core/testing';
import { AnnotationPersistencePreparationService } from './annotation-persistence-preparation.service';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';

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
        groupsToCreate: [
          { id: 'g1', annotations: [], estimateLineItemId: 'li1' } as any,
          { id: 'g2', annotations: [] } as any,
        ],
        groupsToUpdate: [
          { id: 'g3', annotations: [], estimateLineItemId: 'li2' } as any,
          { id: 'g4', annotations: [] } as any,
        ],
        groupIdsToDelete: ['del1'],
        takeoffIdsToDelete: ['t1', 't2'],
        actionType: 'bulk' as any,
      };

      const { linkedPersistenceData, unlinkedPersistenceData } = service.prepareAnnotationGroupsByLinkage(data);

      expect(linkedPersistenceData.length).toBe(2);
      expect(linkedPersistenceData.map(l => l.annotationDetails.annotationGroup.id)).toEqual(['g1', 'g3']);
      expect(unlinkedPersistenceData.groupsToCreate.map(g => g.id)).toEqual(['g2']);
      expect(unlinkedPersistenceData.groupsToUpdate.map(g => g.id)).toEqual(['g4']);
      expect(unlinkedPersistenceData.groupIdsToDelete).toEqual(['del1']);
    });
  });

  describe('prepareAnnotationGroupsForPersistence', () => {
    it('should prepare all annotation groups for persistence by building UpdateTakeoffSagaRequest', () => {
      const estimateId = 'est-123';
      const data: AnnotationGroupPersistenceData = {
        groupsToCreate: [
          { id: 'c1', annotations: [], estimateLineItemId: 'li1', mockCount: 5, mockLength: 15 } as any,
          { id: 'c2', annotations: [] } as any,
        ],
        groupsToUpdate: [
          { id: 'u1', annotations: [], estimateLineItemId: 'li2', mockCount: 2, mockLength: 8 } as any,
          { id: 'u2', annotations: [] } as any,
        ],
        groupIdsToDelete: ['d1', 'd2'],
        takeoffIdsToDelete: [],
        actionType: 'bulk' as any,
      };

      const result: UpdateTakeoffSagaRequest = service.prepareAnnotationGroupsForPersistence(data, estimateId);

      // Should include all created, updated and deletion placeholder groups
      expect(result.annotationGroups.map(g => g.id)).toEqual(['c1', 'c2', 'u1', 'u2', 'd1', 'd2']);

      // Quantity updates only for linked groups (c1, u1)
      expect(result.estimateLineItemQuantityUpdates).toEqual([
        { estimateLineItemId: 'li1', length: 15, count: 5 },
        { estimateLineItemId: 'li2', length: 8, count: 2 },
      ]);

      // Deletion placeholder groups should have estimateId set
      const deletionGroups = result.annotationGroups.filter(g => ['d1', 'd2'].includes(g.id));
      deletionGroups.forEach(g => expect((g as AnnotationGroup).estimateId).toBe(estimateId));
    });
  });
});
