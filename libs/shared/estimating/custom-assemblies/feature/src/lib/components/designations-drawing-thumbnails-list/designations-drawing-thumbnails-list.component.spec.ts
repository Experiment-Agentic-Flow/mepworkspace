import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DesignationsDrawingThumbnailsListComponent } from './designations-drawing-thumbnails-list.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DxListModule } from 'devextreme-angular';
import { BehaviorSubject } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('DesignationsDrawingThumbnailsListComponent', () => {
  let component: DesignationsDrawingThumbnailsListComponent;
  let fixture: ComponentFixture<DesignationsDrawingThumbnailsListComponent>;
  let drawingsFacadeMock: DrawingsFacade;
  let currentActiveDrawingsSubject: BehaviorSubject<Drawing[]>;

  // Mock drawing data
  const mockDrawings: Drawing[] = [
    {
      id: '1',
      numberText: 'A-102',
      isDigitalDrawing: true
    } as Drawing,
    {
      id: '2',
      numberText: 'A-101',
      isDigitalDrawing: false,
      imagePath: 'path/to/image',
     
    } as Drawing,
    {
      id: '3',
      numberText: 'B-201',
      isDigitalDrawing: false,
      pngPath: 'path/to/png'
    } as Drawing,
    {
      id: '4',
      numberText: '',
      isDigitalDrawing: true,
    } as Drawing,
    {
      id: '5',
      numberText: 'A-100',
      isDigitalDrawing: true
    } as Drawing,
    {
      id: '6',
      isDigitalDrawing: false,
      imagePath: null,
      pngPath: null
    } as Drawing
  ];

  beforeEach(() => {
    // Create BehaviorSubject for mocking observables
    currentActiveDrawingsSubject = new BehaviorSubject<Drawing[]>(mockDrawings);

    // Create spy for DrawingsFacade
    drawingsFacadeMock = MockService(DrawingsFacade, {
      currentActiveDrawings$: currentActiveDrawingsSubject.asObservable()
    });
    
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        CommonModule,
        DxListModule,
        DesignationsDrawingThumbnailsListComponent
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacadeMock }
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

  it('should filter drawings correctly on initialization', () => {
    initComponent();
    
    const emits = [];
    component.drawings$.subscribe(drawings => emits.push(drawings));

    // Should only include digital drawings and those without imagePath/pngPath
    expect(emits[0].length).toBe(5); // Drawing 1, 3, and 4
    expect(emits[0].some(d => d.id === '1')).toBe(true);
    expect(emits[0].some(d => d.id === '2')).toBe(true); // Excluded due to having imagePath and pngPath
    expect(emits[0].some(d => d.id === '3')).toBe(true);
    expect(emits[0].some(d => d.id === '4')).toBe(true);
    expect(emits[0].some(d => d.id === '5')).toBe(true);
    expect(emits[0].some(d => d.id === '6')).toBe(false);
  });

  describe('sorting', () => {
    it('should sort drawings by numberText if both have a number text value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
      ]
      
      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));
      currentActiveDrawingsSubject.next(mockDrawings);
          
      expect(emits[1][0].id).toBe('1');
      expect(emits[1][1].id).toBe('2');   
    });

    it('should sort drawings by numberText if only the first value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ]
      
      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));
      currentActiveDrawingsSubject.next(mockDrawings);
          
      console.log('emits', emits);
      expect(emits[1][0].id).toBe('2');
      expect(emits[1][1].id).toBe('1');   
    });

    it('should sort drawings by numberText if only the second value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
      ]
      
      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));
      currentActiveDrawingsSubject.next(mockDrawings);
          
      console.log('emits', emits);
      expect(emits[1][0].id).toBe('1');
      expect(emits[1][1].id).toBe('2');   
    });

    it('should keep the order the same if neither has a number text', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ]
      
      initComponent();

      const emits = [];
      component.drawings$.subscribe(drawings => emits.push(drawings));
      currentActiveDrawingsSubject.next(mockDrawings);
          
      console.log('emits', emits);
      expect(emits[1][0].id).toBe('2');
      expect(emits[1][1].id).toBe('1');   
    });
  });

  it('should emit the selected drawing when selection changes', () => {
    initComponent();
    
    // Spy on the output event
    jest.spyOn(component.selectedDrawingChanged, 'emit');
    
    // Mock the selection changed event from DevExtreme list
    const mockEvent = {
      addedItems: [mockDrawings[0]]
    };
    
    component.onSelectionChanged(mockEvent);
    
    expect(component.selectedDrawingChanged.emit).toHaveBeenCalledWith(mockDrawings[0]);
  });

  it('should handle new drawings when facade data changes', (done) => {
    initComponent();
    
    // Update the mock data with new drawings
    const newDrawings: Drawing[] = [
      {
        id: '5',
        numberText: 'C-301',
        isDigitalDrawing: true
      } as Drawing
    ];
    
    // Update the subject with new data
    currentActiveDrawingsSubject.next(newDrawings);
    
    // Trigger change detection
    fixture.detectChanges();
    
    component.drawings$.subscribe(drawings => {
      expect(drawings.length).toBe(1);
      expect(drawings[0].id).toBe('5');
      expect(drawings[0].numberText).toBe('C-301');
      done();
    });
  });
});