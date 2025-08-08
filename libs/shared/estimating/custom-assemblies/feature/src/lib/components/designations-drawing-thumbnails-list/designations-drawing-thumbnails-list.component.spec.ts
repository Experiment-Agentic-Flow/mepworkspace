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

describe('DesignationsDrawingThumbnailsListComponent', () => {
  let component: DesignationsDrawingThumbnailsListComponent;
  let fixture: ComponentFixture<DesignationsDrawingThumbnailsListComponent>;
  let drawingsFacadeMock: DrawingsFacade;
  let aiDesignationsFacade: AiDesignationsFacade;

  beforeEach(() => {
    // Create spy for DrawingsFacade
    drawingsFacadeMock = MockService(DrawingsFacade, {
      currentActiveDrawings$: EMPTY
    });

    aiDesignationsFacade = MockService(AiDesignationsFacade, {
      aiSchedules$: of([]),
      aiSelectedDrawing: signal(null)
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
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade }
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

 
  describe('ngOnInit', () => {
    it('should unselect the current selected thumbnail if the selected ai drawing from state is null', () => {
      aiDesignationsFacade.aiSelectedDrawing = signal(null);
      
      initComponent();

      expect(component.selectedDrawings).toEqual([]);
    });
  });


  it('should filter and only show digital drawings', () => {
    const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: false } as Drawing,
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
      ]
    drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
   
    initComponent();
    
    const emits = [];
    component.drawings$.subscribe(drawings => emits.push(drawings));

    // Should only include digital drawings and those without imagePath/pngPath
    expect(emits[0].length).toBe(1); // Drawing 1, 3, and 4
    expect(emits[0].some(d => d.id === '1')).toBe(true);
    expect(emits[0].some(d => d.id === '2')).toBe(false); // Excluded due to having imagePath and pngPath
  });

  describe('sorting', () => {
    it('should sort drawings by numberText if both have a number text value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);

      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));      
          
      expect(emits[0][0].id).toBe('1');
      expect(emits[0][1].id).toBe('2');   
    });

    it('should sort drawings by numberText if only the first value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
      
      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));      
          
      expect(emits[0][0].id).toBe('2');
      expect(emits[0][1].id).toBe('1');   
    });

    it('should sort drawings by numberText if only the second value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));
          
      expect(emits[0][0].id).toBe('1');
      expect(emits[0][1].id).toBe('2');   
    });

    it('should keep the order the same if neither has a number text', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ]
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));
          
      expect(emits[0][0].id).toBe('2');
      expect(emits[0][1].id).toBe('1');   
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

  describe('ngOnInit', () => {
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
      
      component.drawings$.subscribe(drawings => {
        expect(drawings.length).toBe(1);
        expect(drawings[0].id).toBe('1');
        expect(drawings[0].aiSchedule).toEqual(mockSchedules[0]);
        expect(drawings[0].hasAiSchedule).toBe(true);
      });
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
      
      component.drawings$.subscribe(drawings => {
        expect(drawings.length).toBe(1);
        expect(drawings[0].id).toBe('1');
        expect(drawings[0].aiSchedule).toBeNull();
        expect(drawings[0].hasAiSchedule).toBe(false);
      });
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
      
      component.drawings$.subscribe(drawings => {
        expect(drawings.length).toBe(1);
        expect(drawings[0].id).toBe('1');
        expect(drawings[0].aiSchedule).toBeNull();
        expect(drawings[0].hasAiSchedule).toBe(false);
      });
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
      
      component.drawings$.subscribe(drawings => {
        expect(drawings.length).toBe(2);
        expect(drawings[0].id).toBe('1');
        expect(drawings[0].hasAiSchedule).toBe(true);
        expect(drawings[1].id).toBe('2');
        expect(drawings[1].hasAiSchedule).toBe(false);
      });
    });
  });
});