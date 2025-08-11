import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DesignationsDrawingThumbnailsListComponent } from './designations-drawing-thumbnails-list.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DxListModule } from 'devextreme-angular';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ManageProjectComponent } from '@hcworkspace/shared/platform/projects/feature';
import { Writable, WritableSignal } from '@angular/core/chrome_dev_tools_performance.d-DvzAxqBc';

describe('DesignationsDrawingThumbnailsListComponent', () => {
  let component: DesignationsDrawingThumbnailsListComponent;
  let fixture: ComponentFixture<DesignationsDrawingThumbnailsListComponent>;
  let drawingsFacadeMock: DrawingsFacade;
  let aiDesignationsFacade: AiDesignationsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let selectionRectangleSignal: WritableSignal<any>;
  let selectedDrawingSignal: WritableSignal<Drawing>;

  beforeEach(() => {
    selectionRectangleSignal = signal(null);
    selectedDrawingSignal = signal(null);
    // Create spy for DrawingsFacade
    drawingsFacadeMock = MockService(DrawingsFacade, {
      currentActiveDrawings$: EMPTY
    });

    aiDesignationsFacade = MockService(AiDesignationsFacade, {
      aiSchedules$: of([]),
      aiSelectedDrawing: selectedDrawingSignal
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectionRectangle: selectionRectangleSignal
    });
    
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        CommonModule,
        DxListModule,
        DesignationsDrawingThumbnailsListComponent
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacadeMock },
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi }
      ],
    }).compileComponents();

    TestBed.overrideComponent(DesignationsDrawingThumbnailsListComponent, {
      set: {
        imports: [CommonModule, DxListModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(DesignationsDrawingThumbnailsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  
  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should filter and only show digital drawings', () => {
    const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: false } as Drawing,
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
      ]
    drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
   
    initComponent();
   
    // Should only include digital drawings and those without imagePath/pngPath
    expect(component.drawings.length).toBe(1); // Drawing 1, 3, and 4
    expect(component.drawings.some(d => d.id === '1')).toBe(true);
    expect(component.drawings.some(d => d.id === '2')).toBe(false); // Excluded due to having imagePath and pngPath
  });

  describe('sorting', () => {
    it('should sort drawings by numberText if both have a number text value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);

      initComponent();
     
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[1].id).toBe('2');   
    });

    it('should sort drawings by numberText if only the first value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
      
      initComponent();
          
      expect(component.drawings[0].id).toBe('2');
      expect(component.drawings[1].id).toBe('1');   
    });

    it('should sort drawings by numberText if only the second value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
      initComponent();
   
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[1].id).toBe('2');   
    });

    it('should keep the order the same if neither has a number text', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
      initComponent();
    
      expect(component.drawings[0].id).toBe('2');
      expect(component.drawings[1].id).toBe('1');   
    });
  });

  it('should emit the selected drawing when a drawing is selected', () => {
    initComponent();
    
    // Spy on the output event
    jest.spyOn(component.selectedDrawingChanged, 'emit');
    
    // Mock the selection changed event from DevExtreme list
    const mockEvent = {
      itemData: { id: '2', numberText: '', isDigitalDrawing: true }
    };
    
    component.onDrawingSelected(mockEvent);
    
    expect(component.selectedDrawingChanged.emit).toHaveBeenCalledWith({ id: '2', numberText: '', isDigitalDrawing: true });
  });

  describe('constructor', () => {
    it('should unselect the current selected thumbnail if the selected ai drawing from state is null', () => {
      selectedDrawingSignal.set(null);
      initComponent();

      expect(component.selectedDrawings).toEqual([]);
    });

    it('should add aiSchedule property to drawings', () => {
      const mockDrawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing
      ];
      const mockSchedules = [
        <any>{ id: 's1', drawingId: '1', scheduleName: 'Schedule 1' }
      ];
      
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      aiDesignationsFacade.aiSchedules$ = of(mockSchedules);

      initComponent();
      
      expect(component.drawings.length).toBe(1);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].aiSchedule).toEqual(mockSchedules[0]);
      expect(component.drawings[0].hasAiSchedule).toBe(true);
    });
    
    it('should set aiSchedule to null when no matching schedule exists', () => {
      const mockDrawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing
      ];
      const mockSchedules = [
        <any>{ id: 's1', drawingId: '2', scheduleName: 'Schedule 1' }
      ];
      
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      aiDesignationsFacade.aiSchedules$ = of(mockSchedules);

      initComponent();
      
      expect(component.drawings.length).toBe(1);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].aiSchedule).toBeNull();
      expect(component.drawings[0].hasAiSchedule).toBe(false);
    });
    
    it('should handle null or undefined aiSchedules', () => {
      const mockDrawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing
      ];
      
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      aiDesignationsFacade.aiSchedules$ = of(null);

      initComponent();
      
      expect(component.drawings.length).toBe(1);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].aiSchedule).toBeNull();
      expect(component.drawings[0].hasAiSchedule).toBe(false);
    });
    
    it('should correctly identify drawing with a matching aiSchedule', () => {
      const mockDrawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing
      ];
      const mockSchedules = [
        <any>{ id: 's1', drawingId: '1', scheduleName: 'Schedule 1' }
      ];
      
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      aiDesignationsFacade.aiSchedules$ = of(mockSchedules);

      initComponent();
      
      expect(component.drawings.length).toBe(2);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].hasAiSchedule).toBe(true);
      expect(component.drawings[1].id).toBe('2');
      expect(component.drawings[1].hasAiSchedule).toBe(false);
    });
  });

  describe('Selection Rectangle change', () => {
    it('should disable all drawings except the selected one when a selection rectangle is in progress', () => {
      const testRectangle = {id: 'test-id'};
      selectedDrawingSignal.set(<any>{ id: '1' });

      initComponent();
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: false } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: false } as any
      ];

      selectionRectangleSignal.set(testRectangle);

      fixture.detectChanges();

      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(true);
    });

    it('should enable all drawings when a selection rectangle is not in progress', () => {
      initComponent();
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: true } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: true } as any
      ];

      component.enableAllDrawings();

      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(false);
    });
  });

});