import { CUSTOM_ELEMENTS_SCHEMA, signal, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SchedulesDrawingThumbnailsListComponent } from '../../components/schedules-drawing-thumbnails-list/schedules-drawing-thumbnails-list.component';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasComponent,
  CanvasLassoToolbarComponent,
  CanvasLayoutComponent,
  SharedEstimatingGraphicalTakeoffFeatureModule,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CommonModule } from '@angular/common';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { AiSchedulesPreviewPanelComponent } from '../../components/ai-schedules-preview-panel/ai-schedules-preview-panel.component';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { AiScheduleReaderComponent } from './ai-schedule-reader.component';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('AiScheduleReaderComponent ', () => {
  let component: AiScheduleReaderComponent;
  let fixture: ComponentFixture<AiScheduleReaderComponent>;
  let schedulesFacade: SchedulesFacade;
  let authenticateApi: AuthenticateApi;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let estimatesApi: EstimatesApi;
  let annotationStylesApi: AnnotationStylesApi;
  let jobStylesSubject: BehaviorSubject<any>;

  // Mock translations for testing
  const translations = {
    assemblies: {
      designationsAutoCreate: {
        selectDrawingMessage: 'Please select a drawing',
        selectDrawingDescription: 'Select a drawing from the list to continue',
      },
    },
  };

  @Directive({
    selector: '[mepSpinner]',
    standalone: true,
  })
  class MepSpinnerDirectiveStub {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
  }

  beforeEach(() => {
    // Reinitialize subjects for each test to avoid pollution
    jobStylesSubject = new BehaviorSubject<any>([]);

    schedulesFacade = MockService(SchedulesFacade, {
      showAISchedulesPreviewPanel: signal(false),
      aiSelectedDrawing: signal(null),
      aiSchedules: signal([]),
      aiSchedulesPending: signal([]),
      createAiDesignationsSuccess$: EMPTY,
      getAiDesignationsFailed$: EMPTY,
      getAiDesignationsNoResultsFound$: EMPTY,
    });

    annotationStylesApi = MockService(AnnotationStylesApi, {
      jobStyles$: jobStylesSubject.asObservable(),
      loadJobStyles: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimateId = signal(null);
    estimatesApi.selectedEstimateId$ = of(null);
    estimatesApi.selectedEstimate$ = of(null); // Default value to prevent undefined errors

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      cancelSelectionRectangle: jest.fn(),
      cancelAllSelectionRectangles: jest.fn(),
      setCanvasTool: jest.fn(),
      loadedDrawingId$: of(null),
    });

    authenticateApi = MockService(AuthenticateApi, {
      userId: signal('test-user-id'),
      userName: signal('Test User'),
    });

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        AiScheduleReaderComponent,
        MockModule(SharedEstimatingGraphicalTakeoffFeatureModule),
        MockComponent(CanvasComponent),
        MockComponent(SchedulesDrawingThumbnailsListComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasLassoToolbarComponent),
        MockComponent(AiSchedulesPreviewPanelComponent),
        MepSpinnerDirectiveStub,
        TranslocoTestingModule.forRoot({
          langs: { en: translations },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        // Add CommonModule for ngIf support in standalone component
        CommonModule,
      ],
      providers: [
        { provide: SchedulesFacade, useValue: schedulesFacade },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        provideZoneChangeDetection()
      ],
          }).overrideComponent(AiScheduleReaderComponent, {
        set: {
          providers: [
            { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
          ],
        },
    }).compileComponents();
   
  });

  function initComponent() {
    fixture = TestBed.createComponent(AiScheduleReaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('initialization', () => {
    it('should initialize with default user settings', () => {
      initComponent();
      expect(component.defaultUserSettings.userId).toBe('test-user-id');
      expect(component.defaultUserSettings.userName).toBe('Test User');
    });
  });

  describe('Constructor effect', () => {
    describe('load job styles ', () => {
      it('should load job styles when they are not loaded', fakeAsync(() => {
        const estimate: Estimate = {
          id: '123',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        // Create fresh BehaviorSubjects for this test
        const estimateIdSubject = new BehaviorSubject('123');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([]);

        // Configure TestBed with properly configured mocks
        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('123'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });

        initComponent();
        tick(); // Allow async operations to complete

        const annotationStylesApi = TestBed.inject(AnnotationStylesApi);
        expect(annotationStylesApi.loadJobStyles).toHaveBeenCalledWith('123', Industry.Electrical);
      }));

      it('should load job styles when they are loaded for another job', fakeAsync(() => {
        const estimate: Estimate = {
          id: 'current-job-id',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        // Create fresh BehaviorSubjects for this test
        const estimateIdSubject = new BehaviorSubject('current-job-id');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([
          { id: '1', jobId: 'different-job-id', name: 'style-name-1' } as Style,
          { id: '2', jobId: 'different-job-id', name: 'style-name-2' } as Style,
        ]);

        // Configure TestBed with properly configured mocks
        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('current-job-id'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });

        initComponent();
        tick(); // Allow async operations to complete

        const annotationStylesApi = TestBed.inject(AnnotationStylesApi);
        expect(annotationStylesApi.loadJobStyles).toHaveBeenCalledWith('current-job-id', Industry.Electrical);
      }));

      it('should not load job styles when they are already loaded for the same job', fakeAsync(() => {
        const estimate: Estimate = {
          id: 'same-job-id',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        // Create fresh BehaviorSubjects for this test
        const estimateIdSubject = new BehaviorSubject('same-job-id');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([
          { id: '1', jobId: 'same-job-id', name: 'style-name-1' } as Style,
          { id: '2', jobId: 'same-job-id', name: 'style-name-2' } as Style,
        ]);

        // Configure TestBed with properly configured mocks
        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('same-job-id'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });

        initComponent();
        tick(); // Allow async operations to complete

        const annotationStylesApi = TestBed.inject(AnnotationStylesApi);
        expect(annotationStylesApi.loadJobStyles).not.toHaveBeenCalled();
      }));
    });

    it('should update getAiSchedulesSuccess and processSchedulesButtonDisabled when aiSchedules changes and is for the current drawing', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [
        { id: 'test', drawingId: 'drawing1', designations: [<any>{ id: '12345' }], name: 'Schedule 1' },
      ];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);

      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(aiSchedules);
      jest.spyOn(schedulesFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.getAiSchedulesSuccess).toBe(true);
      expect(component.processSchedulesButtonDisabled).toBe(false);
      expect(component.noResultsFound).toBe(false);
      expect(component.aiSchedules).toEqual(aiSchedules);
    });

    it('should set noResultsFound to true when aiSchedules changes and is for the current drawing and there are no designations', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;
      component.noResultsFound = false;

      const aiSchedules: AISchedule[] = [{ id: 'test', drawingId: 'drawing1', designations: [], name: 'Schedule 1' }];

      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(aiSchedules);
      jest.spyOn(schedulesFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.noResultsFound).toBe(true);
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);
      expect(component.aiSchedules).toBeNull();
    });

    it('should set aiSchedules to null if there are no schedules for the current drawing', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [{ id: 'test', drawingId: 'drawing2', designations: [], name: 'Schedule 1' }];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);

      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(aiSchedules);
      jest.spyOn(schedulesFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.aiSchedules).toBeNull();
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);
    });

    it('should set aiSchedules to null when aiSchedules is empty', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);

      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(aiSchedules);
      jest.spyOn(schedulesFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.aiSchedules).toBeNull();
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);
    });

    it('should set aiSchedules to null when selected Drawing is null', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [{ id: 'test', drawingId: 'drawing1', designations: [], name: 'Schedule 1' }];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);

      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(aiSchedules);
      jest.spyOn(schedulesFacade, 'aiSelectedDrawing').mockReturnValue(null);

      fixture.detectChanges();

      expect(component.aiSchedules).toBeNull();
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.processSchedulesButtonDisabled).toBe(true);
    });

    it('should filter out schedules without designations and only include those with valid designations', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [
        { id: 'schedule1', drawingId: 'drawing1', designations: [], name: 'Schedule 1' },
        { id: 'schedule2', drawingId: 'drawing1', designations: [<any>{ id: '123' }], name: 'Schedule 2' },
        { id: 'schedule3', drawingId: 'drawing1', designations: null, name: 'Schedule 3' },
        { id: 'schedule4', drawingId: 'drawing1', designations: [<any>{ id: '456' }], name: 'Schedule 4' },
      ];

      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(aiSchedules);
      jest.spyOn(schedulesFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.aiSchedules).toHaveLength(2);
      expect(component.aiSchedules[0].id).toBe('schedule2');
      expect(component.aiSchedules[1].id).toBe('schedule4');
      expect(component.getAiSchedulesSuccess).toBe(true);
      expect(component.processSchedulesButtonDisabled).toBe(false);
      expect(component.noResultsFound).toBe(false);
    });

    it('should filter schedules from multiple drawings and only show those matching the selected drawing with designations', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [
        { id: 'schedule1', drawingId: 'drawing1', designations: [<any>{ id: '123' }], name: 'Schedule 1' },
        { id: 'schedule2', drawingId: 'drawing2', designations: [<any>{ id: '456' }], name: 'Schedule 2' },
        { id: 'schedule3', drawingId: 'drawing1', designations: [], name: 'Schedule 3' },
        { id: 'schedule4', drawingId: 'drawing1', designations: [<any>{ id: '789' }], name: 'Schedule 4' },
      ];

      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(aiSchedules);
      jest.spyOn(schedulesFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.aiSchedules).toHaveLength(2);
      expect(component.aiSchedules[0].id).toBe('schedule1');
      expect(component.aiSchedules[1].id).toBe('schedule4');
      expect(component.getAiSchedulesSuccess).toBe(true);
      expect(component.processSchedulesButtonDisabled).toBe(false);
    });

    it('should call createAiDesignationsHub with the selectedEstimateId and userId', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      estimatesApi.selectedEstimateId = signal('456');
      jest.spyOn(schedulesFacade, 'createAiDesignationsHub');

      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      fixture.detectChanges();

      expect(schedulesFacade.createAiDesignationsHub).toHaveBeenCalledTimes(1);
      expect(schedulesFacade.createAiDesignationsHub).toHaveBeenCalledWith('456', 'test-user-id');
    });

    describe('loadedDrawingId$ subscription', () => {
      it('should activate the lasso tool when a drawing is loaded', fakeAsync(() => {
        const loadedDrawingSubject = new BehaviorSubject<string>(null);

        const mockApi = {
          ...sharedGraphicalTakeoffApi,
          loadedDrawingId$: loadedDrawingSubject.asObservable(),
          setCanvasTool: jest.fn(),
          cancelSelectionRectangle: jest.fn(),
          cancelAllSelectionRectangles: jest.fn(),
        };
        
        const estimate: Estimate = {
          id: '123',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        // Create fresh BehaviorSubjects to ensure observables are defined
        const estimateIdSubject = new BehaviorSubject('123');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([]);

        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('123'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });
        
        TestBed.overrideProvider(SharedGraphicalTakeoffApi, { useValue: mockApi });
        
        initComponent();
        tick();

        // Simulate drawing being loaded
        loadedDrawingSubject.next('1');

        tick(10);
        
        expect(mockApi.setCanvasTool).toHaveBeenCalledWith(
          { name: MiscFabricGroupType.selectionRectangle },
          false
        );
      }));

      it('should not activate the lasso tool when drawing id is null', fakeAsync(() => {
        const loadedDrawingSubject = new BehaviorSubject<string>(null);

        const mockApi = {
          ...sharedGraphicalTakeoffApi,
          loadedDrawingId$: loadedDrawingSubject.asObservable(),
          setCanvasTool: jest.fn(),
          cancelSelectionRectangle: jest.fn(),
          cancelAllSelectionRectangles: jest.fn(),
        };

        const estimate: Estimate = {
          id: '123',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        // Create fresh BehaviorSubjects to ensure observables are defined
        const estimateIdSubject = new BehaviorSubject('123');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([]);

        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('123'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });
        
        TestBed.overrideProvider(SharedGraphicalTakeoffApi, { useValue: mockApi });
        
        initComponent();
        tick();

        expect(mockApi.setCanvasTool).not.toHaveBeenCalled();
      }));
    });

    describe('getAiDesignationsFailed$ and getAiDesignationsNoResultsFound$ subscriptions', () => {
      it('should set no results found to true when getAiDesignationsFailed$ emits', fakeAsync(() => {
        const failedSubject = new Subject<any>();

        const mockFacade = {
          ...schedulesFacade,
          getAiDesignationsFailed$: failedSubject.asObservable(),
          getAiDesignationsNoResultsFound$: EMPTY,
        };

        const mockApi = {
          ...sharedGraphicalTakeoffApi,
          loadedDrawingId$: of(null),
          setCanvasTool: jest.fn(),
          cancelSelectionRectangle: jest.fn(),
          cancelAllSelectionRectangles: jest.fn(),
        };

        const estimate: Estimate = {
          id: '123',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        const estimateIdSubject = new BehaviorSubject('123');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([]);

        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('123'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });

        TestBed.overrideProvider(SchedulesFacade, { useValue: mockFacade });
        TestBed.overrideProvider(SharedGraphicalTakeoffApi, { useValue: mockApi });

        initComponent();
        component.noResultsFound = false; // Ensure initial state is false
        tick();

        // Emit failure event
        failedSubject.next({ error: 'Test error' });
        tick();

        expect(component.noResultsFound).toBe(true);
      }));

      it('should set no results found to true when getAiDesignationsNoResultsFound$ emits', fakeAsync(() => {
        const noResultsSubject = new Subject<any>();

        const mockFacade = {
          ...schedulesFacade,
          getAiDesignationsFailed$: EMPTY,
          getAiDesignationsNoResultsFound$: noResultsSubject.asObservable(),
        };

        const mockApi = {
          ...sharedGraphicalTakeoffApi,
          loadedDrawingId$: of(null),
          setCanvasTool: jest.fn(),
          cancelSelectionRectangle: jest.fn(),
          cancelAllSelectionRectangles: jest.fn(),
        };

        const estimate: Estimate = {
          id: '123',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        const estimateIdSubject = new BehaviorSubject('123');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([]);

        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('123'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });

        TestBed.overrideProvider(SchedulesFacade, { useValue: mockFacade });
        TestBed.overrideProvider(SharedGraphicalTakeoffApi, { useValue: mockApi });

        initComponent();
        component.noResultsFound = false; // Ensure initial state is false
        tick();

        // Emit no results event
        noResultsSubject.next({});
        tick();

        expect(component.noResultsFound).toBe(true);
      }));

      it('should set no results found to true when either observable emits', fakeAsync(() => {
        const failedSubject = new Subject<any>();
        const noResultsSubject = new Subject<any>();

        const mockFacade = {
          ...schedulesFacade,
          getAiDesignationsFailed$: failedSubject.asObservable(),
          getAiDesignationsNoResultsFound$: noResultsSubject.asObservable(),
        };

        const mockApi = {
          ...sharedGraphicalTakeoffApi,
          loadedDrawingId$: of(null),
          setCanvasTool: jest.fn(),
          cancelSelectionRectangle: jest.fn(),
          cancelAllSelectionRectangles: jest.fn(),
        };

        const estimate: Estimate = {
          id: '123',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        const estimateIdSubject = new BehaviorSubject('123');
        const selectedEstimateSubject = new BehaviorSubject(estimate);
        const testJobStylesSubject = new BehaviorSubject<any>([]);

        TestBed.overrideProvider(EstimatesApi, {
          useValue: {
            selectedEstimateId: signal('123'),
            selectedEstimateId$: estimateIdSubject.asObservable(),
            selectedEstimate$: selectedEstimateSubject.asObservable(),
          }
        });

        TestBed.overrideProvider(AnnotationStylesApi, {
          useValue: {
            jobStyles$: testJobStylesSubject.asObservable(),
            loadJobStyles: jest.fn(),
          }
        });

        TestBed.overrideProvider(SchedulesFacade, { useValue: mockFacade });
        TestBed.overrideProvider(SharedGraphicalTakeoffApi, { useValue: mockApi });

        initComponent();
        component.noResultsFound = false; // Ensure initial state is false
        tick();

        // Emit from failed observable
        failedSubject.next({ error: 'Test error' });
        tick();
        
        expect(component.noResultsFound).toBe(true);
        
        // Reset for next test
        component.noResultsFound = false;

        // Emit from no results observable
        noResultsSubject.next({});
        tick();

        expect(component.noResultsFound).toBe(true);
      }));
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should call scheduleDrawingSelected with the provided drawing', () => {
      const mockDrawing = { id: '1', name: 'Test Drawing', isDigitalDrawing: true } as Drawing;
      
      jest.spyOn(schedulesFacade, 'scheduleDrawingSelected');
      initComponent();

      component.onSelectedDrawingChanged(mockDrawing);

      expect(schedulesFacade.scheduleDrawingSelected).toHaveBeenCalledWith(mockDrawing);
    });
  });

   describe('onClosePopUp', () => {
    it('should emit cancelButton clicked and reset the reader state', () => {
      initComponent();
      jest.spyOn(component.cancelButtonClicked, 'emit');
      jest.spyOn(component, 'resetReader').mockReturnValue();


      component.onClosePopUp();
      expect(component.cancelButtonClicked.emit).toHaveBeenCalled();
      expect(component.resetReader).toHaveBeenCalled();
    });
  });

  describe('resetReader', () => {
    it('should reset the reader state', () => {
      jest.spyOn(schedulesFacade, 'scheduleDrawingSelected');
      jest.spyOn(sharedGraphicalTakeoffApi, 'cancelAllSelectionRectangles');
      initComponent();  

      component.resetReader();

      expect(schedulesFacade.scheduleDrawingSelected).toHaveBeenCalledWith(null);
      expect(sharedGraphicalTakeoffApi.cancelAllSelectionRectangles).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    it('should collect pending schedule IDs for the selected drawing and call facade.createAiDesignationCancelled', () => {
      initComponent();
      
      const mockDrawingId = 'drawing-123';
      const mockSchedules = [
        { id: 'sched-1', drawingId: 'drawing-123' },
        { id: 'sched-2', drawingId: 'drawing-123' },
        { id: 'sched-3', drawingId: 'other-drawing' }
      ] as AISchedule[];

      jest.spyOn(component, 'selectedDrawing').mockReturnValue({ id: mockDrawingId } as Drawing);
      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(mockSchedules);
      
      jest.spyOn(schedulesFacade, 'createAiDesignationCancelled');
      jest.spyOn(component, 'resetReader').mockReturnValue();
      jest.spyOn(component.cancelButtonClicked, 'emit');

      component.onCancelButtonClicked(new Event('click'));

      const expectedIds = ['sched-1', 'sched-2', 'sched-3'];
      
      expect(schedulesFacade.createAiDesignationCancelled).toHaveBeenCalledWith(
        mockDrawingId,
        expectedIds
      );
      expect(component.resetReader).toHaveBeenCalled();
      expect(component.cancelButtonClicked.emit).toHaveBeenCalled();
    });
  });

  describe('onProcessSchedulesButtonClicked', () => {
    it('should emit processButtonClicked with the aiSchedulesPending', () => {
      const mockSchedules = [
        {
          id: 'schedule-1',
          drawingId: 'drawing-1',
          designations: [<any>{ id: '12345' }],
          name: 'Schedule 1',
        },
        {
          id: 'schedule-2',
          drawingId: 'drawing-2',
          designations: [<any>{ id: '12345' }],
          name: 'Schedule 2',
        }
      ] as AISchedule[];
      
      schedulesFacade.aiSchedulesPending = signal(mockSchedules);
      jest.spyOn(schedulesFacade, 'aiSchedulesPending').mockReturnValue(mockSchedules);
      
      initComponent();
      
      fixture.detectChanges();
      
      estimatesApi.selectedEstimateId = signal('estimate-1');
      schedulesFacade.aiSelectedDrawing = signal({ id: 'drawing-1' } as Drawing);

      jest.spyOn(component.processButtonClicked, 'emit');

      component.onProcessSchedulesButtonClicked({});

      expect(component.processButtonClicked.emit).toHaveBeenCalledWith(mockSchedules);
    });
  });

  describe('onCloseSchedulesPanel', () => {
    it('should call schedulesFacade.onShowHideAISChedulesPreviewPanelClicked when called', () => {
      initComponent();

      // Spy on the facade method
      jest.spyOn(schedulesFacade, 'onShowHideAISChedulesPreviewPanelClicked');

      // Call the method
      component.onCloseSchedulesPanel();

      // Verify the facade method was called
      expect(schedulesFacade.onShowHideAISChedulesPreviewPanelClicked).toHaveBeenCalled();
    });
  });

  describe('showPreviewPanel', () => {
    it('should reference the showAISchedulesPreviewPanel signal from schedulesFacade', () => {
      initComponent();

      // Test that the component property references the facade signal
      expect(component.showPreviewPanel).toBe(schedulesFacade.showAISchedulesPreviewPanel);

      // Verify the signal value is properly accessed
      expect(component.showPreviewPanel()).toBe(false);
    });
  });

  describe('onSelectionRectangleCancel', () => {
    it('should call createAiDesignationCancelled if itemId provided', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSelectedDrawing = signal({
        id: '123',
        name: 'Test Drawing',
        isDigitalDrawing: true,
      } as Drawing);
      jest.spyOn(schedulesFacade, 'createAiDesignationCancelled');
      initComponent();

      component.onSelectionRectangleCancel('item-id');

      expect(schedulesFacade.createAiDesignationCancelled).toHaveBeenCalledWith('123', 'item-id');
    });
  });

  describe('Cancel button', () => {
    it('should emit from onCancelButtonClicked', () => {
      initComponent();

      const cancelSpy = jest.spyOn(component.cancelButtonClicked, 'emit');

      component.onCancelButtonClicked({} as MouseEvent);

      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectionRectangleSubmit', () => {
    it('should call schedulesFacade.getAiDesignations with a the drawing id, estimateId listCategories and snapshot url', () => {
      schedulesFacade.aiSelectedDrawing = signal({
        id: '123',
        name: 'Test Drawing',
        isDigitalDrawing: true,
      } as Drawing);
      estimatesApi.selectedEstimateId = signal('456');

      initComponent();

      // Spy on the facade method
      jest.spyOn(schedulesFacade, 'getAiDesignations');
      component.getAiSchedulesSuccess = true;
      component.noResultsFound = true;
      component.listCategories = ['Category1', 'Category2'];

      // Call the method with a mock event
      component.onSelectionRectangleSubmit({ drawingSnapshotUrl: 'mock-drawing-snapshot-url' });

      // Verify the facade method was called with the correct ID
      expect(schedulesFacade.getAiDesignations).toHaveBeenCalledWith({
        drawingId: '123',
        snapshotImageUrl: 'mock-drawing-snapshot-url',
        estimateId: '456',
        listCategories: ['Category1', 'Category2'],
      });
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.noResultsFound).toBe(false);
    });
  });

  describe('onDestroy', () => {
    it('should call disconnectAiDesignationsHub with the selectedEstimateId and userId', () => {
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      estimatesApi.selectedEstimateId = signal('456');
      jest.spyOn(schedulesFacade, 'disconnectAiDesignationsHub');

      const fixture = TestBed.createComponent(AiScheduleReaderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(schedulesFacade.disconnectAiDesignationsHub).toHaveBeenCalledTimes(1);
      expect(schedulesFacade.disconnectAiDesignationsHub).toHaveBeenCalledWith('456', 'test-user-id');
    });
  });
});
