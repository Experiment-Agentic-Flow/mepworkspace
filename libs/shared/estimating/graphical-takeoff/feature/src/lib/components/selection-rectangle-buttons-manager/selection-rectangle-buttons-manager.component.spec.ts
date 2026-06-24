import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { SelectionRectangleService, StyleConstants } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { SelectionRectangleButtonsManagerComponent } from './selection-rectangle-buttons-manager.component';
import { NO_ERRORS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { MiscFabricGroupType, SelectionRectangleStatus } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { EMPTY, Subject } from 'rxjs';
import { Actions } from '@ngrx/effects';
import { SharedGraphicalTakeoffActions } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

describe('SelectionRectangleButtonsManagerComponent', () => {
  let component: SelectionRectangleButtonsManagerComponent;
  let fixture: ComponentFixture<SelectionRectangleButtonsManagerComponent>;
  let selectionRectangleService: SelectionRectangleService;
  let actions$: Subject<any>;
  let mockCurrentSelectionRectangleSignal = signal<any>(null);
  let mockSelectionRectanglesSignal = signal<any[]>([]);

  beforeEach(async () => {
    actions$ = new Subject();
    
    selectionRectangleService = MockService(SelectionRectangleService, {
      selectionRectangles: mockSelectionRectanglesSignal,
      updateSelectionRectangleStyle: jest.fn(),
      cancelSelectionRectangle: jest.fn(),
      cancelAllSelectionRectangles$: EMPTY,
      getSelectionAsImageUrl: jest.fn().mockResolvedValue('mockImageUrl'),
      currentSelectionRectangle: mockCurrentSelectionRectangleSignal,
      getSelectionRectanglesForDrawing: jest.fn().mockReturnValue([]),
      updateSelectionRectangleStatus: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [SelectionRectangleButtonsManagerComponent],
      providers: [
        { provide: SelectionRectangleService, useValue: selectionRectangleService },
        { provide: Actions, useValue: actions$ },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA], // Added to handle unknown properties like 'translocoRead'
    }).compileComponents();
  });


  function initComponent() {
    fixture = TestBed.createComponent(SelectionRectangleButtonsManagerComponent);
    component = fixture.componentInstance;    
    fixture.detectChanges();
  }

  describe('Initialization', () => {

    it('should create', () => {
      initComponent();

      expect(component).toBeTruthy();
    });

    describe('selected drawing changes', () => {
      it (`should call resetManager and should set the current drawing and add the existing buttons to the drawing`, () => {
        const selectionRectangle = {
            id: 'rect1',
            text: 'Test Title 1',
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.Success,
          } as any;

        selectionRectangleService.getSelectionRectanglesForDrawing = jest.fn().mockReturnValue([selectionRectangle]);

        initComponent();
        component.resetManager = jest.fn();
        component
        component.currentDrawingId = 'old-drawing-id';
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();

        expect(component.buttonsItems()).toEqual([
          {
            id: 'rect1',
            selectionRectangle: selectionRectangle,
            aiScheduleSuccess: true,
            noResultsFoundCounter: 0,
            drawingPngPath: 'path/to/png',
            aiScheduleTitle: 'Test Title 1',
          }])
      });

      it ('should initialize noResultsFoundCounter to 1 when loading rectangle with NoResultsFound status', () => {
        const selectionRectangle = {
            id: 'rect1',
            text: 'Test Title 1',
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.NoResultsFound,
          } as any;

        selectionRectangleService.getSelectionRectanglesForDrawing = jest.fn().mockReturnValue([selectionRectangle]);

        initComponent();
        component.resetManager = jest.fn();
        component.currentDrawingId = 'old-drawing-id';
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();

        expect(component.buttonsItems()).toEqual([
          {
            id: 'rect1',
            selectionRectangle: selectionRectangle,
            aiScheduleSuccess: false,
            noResultsFoundCounter: 1,
            drawingPngPath: 'path/to/png',
            aiScheduleTitle: 'Test Title 1',
          }])
      });

      it ('should set aiScheduleTitle to empty string when text is null or undefined', () => {
        const selectionRectangle = {
            id: 'rect1',
            text: null,
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.Success,
          } as any;

        selectionRectangleService.getSelectionRectanglesForDrawing = jest.fn().mockReturnValue([selectionRectangle]);

        initComponent();
        component.resetManager = jest.fn();
        component.currentDrawingId = 'old-drawing-id';
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();

        expect(component.buttonsItems()).toEqual([
          {
            id: 'rect1',
            selectionRectangle: selectionRectangle,
            aiScheduleSuccess: true,
            noResultsFoundCounter: 0,
            drawingPngPath: 'path/to/png',
            aiScheduleTitle: '',
          }])
      });
    });

    describe('currentSelectionRectangle changes', () => {
      it (`should set the selection rectangle in progress to the current selection rectangle and update the associated button item`, () => {
        const selectionRectangle = {
            id: 'rect1',
            text: 'Test Title 1',
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.Success,
          } as any;

        initComponent();
        component.resetManager = jest.fn();
        component.updateItem = jest.fn();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        mockCurrentSelectionRectangleSignal.set(selectionRectangle);
        fixture.detectChanges();
       
        expect(component.selectionRectangleInProgress).toEqual(selectionRectangle);
        expect(component.updateItem).toHaveBeenCalledWith({
          id: 'rect1',
          selectionRectangle: selectionRectangle,
          aiScheduleSuccess: false,
          noResultsFoundCounter: 0,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Test Title 1',
        });
      });

      it ('should set aiScheduleTitle to empty string when text is null or undefined', () => {
        const selectionRectangle = {
            id: 'rect1',
            text: null,
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.InProgress,
          } as any;

        initComponent();
        component.updateItem = jest.fn();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        mockCurrentSelectionRectangleSignal.set(selectionRectangle);
        fixture.detectChanges();
       
        expect(component.updateItem).toHaveBeenCalledWith({
          id: 'rect1',
          selectionRectangle: selectionRectangle,
          aiScheduleSuccess: false,
          noResultsFoundCounter: 0,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: '',
        });
      });
    });

     describe('selectionRectangles changes', () => {
      it (`should get the selection rectangles for the drawing and update the buttonItems list`, () => {
         const selectionRectangle1 = {
            id: 'rect1',
            text: 'Test Title 1',
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.Success,
          } as any;

          const selectionRectangle2 = {
            id: 'rect2',
            text: 'Test Title 2',
            drawingId: 'drawing2',
            status: SelectionRectangleStatus.InProgress,
          } as any;

        selectionRectangleService.getSelectionRectanglesForDrawing = jest.fn().mockReturnValue([
          selectionRectangle1
         ]);

        initComponent();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();
        mockSelectionRectanglesSignal.set([selectionRectangle1, selectionRectangle2]);
        fixture.detectChanges();
        

        expect(selectionRectangleService.getSelectionRectanglesForDrawing).toHaveBeenCalledWith('drawing1');
        expect(component.buttonsItems()).toEqual([
          {
            id: 'rect1',
            selectionRectangle: selectionRectangle1,
            aiScheduleSuccess: true,
            noResultsFoundCounter: 0,
            drawingPngPath: 'path/to/png',
            aiScheduleTitle: 'Test Title 1',
          }])
      });

      it ('should initialize noResultsFoundCounter to 1 when rectangle status changes to NoResultsFound', () => {
         const selectionRectangle1 = {
            id: 'rect1',
            text: 'Test Title 1',
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.NoResultsFound,
          } as any;

        selectionRectangleService.getSelectionRectanglesForDrawing = jest.fn().mockReturnValue([
          selectionRectangle1
         ]);

        initComponent();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();
        mockSelectionRectanglesSignal.set([selectionRectangle1]);
        fixture.detectChanges();
        

        expect(selectionRectangleService.getSelectionRectanglesForDrawing).toHaveBeenCalledWith('drawing1');
        expect(component.buttonsItems()).toEqual([
          {
            id: 'rect1',
            selectionRectangle: selectionRectangle1,
            aiScheduleSuccess: false,
            noResultsFoundCounter: 1,
            drawingPngPath: 'path/to/png',
            aiScheduleTitle: 'Test Title 1',
          }])
      });

      it ('should set aiScheduleTitle to empty string when text is null or undefined on selectionRectangles change', () => {
         const selectionRectangle1 = {
            id: 'rect1',
            text: undefined,
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.Success,
          } as any;

        selectionRectangleService.getSelectionRectanglesForDrawing = jest.fn().mockReturnValue([
          selectionRectangle1
         ]);

        initComponent();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();
        mockSelectionRectanglesSignal.set([selectionRectangle1]);
        fixture.detectChanges();
        

        expect(selectionRectangleService.getSelectionRectanglesForDrawing).toHaveBeenCalledWith('drawing1');
        expect(component.buttonsItems()).toEqual([
          {
            id: 'rect1',
            selectionRectangle: selectionRectangle1,
            aiScheduleSuccess: true,
            noResultsFoundCounter: 0,
            drawingPngPath: 'path/to/png',
            aiScheduleTitle: '',
          }])
      });
    });

    describe('noResultsFound changes', () => {
      it (`should update the selection rectangle in progress's status and increment noResultsFoundCounter`, () => {
         const selectionRectangle1 = {
            id: 'rect1',
            text: 'Test Title 1',
            drawingId: 'drawing1',
            status: SelectionRectangleStatus.Success,
          } as any;

        initComponent();
        component.selectionRectangleInProgress = selectionRectangle1;
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();
        fixture.componentRef.setInput('noResultsFound', true);
        fixture.detectChanges();

        expect(selectionRectangleService.updateSelectionRectangleStatus)
          .toHaveBeenLastCalledWith(SelectionRectangleStatus.NoResultsFound, 'rect1');
      });

      it('should increment counter on subsequent noResultsFound events', () => {
        const selectionRectangle1 = {
          id: 'rect1',
          text: 'Test Title 1',
          drawingId: 'drawing1',
          status: SelectionRectangleStatus.InProgress,
        } as any;

        initComponent();
        component.selectionRectangleInProgress = selectionRectangle1;
        component.updateItem = jest.fn();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();
        
        // First noResultsFound event
        fixture.componentRef.setInput('noResultsFound', true);
        fixture.detectChanges();
        
        expect(component.updateItem).toHaveBeenCalledWith(
          expect.objectContaining({
            noResultsFoundCounter: 1,
            id: 'rect1'
          })
        );
        
        // Second noResultsFound event
        fixture.componentRef.setInput('noResultsFound', false);
        fixture.detectChanges();
        fixture.componentRef.setInput('noResultsFound', true);
        fixture.detectChanges();
        
        expect(component.updateItem).toHaveBeenCalledWith(
          expect.objectContaining({
            noResultsFoundCounter: 2,
            id: 'rect1'
          })
        );
      });
    });

    describe('cancelAllSelectionRectangles changes', () => {
      it('should clear all buttons when cancelAllSelectionRectangles$ emits', () => {
        const cancelAllSelectionRectangles$ = new Subject<void>();

        selectionRectangleService.cancelAllSelectionRectangles$ = cancelAllSelectionRectangles$.asObservable();

        initComponent();
        component.clearAllButtons = jest.fn();

        cancelAllSelectionRectangles$.next();

        expect(component.clearAllButtons).toHaveBeenCalled();
      });
    });

    describe('SelectionRectangleOperationSuccess action', () => {
      it('should update item and selection rectangle status when action is dispatched and selectionRectangleInProgress exists', () => {
        const selectionRectangle = {
          id: 'rect1',
          text: 'Test Title 1',
          drawingId: 'drawing1',
          status: SelectionRectangleStatus.InProgress,
        } as any;

        const mockSchedule = {
          id: 'schedule123',
          name: 'Mock Schedule'
        } as any;

        initComponent();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();
        
        // Set the selection rectangle in progress after the component is initialized
        component.selectionRectangleInProgress = {...selectionRectangle};
        component.updateItem = jest.fn();

        actions$.next(SharedGraphicalTakeoffActions.selectionRectangleOperationSuccess({ 
          title: 'Unique Schedule Name',
          itemId: 'schedule123',
        }));

        expect(component.updateItem).toHaveBeenCalledWith({
          selectionRectangle: expect.objectContaining({
            id: 'rect1',
            drawingId: 'drawing1'
          }),
          aiScheduleSuccess: true,
          noResultsFoundCounter: 0,
          aiScheduleTitle: 'Unique Schedule Name',
          drawingPngPath: 'path/to/png',
          id: 'rect1'
        });

        expect(selectionRectangleService.updateSelectionRectangleStatus).toHaveBeenCalledWith(
          SelectionRectangleStatus.Success,
          'rect1',
          'Unique Schedule Name',
          'schedule123'
        );
      });

      it('should not update when selectionRectangleInProgress is null', () => {
        initComponent();
        fixture.componentRef.setInput('selectedDrawing', { id: 'drawing1', pngPath: 'path/to/png' } as any);
        fixture.detectChanges();

        component.selectionRectangleInProgress = null;

        component.updateItem = jest.fn();
        jest.clearAllMocks();

        actions$.next(SharedGraphicalTakeoffActions.selectionRectangleOperationSuccess({ 
          title: 'Unique Schedule Name',
        }));

        expect(component.updateItem).not.toHaveBeenCalled();
        expect(selectionRectangleService.updateSelectionRectangleStatus).not.toHaveBeenCalled();
      });
    });
  });
    
  describe('resetManager', () => {
    it (`should clear all buttons and set the selection rectangle in progress to null`, () => {
        const selectionRectangle1 = {
          id: 'rect1',
          text: 'Test Title 1',
          drawingId: 'drawing1',
          status: SelectionRectangleStatus.Success,
        } as any;

      initComponent();
      component.clearAllButtons = jest.fn();
      component.selectionRectangleInProgress = selectionRectangle1;

      component.resetManager();

      expect(component.clearAllButtons).toHaveBeenCalled();
      expect(component.selectionRectangleInProgress).toBeNull();
    });
  });

  describe('updateItem', () => {
    it (`should replace the item in the button items array with the updated item`, () => {
        const selectionRectangle1 = {
          id: 'rect1',
          text: 'Test Title 1',
          drawingId: 'drawing1',
          status: SelectionRectangleStatus.Success,
        } as any;

        const selectionRectangle2 = {
          id: 'rect2',
          text: 'Test Title 2',
          drawingId: 'drawing2',
          status: SelectionRectangleStatus.InProgress,
        } as any;

        const buttonItem1 = {
          selectionRectangle: selectionRectangle1,
          aiScheduleSuccess: true,
          noResultsFound: false,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Title 1',
          id: 'rect1'
        };

        const buttonItem2 = {
          selectionRectangle: selectionRectangle2,
          aiScheduleSuccess: true,
          noResultsFound: false,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Title 2',
          id: 'rect2'
        };

        initComponent();
        component.buttonsItems.set([buttonItem1, buttonItem2] as any);
        
        fixture.detectChanges();
        
        component.updateItem({
          selectionRectangle: selectionRectangle1,
          aiScheduleSuccess: true,
          noResultsFound: false,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Updated Title',
          id: 'rect1'
        });
        

        expect(component.buttonsItems()).toEqual([
          {...buttonItem2}, 
          {
            selectionRectangle: selectionRectangle1,
            aiScheduleSuccess: true,
            noResultsFound: false,
            drawingPngPath: 'path/to/png',
            aiScheduleTitle: 'Updated Title',
            id: 'rect1'
          }
         ]);
    });
  });

  describe('onSelectionRectangleSubmit', () => {
    it ('Should emit on submit', () => {
      initComponent();
      jest.spyOn(component.onSubmit, 'emit');

      component.onSelectionRectangleSubmit({drawingSnapshotUrl: 'mockImageUrl'});

      expect(component.onSubmit.emit).toHaveBeenCalledWith({drawingSnapshotUrl: 'mockImageUrl'});
    });
  });

  describe('onSelectionRectangleCancel', () => {
    it (`should remove the selected rectangle in progress from the button items list, set the selection rectangle in progress to null and emit on cancel (emit only if itemId provided)`, () => {
        const selectionRectangle1 = {
          id: 'rect1',
          text: 'Test Title 1',
          drawingId: 'drawing1',
          status: SelectionRectangleStatus.Success,
          itemId: 'item1'
        } as any;

        const selectionRectangle2 = {
          id: 'rect2',
          text: 'Test Title 2',
          drawingId: 'drawing2',
          status: SelectionRectangleStatus.InProgress,
        } as any;

        const buttonItem1 = {
          selectionRectangle: selectionRectangle1,
          aiScheduleSuccess: true,
          noResultsFound: false,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Title 1',
          id: 'rect1'
        };

        const buttonItem2 = {
          selectionRectangle: selectionRectangle2,
          aiScheduleSuccess: true,
          noResultsFound: false,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Title 2',
          id: 'rect2'
        };

        initComponent();
        component.selectionRectangleInProgress = selectionRectangle1;
        component.buttonsItems.set([buttonItem1, buttonItem2] as any);
        jest.spyOn(component.onCancel, 'emit');
        
        fixture.detectChanges();
        
        component.onSelectionRectangleCancel('item1');

        expect(component.onCancel.emit).toHaveBeenCalledWith('item1');
        expect(component.buttonsItems()).toEqual([
          {...buttonItem2}, 
         ]);
    });
  });

  describe('clearAllButtons', () => {
    it (`should clear the button items array`, () => {
        const selectionRectangle1 = {
          id: 'rect1',
          text: 'Test Title 1',
          drawingId: 'drawing1',
          status: SelectionRectangleStatus.Success,
        } as any;

        const selectionRectangle2 = {
          id: 'rect2',
          text: 'Test Title 2',
          drawingId: 'drawing2',
          status: SelectionRectangleStatus.InProgress,
        } as any;

        const buttonItem1 = {
          selectionRectangle: selectionRectangle1,
          aiScheduleSuccess: true,
          noResultsFound: false,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Title 1',
          id: 'rect1'
        };

        const buttonItem2 = {
          selectionRectangle: selectionRectangle2,
          aiScheduleSuccess: true,
          noResultsFound: false,
          drawingPngPath: 'path/to/png',
          aiScheduleTitle: 'Title 2',
          id: 'rect2'
        };

        initComponent();
        component.selectionRectangleInProgress = selectionRectangle1;
        component.buttonsItems.set([buttonItem1, buttonItem2] as any);
        
        fixture.detectChanges();
        
        component.clearAllButtons();

        expect(component.buttonsItems()).toEqual([]);
    });
  });
});
