import { CUSTOM_ELEMENTS_SCHEMA, signal, EventEmitter, Directive, Input }    from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { DesignationsAutoCreateComponent } from './designations-auto-create.component';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { Mock, MockComponent, MockDirective, MockService } from 'ng-mocks';
import {
  CanvasComponent,
  CanvasLassoToolbarComponent,
  CanvasLayoutComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { CommonModule } from '@angular/common';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { AiDesignationsPreviewPanelComponent } from '../../components/ai-designations-preview-panel/ai-designations-preview-panel.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { EMPTY, of, BehaviorSubject, Subject } from 'rxjs';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { fi } from 'date-fns/locale';

describe('DesignationsAutoCreateComponent ', () => {
  let component: DesignationsAutoCreateComponent;
  let fixture: ComponentFixture<DesignationsAutoCreateComponent>;
  let aiDesignationsFacade: AiDesignationsFacade;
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

    aiDesignationsFacade = MockService(AiDesignationsFacade, {
      showAISchedulesPreviewPanel: signal(false),
      aiSelectedDrawing: signal(null),
      aiSchedules: signal([]),
      createAiDesignationsSuccess$: EMPTY,
    });

    annotationStylesApi = MockService(AnnotationStylesApi, {
      jobStyles$: jobStylesSubject.asObservable(),
      loadJobStyles: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimateId = signal(null);
    estimatesApi.selectedEstimateId$ = EMPTY;
    estimatesApi.selectedEstimate$ = EMPTY; // Default value to prevent undefined errors

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi);
    sharedGraphicalTakeoffApi.cancelSelectionRectangle = jest.fn();

    authenticateApi = MockService(AuthenticateApi, {
      userId: signal('test-user-id'),
      userName: signal('Test User'),
    });

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        DesignationsAutoCreateComponent,
        MockComponent(CanvasComponent),
        MockComponent(DesignationsDrawingThumbnailsListComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasLassoToolbarComponent),
        MockComponent(AiDesignationsPreviewPanelComponent),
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
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
      ],
    }).compileComponents();
    TestBed.overrideComponent(DesignationsAutoCreateComponent, {
      set: {
        imports: [TranslocoTestingModule, CommonModule, MepSpinnerDirectiveStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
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
    describe('createAiDesignationsSuccess$', () => {
      it('should set createAiDesignationsInProgress to false when createAiDesignationsSuccess$ emits', () => {
        const aiDesignationsFacade: AiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
        const createAiDesignationsSubject = new Subject<any>();
        aiDesignationsFacade.createAiDesignationsSuccess$ = createAiDesignationsSubject.asObservable();
        initComponent();
        component.createAiDesignationsInProgress = true;

        createAiDesignationsSubject.next({ drawingId: '123456' });

        expect(component.createAiDesignationsInProgress).toBe(false);
      });
    });

     describe('load job styles ', () => {
      it('should load job styles when they are not loaded', () => {
        const annotationStylesApi = TestBed.inject(AnnotationStylesApi);

        jobStylesSubject.next([]); // No job styles loaded

        const estimate: Estimate = {
          id: 'id',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        const estimatesApi = TestBed.inject(EstimatesApi);
        estimatesApi.selectedEstimate$ = of(estimate);
        estimatesApi.selectedEstimateId$ = of('id');

        initComponent();

        fixture.detectChanges();

        expect(annotationStylesApi.loadJobStyles).toHaveBeenCalledWith('id', Industry.Electrical);
      });

      it('should load job styles when they are loaded for another job', () => {
        const annotationStylesApi = TestBed.inject(AnnotationStylesApi);

        jobStylesSubject.next([
          { id: '1', jobId: 'job-id', name: 'style-name-1' } as Style,
          { id: '2', jobId: 'job-id', name: 'style-name-2' } as Style,
        ]);

        const estimate: Estimate = {
          id: 'id',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        const estimatesApi = TestBed.inject(EstimatesApi);
        estimatesApi.selectedEstimate$ = of(estimate);
        estimatesApi.selectedEstimateId$ = of('id');

        initComponent();

        fixture.detectChanges();

        expect(annotationStylesApi.loadJobStyles).toHaveBeenCalledWith('id', Industry.Electrical);
      });

      it('should not load job styles when they are already loaded for the same job', () => {
        const annotationStylesApi = TestBed.inject(AnnotationStylesApi);

        jobStylesSubject.next([
          { id: '1', jobId: 'job-id', name: 'style-name-1' } as Style,
          { id: '2', jobId: 'job-id', name: 'style-name-2' } as Style,
        ]);

        const estimate: Estimate = {
          id: 'id',
          name: 'estimateName',
          industry: Industry.Electrical,
        } as Estimate;

        const estimatesApi = TestBed.inject(EstimatesApi);
        estimatesApi.selectedEstimate$ = of(estimate);
        estimatesApi.selectedEstimateId$ = of('job-id');
        initComponent();

        fixture.detectChanges();

        expect(annotationStylesApi.loadJobStyles).not.toHaveBeenCalled();
      });
    });


    it('should update getAiSchedulesSuccess and createDesignationsButtonDisabled when aiSchedules changes and is for the current drawing', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      const fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [
        { id: 'test', drawingId: 'drawing1', designations: [<any>{ id: '12345' }], name: 'Schedule 1' },
      ];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.createDesignationsButtonDisabled).toBe(true);

      jest.spyOn(aiDesignationsFacade, 'aiSchedules').mockReturnValue(aiSchedules);
      jest.spyOn(aiDesignationsFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.aiScheduleTitle).toBe('Schedule 1');
      expect(component.getAiSchedulesSuccess).toBe(true);
      expect(component.createDesignationsButtonDisabled).toBe(false);
      expect(component.currentSchedule).toEqual(aiSchedules[0]);
    });

    it('should set noResultsFound to true when aiSchedules changes and is for the current drawing and there are no designations', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      const fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
      const component = fixture.componentInstance;
      component.noResultsFound = false;
      component.scheduleLoaded = true;

      const aiSchedules: AISchedule[] = [{ id: 'test', drawingId: 'drawing1', designations: [], name: 'Schedule 1' }];

      jest.spyOn(aiDesignationsFacade, 'aiSchedules').mockReturnValue(aiSchedules);
      jest.spyOn(aiDesignationsFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.noResultsFound).toBe(true);
      expect(component.scheduleLoaded).toBe(false);
    });

    it('should set current schedule to null if there are no schedules for the current drawing', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      const fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [{ id: 'test', drawingId: 'drawing2', designations: [], name: 'Schedule 1' }];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.createDesignationsButtonDisabled).toBe(true);

      jest.spyOn(aiDesignationsFacade, 'aiSchedules').mockReturnValue(aiSchedules);
      jest.spyOn(aiDesignationsFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.aiScheduleTitle).toBe('');
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.createDesignationsButtonDisabled).toBe(true);
      expect(component.currentSchedule).toBeNull();
    });

    it('should update aiScheduleTitle to empty string when aiSchedules is empty', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      const fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.createDesignationsButtonDisabled).toBe(true);

      jest.spyOn(aiDesignationsFacade, 'aiSchedules').mockReturnValue(aiSchedules);
      jest.spyOn(aiDesignationsFacade, 'aiSelectedDrawing').mockReturnValue({ id: 'drawing1' } as Drawing);

      fixture.detectChanges();

      expect(component.aiScheduleTitle).toBe('');
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.createDesignationsButtonDisabled).toBe(true);
    });

    it('should update aiScheduleTitle to empty string when selected Drawing is null', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      const fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
      const component = fixture.componentInstance;

      const aiSchedules: AISchedule[] = [{ id: 'test', drawingId: 'drawing1', designations: [], name: 'Schedule 1' }];

      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.createDesignationsButtonDisabled).toBe(true);

      jest.spyOn(aiDesignationsFacade, 'aiSchedules').mockReturnValue(aiSchedules);
      jest.spyOn(aiDesignationsFacade, 'aiSelectedDrawing').mockReturnValue(null);

      fixture.detectChanges();

      expect(component.aiScheduleTitle).toBe('');
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.createDesignationsButtonDisabled).toBe(true);
    });

    it('should call createAiDesignationsHub with the selectedEstimateId and userId', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      estimatesApi.selectedEstimateId = signal('456');
      jest.spyOn(aiDesignationsFacade, 'createAiDesignationsHub');

      const fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
      fixture.detectChanges();

      expect(aiDesignationsFacade.createAiDesignationsHub).toHaveBeenCalledTimes(1);
      expect(aiDesignationsFacade.createAiDesignationsHub).toHaveBeenCalledWith('456', 'test-user-id');
    });
  });

  describe('conditional rendering', () => {
    it('should display "no drawing selected" message when selectedDrawing is null', () => {
      initComponent();
      // Default state: selectedDrawing is null

      // Verify the message is displayed
      fixture.detectChanges();

      const noDrawingContainer = fixture.debugElement.query(By.css('#noDrawingSelectedContainer'));
      const noDrawingMessage = fixture.debugElement.query(By.css('#noDrawingSelectedMessage'));
      const noDrawingDescription = fixture.debugElement.query(By.css('#noDrawingSelectedDescription'));

      expect(noDrawingContainer).toBeTruthy();
      expect(noDrawingMessage).toBeTruthy();
      expect(noDrawingDescription).toBeTruthy();
    });

    it('should not display "no drawing selected" message when a drawing is selected', () => {
      aiDesignationsFacade.aiSelectedDrawing = signal({
        id: '1',
        name: 'Test Drawing',
        isDigitalDrawing: true,
      } as Drawing);
      initComponent();

      fixture.detectChanges();

      // Verify the message is not displayed
      const noDrawingContainer = fixture.debugElement.query(By.css('#noDrawingSelectedContainer'));

      expect(noDrawingContainer).toBeFalsy();
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should set the selected drawing and cancel any current selection rectangle in progress', () => {
      jest.spyOn(aiDesignationsFacade, 'aiDrawingSelected');
      jest.spyOn(sharedGraphicalTakeoffApi, 'cancelSelectionRectangle');
      initComponent();

      // Simulate selection change
      const mockDrawing = { id: '1', scheduleName: 'Test Drawing', isDigitalDrawing: true };
      component.onSelectedDrawingChanged(<any>mockDrawing);

      expect(aiDesignationsFacade.aiDrawingSelected).toHaveBeenCalledWith(mockDrawing);
      expect(sharedGraphicalTakeoffApi.cancelSelectionRectangle).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    it('should emit cancelButtonClicked event when called', () => {
      initComponent();

      // Spy on the output event
      jest.spyOn(component.cancelButtonClicked, 'emit');

      // Call the method with a mock event
      component.onCancelButtonClicked(new Event('click'));

      // Verify the event was emitted
      expect(component.cancelButtonClicked.emit).toHaveBeenCalled();
    });
  });

  describe('onCreateDesignationsButtonClicked', () => {
    it('should call createAiDesignations with current schedule information', () => {
      initComponent();
      component.currentSchedule = {
        id: 'schedule-1',
        drawingId: 'drawing-1',
        designations: [<any>{ id: '12345' }],
        name: 'Schedule 1',
      };
      estimatesApi.selectedEstimateId = signal('estimate-1');
      aiDesignationsFacade.aiSelectedDrawing = signal({ id: 'drawing-1' } as Drawing);

      // Spy on the facade method
      jest.spyOn(aiDesignationsFacade, 'createAiDesignations');

      // Call the method
      component.onCreateDesignationsButtonClicked({});

      // Verify the facade method was called
      expect(aiDesignationsFacade.createAiDesignations).toHaveBeenCalledWith(
        'estimate-1',
        [<any>{ id: '12345' }],
        { description: 'Schedule 1', parentId: null, entityId: 'estimate-1' } as any,
        'Estimating:Designations',
        'drawing-1'
      );
    });
  });

  describe('onCloseSchedulesPanel', () => {
    it('should call AiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked when called', () => {
      initComponent();

      // Spy on the facade method
      jest.spyOn(aiDesignationsFacade, 'onShowHideAISChedulesPreviewPanelClicked');

      // Call the method
      component.onCloseSchedulesPanel();

      // Verify the facade method was called
      expect(aiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked).toHaveBeenCalled();
    });
  });

  describe('showPreviewPanel', () => {
    it('should reference the showAISchedulesPreviewPanel signal from AiDesignationsFacade', () => {
      initComponent();

      // Test that the component property references the facade signal
      expect(component.showPreviewPanel).toBe(aiDesignationsFacade.showAISchedulesPreviewPanel);

      // Verify the signal value is properly accessed
      expect(component.showPreviewPanel()).toBe(false);
    });
  });

  describe('onSelectionRectangleCancel', () => {
    it('should call createAiDesignationsCancelled', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      aiDesignationsFacade.aiSelectedDrawing = signal({
        id: '123',
        name: 'Test Drawing',
        isDigitalDrawing: true,
      } as Drawing);
      jest.spyOn(aiDesignationsFacade, 'createAiDesignationsCancelled');
      initComponent();

      component.onSelectionRectangleCancel();

      expect(aiDesignationsFacade.createAiDesignationsCancelled).toHaveBeenCalledWith('123');
    });
  });

  describe('Cancel button', () => {
    it('should have cancelButtonClicked output defined', () => {
      initComponent();

      expect(component.cancelButtonClicked).toBeDefined();
      expect(component.cancelButtonClicked instanceof EventEmitter).toBe(true);
    });

    it('should call method and emit event when cancel button is clicked', () => {
      initComponent();

      const cancelSpy = jest.spyOn(component.cancelButtonClicked, 'emit');
      const cancelMethodSpy = jest.spyOn(component, 'onCancelButtonClicked');

      const cancelButton = fixture.debugElement.query(By.css('#cancelButton'));
      cancelButton.nativeElement.click();

      expect(cancelMethodSpy).toHaveBeenCalled();
      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should emit from onCancelButtonClicked', () => {
      initComponent();

      const cancelSpy = jest.spyOn(component.cancelButtonClicked, 'emit');

      component.onCancelButtonClicked({} as MouseEvent);

      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectionRectangleSubmit', () => {
    it('should call AiDesignationsFacade.getAiDesignations with a the drawing id, estimateId and snapshot url', () => {
      aiDesignationsFacade.aiSelectedDrawing = signal({
        id: '123',
        name: 'Test Drawing',
        isDigitalDrawing: true,
      } as Drawing);
      estimatesApi.selectedEstimateId = signal('456');

      initComponent();

      // Spy on the facade method
      jest.spyOn(aiDesignationsFacade, 'getAiDesignations');
      component.getAiSchedulesSuccess = true;
      component.noResultsFound = true;

      // Call the method with a mock event
      component.onSelectionRectangleSubmit({ drawingSnapshotUrl: 'mock-drawing-snapshot-url' });

      // Verify the facade method was called with the correct ID
      expect(aiDesignationsFacade.getAiDesignations).toHaveBeenCalledWith({
        drawingId: '123',
        snapshotImageUrl: 'mock-drawing-snapshot-url',
        estimateId: '456',
      });
      expect(component.getAiSchedulesSuccess).toBe(false);
      expect(component.noResultsFound).toBe(false);
    });
  });

  describe('onDestroy', () => {
    it('should call disconnectAiDesignationsHub with the selectedEstimateId and userId', () => {
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      estimatesApi.selectedEstimateId = signal('456');
      jest.spyOn(aiDesignationsFacade, 'disconnectAiDesignationsHub');

      const fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(aiDesignationsFacade.disconnectAiDesignationsHub).toHaveBeenCalledTimes(1);
      expect(aiDesignationsFacade.disconnectAiDesignationsHub).toHaveBeenCalledWith('456', 'test-user-id');
    });
  });
});
