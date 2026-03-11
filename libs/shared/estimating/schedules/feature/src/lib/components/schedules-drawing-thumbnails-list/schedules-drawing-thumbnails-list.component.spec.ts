import { CUSTOM_ELEMENTS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SchedulesDrawingThumbnailsListComponent } from './schedules-drawing-thumbnails-list.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DxListModule } from 'devextreme-angular';
import { TranslocoModule, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { WritableSignal } from '@angular/core/chrome_dev_tools_performance.d-DvzAxqBc';

describe('SchedulesDrawingThumbnailsListComponent', () => {
  let component: SchedulesDrawingThumbnailsListComponent;
  let fixture: ComponentFixture<SchedulesDrawingThumbnailsListComponent>;
  let drawingsFacadeMock: DrawingsFacade;
  let schedulesFacade: SchedulesFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let selectedDrawingSignal: WritableSignal<Drawing>;
  let selectionRectanglesSignal: WritableSignal<any[]>;

  beforeEach(() => {
    selectionRectanglesSignal = signal([]);  
    selectedDrawingSignal = signal(null);
    // Create spy for DrawingsFacade
    drawingsFacadeMock = MockService(DrawingsFacade, {
      currentActiveDrawings$: EMPTY,
    });

    schedulesFacade = MockService(SchedulesFacade, {
      aiSchedulesPending$: of([]),
      aiSelectedDrawing: selectedDrawingSignal,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectionRectangles: selectionRectanglesSignal
    });

    TestBed.configureTestingModule({      
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        CommonModule, 
        DxListModule, 
        SchedulesDrawingThumbnailsListComponent, 
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        })
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'schedules' },
        { provide: DrawingsFacade, useValue: drawingsFacadeMock },
        { provide: SchedulesFacade, useValue: schedulesFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(SchedulesDrawingThumbnailsListComponent);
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
    ];
    drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);

    initComponent();

    // Should only include digital drawings and those without imagePath/pngPath
    expect(component.drawings.length).toBe(1); // Drawing 1, 3, and 4
    expect(component.drawings.some((d) => d.id === '1')).toBe(true);
    expect(component.drawings.some((d) => d.id === '2')).toBe(false); // Excluded due to having imagePath and pngPath
  });

  describe('sorting', () => {
    it('should sort drawings by numberText if both have a number text value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
      ];
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);

      initComponent();

      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[1].id).toBe('2');
    });

    it('should sort drawings by numberText if only the first value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ];
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);

      initComponent();

      expect(component.drawings[0].id).toBe('2');
      expect(component.drawings[1].id).toBe('1');
    });

    it('should sort drawings by numberText if only the second value has a number value', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
      ];
      drawingsFacadeMock.currentActiveDrawings$ = of(mockDrawings);
      initComponent();

      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[1].id).toBe('2');
    });

    it('should keep the order the same if neither has a number text', () => {
      const mockDrawings = [
        { id: '2', numberText: '', isDigitalDrawing: true } as Drawing,
        { id: '1', numberText: '', isDigitalDrawing: true } as Drawing,
      ];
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
      itemData: { id: '2', numberText: '', isDigitalDrawing: true },
    };

    component.onDrawingSelected(mockEvent);

    expect(component.selectedDrawingChanged.emit).toHaveBeenCalledWith({
      id: '2',
      numberText: '',
      isDigitalDrawing: true,
    });
  });

  describe('constructor', () => {
    it('should unselect the current selected thumbnail if the selected ai drawing from state is null', () => {
      selectedDrawingSignal.set(null);
      initComponent();

      expect(component.selectedDrawings).toEqual([]);
    });

    it('should add aiSchedules property to drawings', () => {
      const mockDrawings = [{ id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing];
      const mockSchedules = [<any>{ id: 's1', drawingId: '1', scheduleName: 'Schedule 1' }];

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const schedulesFacade = TestBed.inject(SchedulesFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      schedulesFacade.aiSchedulesPending$ = of(mockSchedules);

      initComponent();

      expect(component.drawings.length).toBe(1);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].aiSchedules).toEqual(mockSchedules);
      expect(component.drawings[0].hasAiSchedule).toBe(true);
    });

    it('should set aiSchedules to null when no matching schedule exists', () => {
      const mockDrawings = [{ id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing];
      const mockSchedules = [<any>{ id: 's1', drawingId: '2', scheduleName: 'Schedule 1' }];

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const schedulesFacade = TestBed.inject(SchedulesFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      schedulesFacade.aiSchedulesPending$ = of(mockSchedules);

      initComponent();

      expect(component.drawings.length).toBe(1);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].aiSchedules).toBeNull();
      expect(component.drawings[0].hasAiSchedule).toBe(false);
    });

    it('should handle null or undefined aiSchedules', () => {
      const mockDrawings = [{ id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing];

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const schedulesFacade = TestBed.inject(SchedulesFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      schedulesFacade.aiSchedulesPending$ = of(null);

      initComponent();

      expect(component.drawings.length).toBe(1);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].aiSchedules).toBeNull();
      expect(component.drawings[0].hasAiSchedule).toBe(false);
    });

    it('should correctly identify drawing with a matching aiSchedule', () => {
      const mockDrawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
      ];
      const mockSchedules = [<any>{ id: 's1', drawingId: '1', scheduleName: 'Schedule 1' }];

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const schedulesFacade = TestBed.inject(SchedulesFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      schedulesFacade.aiSchedulesPending$ = of(mockSchedules);

      initComponent();

      expect(component.drawings.length).toBe(2);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].hasAiSchedule).toBe(true);
      expect(component.drawings[1].id).toBe('2');
      expect(component.drawings[1].hasAiSchedule).toBe(false);
    });

    it('should store multiple schedules for a single drawing as an array', () => {
      const mockDrawings = [{ id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing];
      const mockSchedules = [
        <any>{ id: 's1', drawingId: '1', scheduleName: 'Schedule 1' },
        <any>{ id: 's2', drawingId: '1', scheduleName: 'Schedule 2' },
      ];

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const schedulesFacade = TestBed.inject(SchedulesFacade);

      drawingsFacade.currentActiveDrawings$ = of(mockDrawings);
      schedulesFacade.aiSchedulesPending$ = of(mockSchedules);

      initComponent();

      expect(component.drawings.length).toBe(1);
      expect(component.drawings[0].id).toBe('1');
      expect(component.drawings[0].aiSchedules).toEqual(mockSchedules);
      expect(component.drawings[0].aiSchedules.length).toBe(2);
      expect(component.drawings[0].hasAiSchedule).toBe(true);
    });

    it('should preserve scroll position when drawings are updated', (done) => {
      const mockDrawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true } as Drawing,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true } as Drawing,
      ];
      
      const drawingsSubject = new BehaviorSubject<Drawing[]>(mockDrawings);
      const schedulesSubject = new BehaviorSubject<any[]>([]);
      
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const schedulesFacade = TestBed.inject(SchedulesFacade);

      drawingsFacade.currentActiveDrawings$ = drawingsSubject.asObservable();
      schedulesFacade.aiSchedulesPending$ = schedulesSubject.asObservable();

      initComponent();
      fixture.detectChanges();

      const mockScrollTop = 150;
      const mockScrollToSpy = jest.fn();
      component.listComponent = {
        instance: {
          scrollTop: jest.fn().mockReturnValue(mockScrollTop),
          scrollTo: mockScrollToSpy,
        }
      } as any;

      drawingsSubject.next([
        { id: '3', numberText: 'C-101', isDigitalDrawing: true } as Drawing,
      ]);

      setTimeout(() => {
        expect(mockScrollToSpy).toHaveBeenCalledWith(mockScrollTop);
        done();
      }, 20);
    });
  });

  describe('preserveScrollPosition', () => {
    it('should retrieve and restore scroll position using requestAnimationFrame', (done) => {
      initComponent();

      const mockScrollTop = 250;
      const mockScrollToSpy = jest.fn();
      const mockScrollTopGetter = jest.fn().mockReturnValue(mockScrollTop);

      component.listComponent = {
        instance: {
          scrollTop: mockScrollTopGetter,
          scrollTo: mockScrollToSpy,
        }
      } as any;

      (component as any).preserveScrollPosition();

      setTimeout(() => {
        expect(mockScrollTopGetter).toHaveBeenCalled();
        expect(mockScrollToSpy).toHaveBeenCalledWith(mockScrollTop);
        done();
      }, 20);
    });

    it('should handle undefined scrollTop gracefully', (done) => {
      initComponent();

      const mockScrollToSpy = jest.fn();
      component.listComponent = {
        instance: {
          scrollTop: jest.fn().mockReturnValue(undefined),
          scrollTo: mockScrollToSpy,
        }
      } as any;

      (component as any).preserveScrollPosition();

      setTimeout(() => {
        expect(mockScrollToSpy).not.toHaveBeenCalled();
        done();
      }, 20);
    });

    it('should handle missing listComponent instance gracefully', (done) => {
      initComponent();

      component.listComponent = {
        instance: null
      } as any;

      expect(() => {
        (component as any).preserveScrollPosition();
      }).not.toThrow();

      done();
    });

    it('should handle missing listComponent gracefully', (done) => {
      initComponent();

      component.listComponent = null;

      expect(() => {
        (component as any).preserveScrollPosition();
      }).not.toThrow();

      done();
    });
  });

  describe('scroll position preservation', () => {
    it('should preserve scroll position when disabling unselected drawings', (done) => {
      selectedDrawingSignal.set(<any>{ id: '1' });
      
      initComponent();
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: false } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: false } as any,
      ];

      const mockScrollTop = 200;
      const mockScrollToSpy = jest.fn();
      component.listComponent = {
        instance: {
          scrollTop: jest.fn().mockReturnValue(mockScrollTop),
          scrollTo: mockScrollToSpy,
        }
      } as any;

      component.disableUnselectedDrawings();

      setTimeout(() => {
        expect(mockScrollToSpy).toHaveBeenCalledWith(mockScrollTop);
        done();
      }, 20);
    });

    it('should disable unselected drawings even if already disabled (to support drawing changes)', () => {
      selectedDrawingSignal.set(<any>{ id: '1' });
      
      initComponent();
      component.drawingsDisabled = true;
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: false } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: true } as any,
      ];

      const mockScrollToSpy = jest.fn();
      const mockScrollTopSpy = jest.fn().mockReturnValue(100);
      component.listComponent = {
        instance: {
          scrollTop: mockScrollTopSpy,
          scrollTo: mockScrollToSpy,
        }
      } as any;

      component.disableUnselectedDrawings();

      expect(component.drawingsDisabled).toBe(true);
      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(true);
    });

    it('should preserve scroll position when enabling all drawings', (done) => {
      initComponent();
      component.drawingsDisabled = true;
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: true } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: true } as any,
      ];

      const mockScrollTop = 300;
      const mockScrollToSpy = jest.fn();
      component.listComponent = {
        instance: {
          scrollTop: jest.fn().mockReturnValue(mockScrollTop),
          scrollTo: mockScrollToSpy,
        }
      } as any;

      component.enableAllDrawings();

      setTimeout(() => {
        expect(mockScrollToSpy).toHaveBeenCalledWith(mockScrollTop);
        done();
      }, 20);
    });

    it('should not enable drawings again if already enabled', () => {
      initComponent();
      component.drawingsDisabled = false;
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: false } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: false } as any,
      ];

      const mockScrollTopSpy = jest.fn();
      component.listComponent = {
        instance: {
          scrollTop: mockScrollTopSpy,
          scrollTo: jest.fn(),
        }
      } as any;

      component.enableAllDrawings();

      expect(mockScrollTopSpy).not.toHaveBeenCalled();
      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(false);
    });
  });

  describe('Selection Rectangle change', () => {
    it('should disable all drawings except the selected one when a selection rectangle is in progress', () => {
      const testRectangle = { id: 'test-id' };
      selectedDrawingSignal.set(<any>{ id: '1' });

      initComponent();
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: false } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: false } as any,
      ];

      selectionRectanglesSignal.set([testRectangle]);
      fixture.detectChanges();

      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(true);
    });

    it('should enable all drawings when all selection rectangles are successful', () => {
      selectedDrawingSignal.set(<any>{ id: '1' });
      
      initComponent();
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: true } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: true } as any,
      ];
      component.drawingsDisabled = true;

      selectionRectanglesSignal.set([{ id: 'test-id', status: 'Success' }]);
      fixture.detectChanges();

      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(false);
    });

    it('should enable all drawings when selection rectangles array is empty', () => {
      selectedDrawingSignal.set(<any>{ id: '1' });
      
      initComponent();
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: true } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: true } as any,
      ];
      component.drawingsDisabled = true;

      selectionRectanglesSignal.set([]);
      fixture.detectChanges();

      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(false);
    });

    it('should disable drawings when rectangles are not all are successful', () => {
      selectedDrawingSignal.set(<any>{ id: '1' });
      
      initComponent();
      component.drawings = [
        { id: '1', numberText: 'A-101', isDigitalDrawing: true, disabled: false } as any,
        { id: '2', numberText: 'B-101', isDigitalDrawing: true, disabled: false } as any,
      ];

      selectionRectanglesSignal.set([
        { id: 'rect-1', status: 'Success' },
        { id: 'rect-2', status: 'InProgress' }
      ]);
      fixture.detectChanges();

      expect(component.drawings[0].disabled).toBe(false);
      expect(component.drawings[1].disabled).toBe(true);
    });
  });
});
