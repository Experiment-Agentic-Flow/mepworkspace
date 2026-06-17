import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffGridsCoordinatorService } from './quantity-takeoff-grids-coordinator.service';
import { AddTakeoffWorkflow } from '../models/add-takeoff-workflow.enum';
import { take } from 'rxjs/operators';
import { ItemSelection } from '../models/item-selection.model';

describe('QuantityTakeoffGridsCoordinatorService', () => {
  let service: QuantityTakeoffGridsCoordinatorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [QuantityTakeoffGridsCoordinatorService],
    });
    service = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('activeAddTakeoffWorkflow$', () => {
    it('should have initial value of None', (done) => {
      service.activeAddTakeoffWorkflow$.pipe(take(1)).subscribe((workflow) => {
        expect(workflow).toEqual(AddTakeoffWorkflow.None);
        done();
      });
    });

    it('should emit new workflow when setActiveAddTakeoffWorkflow is called', (done) => {
      service.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddItem);

      service.activeAddTakeoffWorkflow$.pipe(take(1)).subscribe((workflow) => {
        expect(workflow).toEqual(AddTakeoffWorkflow.AddItem);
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
        expect(emittedId).toEqual(parentId);
        done();
      });

      service.addElementToGrid(parentId);
    });

    it('should set active workflow to AddElement when addElementToGrid is called', (done) => {
      const parentId = 'test-parent-id-789';

      service.addElementToGrid(parentId);

      service.activeAddTakeoffWorkflow$.pipe(take(1)).subscribe((workflow) => {
        expect(workflow).toEqual(AddTakeoffWorkflow.AddElement);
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

  describe('itemGridExpanded$', () => {
    it('should emit the Id when itemGridExpanded is called', (done) => {
      const id = 'row-id-123';

      service.itemGridExpanded$.pipe(take(1)).subscribe((emittedId) => {
        expect(emittedId).toEqual(id);
        done();
      });

      service.itemGridExpanded(id);
    });

    it('should not emit before itemGridExpanded() is called', () => {
      let emitted = false;

      const subscription = service.itemGridExpanded$.subscribe(() => {
        emitted = true;
      });

      expect(emitted).toBe(false);
      subscription.unsubscribe();
    });

    it('should emit different ids in sequence', () => {
      const ids: string[] = [];

      const subscription = service.itemGridExpanded$.subscribe((id) => {
        ids.push(id);
      });

      service.itemGridExpanded('row-1');
      service.itemGridExpanded('row-2');
      service.itemGridExpanded('row-3');

      expect(ids).toEqual(['row-1', 'row-2', 'row-3']);
      subscription.unsubscribe();
    });
  });

  describe('preventGridsEditingCellIfAnnotated', () => {
    it('should cancel editing if cell has annotation', () => {
      const event = {
        data: {
          testColumn: {
            hasAnnotation: true,
          },
        },
        column: {
          name: 'testColumn',
        },
        cancel: false,
      } as any;

      service.preventGridsEditingCellIfAnnotated(event);

      expect(event.cancel).toBeTruthy();
    });

    it('should cancel editing if cell has pending annotation', () => {
      const event = {
        data: {
          testColumn: {
            pendingAnnotation: true,
          },
        },
        column: {
          name: 'testColumn',
        },
        cancel: false,
      } as any;

      service.preventGridsEditingCellIfAnnotated(event);

      expect(event.cancel).toBeTruthy();
    });

    it('should not cancel editing if cell has no annotation', () => {
      const event = {
        data: {
          testColumn: {
            hasAnnotation: false,
          },
        },
        column: {
          name: 'testColumn',
        },
        cancel: false,
      } as any;

      service.preventGridsEditingCellIfAnnotated(event);

      expect(event.cancel).toBeFalsy();
    });

    it('should not cancel editing if cell data is undefined', () => {
      const event = {
        data: undefined,
        column: {
          name: 'testColumn',
        },
        cancel: false,
      } as any;

      service.preventGridsEditingCellIfAnnotated(event);

      expect(event.cancel).toBeFalsy();
    });

    it('should not cancel editing if column data is undefined', () => {
      const event = {
        data: {
          testColumn: undefined,
        },
        column: {
          name: 'testColumn',
        },
        cancel: false,
      } as any;

      service.preventGridsEditingCellIfAnnotated(event);

      expect(event.cancel).toBeFalsy();
    });

    it('should not cancel editing if cell has annotation and pendingAnnotation both false', () => {
      const event = {
        data: {
          testColumn: {
            hasAnnotation: false,
            pendingAnnotation: false,
          },
        },
        column: {
          name: 'testColumn',
        },
        cancel: false,
      } as any;

      service.preventGridsEditingCellIfAnnotated(event);

      expect(event.cancel).toBeFalsy();
    });
  });

  describe('makeCellsReadOnlyIfAnnotated', () => {
    it('should add read-only-cell class if cell has annotation', () => {
      const mockClassList = {
        add: jest.fn(),
      };
      const event = {
        data: {
          testColumn: {
            hasAnnotation: true,
          },
        },
        column: {
          name: 'testColumn',
        },
        cellElement: {
          classList: mockClassList,
        },
      } as any;

      service.makeCellsReadOnlyIfAnnotated(event);

      expect(mockClassList.add).toHaveBeenCalledWith('read-only-cell');
    });

    it('should add read-only-cell class if cell has pending annotation', () => {
      const mockClassList = {
        add: jest.fn(),
      };
      const event = {
        data: {
          testColumn: {
            pendingAnnotation: true,
          },
        },
        column: {
          name: 'testColumn',
        },
        cellElement: {
          classList: mockClassList,
        },
      } as any;

      service.makeCellsReadOnlyIfAnnotated(event);

      expect(mockClassList.add).toHaveBeenCalledWith('read-only-cell');
    });

    it('should not add read-only-cell class if cell has no annotation', () => {
      const mockClassList = {
        add: jest.fn(),
      };
      const event = {
        data: {
          testColumn: {
            hasAnnotation: false,
          },
        },
        column: {
          name: 'testColumn',
        },
        cellElement: {
          classList: mockClassList,
        },
      } as any;

      service.makeCellsReadOnlyIfAnnotated(event);

      expect(mockClassList.add).not.toHaveBeenCalled();
    });

    it('should not add read-only-cell class if cell data is undefined', () => {
      const mockClassList = {
        add: jest.fn(),
      };
      const event = {
        data: undefined,
        column: {
          name: 'testColumn',
        },
        cellElement: {
          classList: mockClassList,
        },
      } as any;

      service.makeCellsReadOnlyIfAnnotated(event);

      expect(mockClassList.add).not.toHaveBeenCalled();
    });

    it('should not add read-only-cell class if column data is undefined', () => {
      const mockClassList = {
        add: jest.fn(),
      };
      const event = {
        data: {
          testColumn: undefined,
        },
        column: {
          name: 'testColumn',
        },
        cellElement: {
          classList: mockClassList,
        },
      } as any;

      service.makeCellsReadOnlyIfAnnotated(event);

      expect(mockClassList.add).not.toHaveBeenCalled();
    });

    it('should not add read-only-cell class if both annotation flags are false', () => {
      const mockClassList = {
        add: jest.fn(),
      };
      const event = {
        data: {
          testColumn: {
            hasAnnotation: false,
            pendingAnnotation: false,
          },
        },
        column: {
          name: 'testColumn',
        },
        cellElement: {
          classList: mockClassList,
        },
      } as any;

      service.makeCellsReadOnlyIfAnnotated(event);

      expect(mockClassList.add).not.toHaveBeenCalled();
    });
  });

  describe('itemsSelected$', () => {
    it('should emit the items passed to itemsSelected()', (done) => {
      const items: ItemSelection[] = [
        { itemId: 'item-1', isSelected: true },
        { itemId: 'item-2', isSelected: false },
      ];

      service.itemsSelected$.pipe(take(1)).subscribe((emitted) => {
        expect(emitted).toEqual(items);
        done();
      });

      service.itemsSelected(items);
    });

    it('should not emit before itemsSelected() is called', () => {
      let emitted = false;

      const subscription = service.itemsSelected$.subscribe(() => {
        emitted = true;
      });

      expect(emitted).toBe(false);
      subscription.unsubscribe();
    });

    it('should emit an empty array when called with no items', (done) => {
      service.itemsSelected$.pipe(take(1)).subscribe((emitted) => {
        expect(emitted).toEqual([]);
        done();
      });

      service.itemsSelected([]);
    });

    it('should emit multiple times in sequence', () => {
      const results: Array<ItemSelection[]> = [];
      const batch1: ItemSelection[] = [{ itemId: 'item-1', isSelected: true }];
      const batch2: ItemSelection[] = [
        { itemId: 'item-2', isSelected: false },
        { itemId: 'item-3', isSelected: true },
      ];

      const subscription = service.itemsSelected$.subscribe((items) => {
        results.push(items);
      });

      service.itemsSelected(batch1);
      service.itemsSelected(batch2);

      expect(results).toEqual([batch1, batch2]);
      subscription.unsubscribe();
    });
  });
});
