import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffGridsInteractionService } from './quantity-takeoff-grids-interaction.service';
import { AddTakeoffWorkflow } from '../models/add-takeoff-workflow.enum';
import { take } from 'rxjs/operators';

describe('QuantityTakeoffGridsInteractionService', () => {
  let service: QuantityTakeoffGridsInteractionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [QuantityTakeoffGridsInteractionService],
    });
    service = TestBed.inject(QuantityTakeoffGridsInteractionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('activeAddTakeoffWorkflow$', () => {
    it('should have initial value of None', (done) => {
      service.activeAddTakeoffWorkflow$.pipe(take(1)).subscribe((workflow) => {
        expect(workflow).toBe(AddTakeoffWorkflow.None);
        done();
      });
    });

    it('should emit new workflow when setActiveAddTakeoffWorkflow is called', (done) => {
      service.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddItem);

      service.activeAddTakeoffWorkflow$.pipe(take(1)).subscribe((workflow) => {
        expect(workflow).toBe(AddTakeoffWorkflow.AddItem);
        done();
      });
    });

    it('should emit multiple workflow changes in sequence', () => {
      const workflows: AddTakeoffWorkflow[] = [];

      const subscription = service.activeAddTakeoffWorkflow$.subscribe((workflow) => {
        workflows.push(workflow);
      });

      service.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddItem);
      service.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddElement);
      service.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.None);

      expect(workflows).toEqual([
        AddTakeoffWorkflow.None, // Initial value
        AddTakeoffWorkflow.AddItem,
        AddTakeoffWorkflow.AddElement,
        AddTakeoffWorkflow.None,
      ]);
      subscription.unsubscribe();
    });
  });

  describe('addElementToGrid$', () => {
    it('should emit parentId when addElementToGrid is called', (done) => {
      const parentId = 'test-parent-id-123';

      service.addElementToGrid$.pipe(take(1)).subscribe((emittedId) => {
        expect(emittedId).toBe(parentId);
        done();
      });

      service.addElementToGrid(parentId);
    });

    it('should set active workflow to AddElement when addElementToGrid is called', (done) => {
      const parentId = 'test-parent-id-789';

      service.addElementToGrid(parentId);

      service.activeAddTakeoffWorkflow$.pipe(take(1)).subscribe((workflow) => {
        expect(workflow).toBe(AddTakeoffWorkflow.AddElement);
        done();
      });
    });

    it('should emit different parentIds in sequence', () => {
      const parentIds: string[] = [];

      const subscription = service.addElementToGrid$.subscribe((id) => {
        parentIds.push(id);
      });

      service.addElementToGrid('parent-1');
      service.addElementToGrid('parent-2');
      service.addElementToGrid('parent-3');

      expect(parentIds).toEqual(['parent-1', 'parent-2', 'parent-3']);
      subscription.unsubscribe();
    });
  });

  describe('commitAddedElement$', () => {
    it('should emit parentId when commitAddedElement is called after addElementToGrid', (done) => {
      const parentId = 'commit-test-id-123';

      service.addElementToGrid(parentId);

      service.commitAddedElement$.pipe(take(1)).subscribe((emittedId) => {
        expect(emittedId).toBe(parentId);
        done();
      });

      service.commitAddedElement();
    });

    it('should not emit when commitAddedElement is called without prior addElementToGrid', () => {
      let emitted = false;

      const subscription = service.commitAddedElement$.subscribe(() => {
        emitted = true;
      });

      service.commitAddedElement();

      expect(emitted).toBe(false);
      subscription.unsubscribe();
    });

    it('should clear currentParentId after commit', () => {
      const parentId = 'clear-test-id-456';
      let emissionCount = 0;

      const subscription = service.commitAddedElement$.subscribe(() => {
        emissionCount++;
      });

      service.addElementToGrid(parentId);
      service.commitAddedElement();

      // Try to commit again without adding
      service.commitAddedElement();

      // Should only emit once
      expect(emissionCount).toBe(1);
      subscription.unsubscribe();
    });
  });
});
