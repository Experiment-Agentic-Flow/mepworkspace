import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AIDetectionStatus } from '@hcworkspace/shared/estimating/autocount/model';
import { NOT_SET_SCALE_ID, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { ScalesService } from '../../services/scales.service';
import { featureScopeName } from '../../transloco.scope';
import { AddDrawingsWithoutConnectComponent } from '../add-drawings-without-connect/add-drawings-without-connect.component';
import { AddDrawingsComponent } from '../add-drawings/add-drawings.component';
import { AutomateSearchCategoryComponent } from '../automate-search-category/automate-search-category.component';
import { ConnectDrawingsDropdownFoldersComponent } from '../connect-drawings-folder-dropdown/connect-drawings-folders-dropdown.component';
import { DrawingConversionSummaryComponent } from '../drawings-conversion-summary/drawing-conversion-summary.component';
import { DrawingsConvertedProgressComponent } from '../drawings-converted-progress/drawings-converted-progress.component';
import { NewVersionDrawingsGridComponent } from '../new-version-drawings/new-version-drawings-grid.component';
import { VersionDrawingsFailuresDialogComponent } from '../version-drawings-failures-dialog/version-drawings-failures-dialog.component';
import { VersionDrawingsProgressDialogComponent } from '../version-drawings-progress-dialog/version-drawings-progress-dialog.component';
import { DrawingGridColumnDefinition } from './configuration/drawing-grid-column-definition';
import { DrawingGridConfig } from './configuration/drawing-grid.config';
import {
  AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS,
  AddDrawingsMode,
  DrawingGridComponent,
  GridRowDrawing,
} from './drawing-grid.component';

import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  SharedGraphicalTakeoffApi,
  SharedGraphicalTakeoffFeatures,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

@Component({
  selector: 'dx-file-uploader',
  template: '',
  standalone: false,
})
class DevExtremeFileUploaderStubComponent {
  @Input() maxFileSize: string;
  @Input() uploadUrl: string;
  @Input() uploadHeaders: { [name: string]: string };
  @Input() allowedFileExtensions: string[];
  @Input() dialogTrigger;
  @Input() uploadChunk: Function = () => {};

  @Output() onUploaded = new EventEmitter<Event>();
  @Output() onUploadError = new EventEmitter<Event>();
}

describe('DrawingGridComponent', () => {
  let component: DrawingGridComponent;
  let fixture: ComponentFixture<DrawingGridComponent>;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let autocountApi: AutocountApi;
  let drawingsFacade: DrawingsFacade;
  let scalesService: ScalesService;
  let projectsApi: ProjectsApi;
  let authenticateApi: AuthenticateApi;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let toastService: ToastService;

  const router: Router = <any>{
    navigate() {},
  };

  const dialogServiceStub: MepDialogService = <any>{
    deleteConfirmation() {},
  };

  beforeEach(async () => {
    const configFactory: () => {
      enableTrimbleConnectProjects$: Observable<boolean>;
    } = () => ({
      enableTrimbleConnectProjects$: of(false),
    });

    component = undefined;
    fixture = undefined;

    const drawingGridConfigMock = {
      getGridOptions() {
        return {
          sorting: {
            mode: '',
          },
          editing: {
            mode: '',
          },
          scrolling: {
            showScrollbar: '',
          },
          paging: {
            pageSize: 0,
            enabled: false,
          },
          selectedRowKeys: [],
          onContentReady: undefined,
          selection: {
            mode: 'multiple',
            showRowSelector: true,
            showCheckBoxesMode: 'always',
            selectAllMode: 'allPages',
          },
          remoteOperations: false,
          dataSource: {
            data: [{ id: 'test' }],
          },
          hoverStateEnabled: false,
          stateStoring: { storageKey: '' },
          toolbarOptions: {
            elementAttr: '',
            visible: false,
            items: [],
          },
          columns: [{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }],
        };
      },
    };

    autocountApi = MockService(AutocountApi, {
      pendingAIDetections$: of([]),
      doneAIDetections$: of([]),
      runAIForSelectedDrawings: jest.fn().mockName('runAIForSelectedDrawings'),
      loadDoneAIDetectionsForEstimate: jest.fn().mockName('loadDoneAIDetectionsForEstimate'),
    });

    versionDrawingsFacade = MockService(VersionDrawingsFacade, {
      requestsInProgress$: EMPTY,
    });

    drawingsFacade = MockService(DrawingsFacade, {
      activeSort$: EMPTY,
      busy$: of(false),
      convertingDrawings$: EMPTY,
      currentActiveAndInactiveDrawings$: EMPTY,
      drawingsConverted$: EMPTY,
      totalDrawingsToConvert$: EMPTY,
      isScaleChangeInProgress$: new BehaviorSubject<boolean>(false),
      showSpinnerDuringScaleChange: true,
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
    });
    spyOnAllFunctions(estimatesApi);

    scalesService = MockService(ScalesService, {
      scales$: of([]),
    });

    authenticateApi = MockService(AuthenticateApi, {
      userId$: EMPTY,
    });
    spyOnAllFunctions(authenticateApi);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    projectsApi = MockService(ProjectsApi, {
      selectedProject$: EMPTY,
    });
    spyOnAllFunctions(projectsApi);

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      exportDrawings() {
        return Promise.resolve();
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffApi);
    (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockReturnValue(Promise.resolve());

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiTakeoffReceptacles: signal(false),
    });

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    TestBed.overrideProvider(DrawingGridConfig, { useFactory: () => drawingGridConfigMock }); // Required when overriding providers at component level.
    TestBed.overrideProvider(DrawingGridColumnDefinition, { useFactory: () => {} }); // Required when overriding providers at component level.
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        DrawingGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(AddDrawingsComponent),
        MockComponent(ConnectDrawingsDropdownFoldersComponent),
        MockComponent(AddDrawingsWithoutConnectComponent),
        DevExtremeFileUploaderStubComponent,
        DevextremeTestDoublesModule,
        MockDirective(SpinnerDirective),
        MockDirective(MEPTemplateDirective),
        MockComponent(NewVersionDrawingsGridComponent),
        MockComponent(AutomateSearchCategoryComponent),
        MockComponent(VersionDrawingsProgressDialogComponent),
        MockComponent(VersionDrawingsFailuresDialogComponent),
        MockComponent(SnackbarComponent),
        MockComponent(DrawingsConvertedProgressComponent),
        MockComponent(DrawingConversionSummaryComponent),
      ],

      providers: [
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: ProjectsApi, useFactory: () => projectsApi },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => sharedGraphicalTakeoffApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: DrawingGridConfig, useFactory: () => drawingGridConfigMock },
        { provide: TranslocoService },
        { provide: ToastService, useValue: toastService },
        { provide: ScalesService, useFactory: () => scalesService },
        { provide: Router, useFactory: () => router },
        { provide: MepDialogService, useValue: dialogServiceStub },
        { provide: VersionDrawingsFacade, useFactory: () => versionDrawingsFacade },
        {
          provide: SHARED_ESTIMATING_DRAWINGS_CONFIG,
          useFactory: () => configFactory(),
        },
        provideTranslocoLocale(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingGridComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          deselectAll() {},
          selectAll() {},
          option() {},
          columnOption() {},
        },
      },
    };

    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      createComponent();
      const partialExpectedGridOptions = {
        masterDetail: {
          enabled: false,
          template: 'previousVersionsTemplate',
        },
        keyExpr: 'id',
        sorting: {
          mode: 'multiple',
        },
        editing: {
          mode: 'cell',
        },
        scrolling: {
          showScrollbar: 'onHover',
          mode: 'infinite',
        },
        selectedRowKeys: [],
        hoverStateEnabled: true,
      };
      expect(component.gridOptions).toEqual(expect.objectContaining(partialExpectedGridOptions));
    });

    it('gridOptions.selection.selectionValueChanged() method should call its handler', () => {
      createComponent();
      jest.spyOn(component, 'onHeaderCheckboxSelectionValueChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      mepGrid.gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });

    it('should set add drawing mode to upload if connect projects is not enabled', () => {
      TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(false);
      projectsApi.selectedProject$ = of(undefined);
      estimatesApi.selectedEstimate$ = of(undefined);

      createComponent();

      expect(component.addDrawingsMode).toEqual(AddDrawingsMode.UploadDrawings);
    });

    it('should set add drawing mode to add drawings without connect when there is no selected estimate', () => {
      TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(true);
      projectsApi.selectedProject$ = of(undefined);
      estimatesApi.selectedEstimate$ = of(undefined);

      createComponent();

      expect(component.addDrawingsMode).toEqual(AddDrawingsMode.AddDrawingsWithoutConnect);
    });

    it('should set add drawing mode to add drawings without connect when estimate has no defined project', () => {
      const estimate = { projectId: undefined } as Estimate;
      TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(true);
      projectsApi.selectedProject$ = of(undefined);
      projectsApi.selectedProject$ = of(undefined);
      estimatesApi.selectedEstimate$ = of(estimate);

      createComponent();

      expect(component.addDrawingsMode).toEqual(AddDrawingsMode.AddDrawingsWithoutConnect);
    });

    it('should set add drawing mode to add drawings without connect when estimate has no project', () => {
      const estimate = { projectId: 'noproject' } as Estimate;
      TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(true);
      projectsApi.selectedProject$ = of(undefined);
      projectsApi.selectedProject$ = of(undefined);
      estimatesApi.selectedEstimate$ = of(estimate);

      createComponent();

      expect(component.addDrawingsMode).toEqual(AddDrawingsMode.AddDrawingsWithoutConnect);
    });

    it('should set add drawing mode to request project access if no selected project is present', () => {
      const estimate = { projectId: '123' } as Estimate;
      TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(true);
      projectsApi.selectedProject$ = of(undefined);
      projectsApi.selectedProject$ = of(undefined);
      estimatesApi.selectedEstimate$ = of(estimate);

      createComponent();

      expect(component.addDrawingsMode).toEqual(AddDrawingsMode.RequestProjectAccess);
    });

    it('should set add drawing mode to add drawing if there is a selected project', () => {
      const projectResponse = { id: 'test' } as ProjectResponse;
      const estimate = { projectId: '123' } as Estimate;
      TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(true);
      projectsApi.selectedProject$ = of(undefined);
      projectsApi.selectedProject$ = of(projectResponse);
      estimatesApi.selectedEstimate$ = of(estimate);

      createComponent();

      expect(component.addDrawingsMode).toEqual(AddDrawingsMode.AddDrawings);
    });

    it('should add run AI button if sharedGraphicalTakeoffFeatures.aiTakeoffReceptacles() is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      createComponent();
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.toolbarOptions.items).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: 'runAIForDrawingsMenuButton' })]) &&
          expect.arrayContaining([expect.objectContaining({ text: 'drawingsFeature.runAIOnDrawings.runAI' })])
      );
    });

    it('should not add run AI button if sharedGraphicalTakeoffFeatures.aiTakeoffReceptacles() is false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(false));
      createComponent();
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.toolbarOptions.items).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ id: 'runAIForDrawingsMenuButton' })])
      );
    });

    it('gridOptions.selection.menuItemClick() method should call its handler', () => {
      createComponent();
      jest.spyOn(component, 'onMenuItemClick');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ itemData: { menuType: 'All' } };
      mepGrid.gridOptions.selection.menuItemClick(mockEventData);
      expect(component.onMenuItemClick).toHaveBeenCalledWith(mockEventData);
    });

    it('gridOptions.onSelectionChanged() method should call its handler', () => {
      createComponent();
      jest.spyOn(component, 'onRowSelectionChanged').mockImplementation();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ selectedRowKeys: [], component: { totalCount: () => 0 }, selectedRowData: [] };
      mepGrid.gridOptions.onSelectionChanged(mockEventData);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith(mockEventData);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should get the upload button element', fakeAsync(() => {
      const btn = document.createElement('button');
      btn.id = 'new-drawing-list-upload-button';
      document.body.appendChild(btn);

      createComponent();
      expect(component.uploadButtonElement).not.toBeDefined();

      tick();
      expect(component.uploadButtonElement).toBe(btn);
    }));
  });

  describe('createGridRowDrawings', () => {
    it('should return a list of drawings with extra properties for expanded and if has previous versions of the drawing', () => {
      createComponent();
      const drawings = <any>[
        { id: '2', activeVersionId: '1' },
        { id: '3', activeVersionId: '1' },
        { id: '4', activeVersionId: '1' },
        { id: '1', activeVersionId: null },
        { id: '5', activeVersionId: null },
      ];

      const result = component.createGridRowDrawings(drawings, [], []);

      expect(result).toEqual(<any>[
        {
          id: '1',
          activeVersionId: null,
          previousVersions: { hasPreviousDrawings: true, expanded: false },
          hasPendingAIDetection: false,
          hasDoneAIDetection: false,
        },
        {
          id: '5',
          activeVersionId: null,
          previousVersions: { hasPreviousDrawings: false, expanded: false },
          hasPendingAIDetection: false,
          hasDoneAIDetection: false,
        },
      ]);
    });

    it('should set expanded to true if the drawing row was already expanded', () => {
      createComponent();
      component.expandedRows = ['5'];
      const drawings = <any>[
        { id: '2', activeVersionId: '1' },
        { id: '3', activeVersionId: '1' },
        { id: '4', activeVersionId: '1' },
        { id: '1', activeVersionId: null },
        { id: '5', activeVersionId: null },
      ];

      const result = component.createGridRowDrawings(drawings, [], []);

      expect(result).toEqual(<any>[
        {
          id: '1',
          activeVersionId: null,
          previousVersions: { hasPreviousDrawings: true, expanded: false },
          hasPendingAIDetection: false,
          hasDoneAIDetection: false,
        },
        {
          id: '5',
          activeVersionId: null,
          previousVersions: { hasPreviousDrawings: false, expanded: true },
          hasPendingAIDetection: false,
          hasDoneAIDetection: false,
        },
      ]);
    });
  });

  describe('onMenuItemClick', () => {
    it("menu type 'all' should call grid's selectAll method", () => {
      createComponent();

      const mockEventData = <any>{ itemData: { menuType: 'all' } };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jest.fn().mockName('selectAll'),
        },
      };
      component.onMenuItemClick(mockEventData);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("menu type 'has annotations' should call grid's selectRows method", fakeAsync(() => {
      createComponent();
      const mockEventData = <any>{ itemData: { menuType: 'hasAnnotations' } };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectRows: jest.fn().mockName('selectRows'),
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      component.onMenuItemClick(mockEventData);
      fixture.detectChanges();
      flush();
      expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenCalled();
    }));
  });

  describe('onRetryFailedVersions', () => {
    it('should start a new copy annotations with the failed drawings', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotations');
      createComponent();
      component.failuresDialogVisible = true;
      component.isProgressDialogVisible = false;
      component.drawingVersioningSuccessSnackbarConfig = { id: '12374' };
      component.drawingVersioningResults = <any>{
        failures: [
          {
            originalDrawingId: 'orig_123',
            originalDrawingName: 'orig_name',
            revisedDrawingId: 'rev_123',
            estimateId: 'est_123',
          },
        ],
      };

      component.onRetryFailedVersions();

      expect(component.failuresDialogVisible).toBeFalse();
      expect(component.isProgressDialogVisible).toBeTrue();
      expect(versionDrawingsFacade.orchestrateCopyAnnotations).toHaveBeenCalledWith([
        expect.objectContaining({
          originalDrawingId: 'orig_123',
          originalDrawingName: 'orig_name',
          revisedDrawingId: 'rev_123',
          transformMatrix: null,
          estimateId: 'est_123',
          status: null,
        }),
      ]);
      expect(translocoService.translate).toHaveBeenCalledWith(
        'drawingsFeature.batchDrawingVersioning.progressDialogText',
        {
          requestsCompleted: 0,
          totalRequests: 1,
        }
      );
      expect(component.cancellingInProgress).toBeFalse();
    });
  });

  describe('onHeaderCheckboxSelectionValueChanged', () => {
    it("should call grid's selectAll when checkbox is checked", () => {
      createComponent();
      const mockEventData = <any>{ value: true };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jest.fn().mockName('selectAll'),
          repaint: jest.fn().mockName('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("should call grid's deselectAll when checkbox is unchecked", () => {
      createComponent();
      const mockEventData = <any>{ value: false };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          deselectAll: jest.fn().mockName('deselectAll'),
          repaint: jest.fn().mockName('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('onRowSelectionChanged', () => {
    it('should disable toolbar actions while converting the drawings', () => {
      createComponent();
      const mockEvent = {
        selectedRowKeys: ['1'],
        component: { totalCount: () => 1 },
        selectedRowsData: <any>[{ id: 'test', name: 'test', isConverting: true }],
      };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should check the header checkbox if all rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: ['1'], component: { totalCount: () => 1 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(true);
    });

    it('should uncheck the header checkbox if all rows are unselected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [], component: { totalCount: () => 999 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should set the header checkbox in a mixed mode if some rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [1, 2], component: { totalCount: () => 5 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(undefined);
    });
  });

  describe('drawings$', () => {
    const scaleId = 'drawingsFeature.newDrawingList.noScaleSelected';

    it('should provide an observable that contains a list of drawings and currently converting drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.currentActiveAndInactiveDrawings$ = <any>(
        of([
          { id: 'drawing-id-1', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true },
        ])
      );
      drawingsFacade.convertingDrawings$ = <any>(
        of([
          { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true },
        ])
      );

      createComponent();

      estimatesApi.selectedEstimate$ = of(<any>{ id: 'estimate-id', name: 'estimate-name' });
      component.selectedEstimateId = null;

      component.ngOnInit();
      const emissions = [];
      component.drawings$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();
      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true },
        ],
      ]);
      expect(component.selectedEstimateId).toEqual('estimate-id');
    });

    it('should filter out non physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.currentActiveAndInactiveDrawings$ = <any>of([
        {
          id: 'drawing-id-1',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
        },
        {
          id: 'drawing-id-3',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: false,
          isDigitalDrawing: false,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ]);
      drawingsFacade.convertingDrawings$ = <any>of([
        {
          id: 'drawing-id-2',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: true,
          isDigitalDrawing: true,
        },
      ]);

      createComponent();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();
      expect(emissions).toEqual([
        [
          {
            id: 'drawing-id-1',
            scaleId: NOT_SET_SCALE_ID,
            hasAnnotations: true,
            isConverting: false,
            isDigitalDrawing: true,
          },
          {
            id: 'drawing-id-2',
            scaleId: NOT_SET_SCALE_ID,
            hasAnnotations: false,
            isConverting: true,
            isDigitalDrawing: true,
          },
        ],
      ]);
    });
  });

  describe('No Data Infographic', () => {
    it('should set a translate no data infographic title', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jest
        .fn()
        .mockName('translate')
        .mockImplementation((key) => {
          if (key === 'drawingsFeature.noDrawingList.title') {
            return 'translated-title';
          }
          return '';
        });

      createComponent();

      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
    });
    [
      { connectLicense: true, message: 'messageAddDrawings' },
      { connectLicense: false, message: 'messageUploadDrawings' },
    ].forEach((testCase) =>
      it('should set a translate no data infographic message', () => {
        TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(testCase.connectLicense);
        projectsApi.selectedProject$ = of(undefined);
        projectsApi.selectedProject$ = of(undefined);
        estimatesApi.selectedEstimate$ = of(undefined);
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jest
          .fn()
          .mockName('translate')
          .mockImplementation((key) => {
            if (key === `drawingsFeature.noDrawingList.${testCase.message}`) {
              return 'translated-message';
            }
            return '';
          });

        createComponent();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
      })
    );

    it('should configure no data infographic to show always', () => {
      createComponent();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
    });
  });

  describe('onRowUpdating & onRowUpdated', () => {
    it('should save the drawing name edit', () => {
      createComponent();
      component.newDrawingName = 'drawing name';
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = jest.spyOn(drawingsFacade, 'editDrawingName');

      const rowUpdateArgs = <any>{
        newData: { name: 'drawing name', id: 1 },
        oldData: { name: 'old drawing name', id: 3 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      expect(component.newDrawingName).toEqual(rowUpdateArgs.newData.name);
      mepGrid.gridOptions.onRowUpdated(<any>{ data: rowUpdateArgs.newData });
      expect(editDrawingSpy).toHaveBeenCalled();
    });

    it('should save the drawing versionText edit', () => {
      createComponent();
      component.newDrawingVersionText = 'drawing versionText';
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = jest.spyOn(drawingsFacade, 'editDrawingVersionText');

      const rowUpdateArgs = <any>{
        newData: { versionText: 'drawing versionText', id: 1 },
        oldData: { versionText: 'old drawing versionText', id: 3 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      expect(component.newDrawingVersionText).toEqual(rowUpdateArgs.newData.versionText);
      mepGrid.gridOptions.onRowUpdated(<any>{ data: rowUpdateArgs.newData });
      expect(editDrawingSpy).toHaveBeenCalled();
    });

    it('should save the drawing numberText edit', () => {
      createComponent();
      component.newDrawingNumberText = 'drawing numberText';
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = jest.spyOn(drawingsFacade, 'editDrawingNumberText');

      const rowUpdateArgs = <any>{
        newData: { numberText: 'drawing numberText', id: 1 },
        oldData: { numberText: 'old drawing numberText', id: 3 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      expect(component.newDrawingNumberText).toEqual(rowUpdateArgs.newData.numberText);
      mepGrid.gridOptions.onRowUpdated(<any>{ data: rowUpdateArgs.newData });
      expect(editDrawingSpy).toHaveBeenCalled();
    });
  });

  describe('onOptionChanged', () => {
    it('should call the drawing facade on status change', () => {
      createComponent();

      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', status: 0 }, key: 'test123' }],
        previousValue: [{ data: { status: 2 } }],
      };
      const editDrawingStatusSpy = jest.spyOn(drawingsFacade, 'editDrawingStatus');
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onOptionChanged(<any>optionChangeArgs);

      component.onOptionChanged(optionChangeArgs);
      fixture.detectChanges();

      expect(editDrawingStatusSpy).toHaveBeenCalled();
    });

    it('should not call the drawing facade on status change if the status is less than 0', () => {
      createComponent();

      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', status: -1 }, key: 'test123' }],
        previousValue: [{ data: { status: 1 } }],
      };
      const editDrawingStatusSpy = jest.spyOn(drawingsFacade, 'editDrawingStatus');
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onOptionChanged(<any>optionChangeArgs);

      component.onOptionChanged(optionChangeArgs);
      fixture.detectChanges();

      expect(editDrawingStatusSpy).not.toHaveBeenCalled();
    });

    it('should not call editDrawingStatus if it is not editing', () => {
      const editDrawingStatusSpy = jest.spyOn(drawingsFacade, 'editDrawingStatus');
      const optionChangeArgs = {
        name: 'hover',
        value: [{ data: { id: 'test', status: 2 }, key: 'test123' }],
        previousValue: [{ data: { status: 1 } }],
      };

      createComponent();
      component.onOptionChanged(optionChangeArgs);

      expect(editDrawingStatusSpy).not.toHaveBeenCalled();
    });
  });

  it('should provide a storage key for saving grid state that is unique for the user and the new drawing list grid', () => {
    authenticateApi.userId$ = of('user-id-1');

    createComponent();
    component.gridOptions.dataSource = <any>{};

    fixture.detectChanges();

    const expectedStorageKey = 'new-drawing-grid-user-state-user-id-1';

    expect(component.gridOptions.stateStoring.storageKey).toEqual(expectedStorageKey);
  });

  it('should not update columns when activeSort$ is undefined', () => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeSort$ = of(undefined);

    const fixture = TestBed.createComponent(DrawingGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    mepGrid.gridOptions.columns = [{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }];

    fixture.detectChanges();
    expect(component.gridOptions.columns).toEqual([{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }]);
  });

  it('should call columnOption when active sort is not equal to name  ', fakeAsync(() => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeSort$ = of([{ sortBy: 'status', sortOrder: 'asc' }]);
    const fixture = TestBed.createComponent(DrawingGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        columnOption: jest.fn().mockName('columnOption'),
      },
    };
    fixture.detectChanges();
    mepGrid.dxGrid.instance.columnOption('status', 'sortIndex', 0);
    mepGrid.dxGrid.instance.columnOption('status', 'sortOrder', 'asc');
    component.currentOrDefaultSortOrder = [
      {
        sortBy: 'status',
        sortOrder: 'asc',
      },
    ];
    fixture.detectChanges();
    flush();
    expect(component.mepGrid.dxGrid.instance.columnOption as any).toHaveBeenCalledWith('status', 'sortIndex', 0);
    expect(component.mepGrid.dxGrid.instance.columnOption as any).toHaveBeenCalledWith('status', 'sortOrder', 'asc');
  }));

  it('should push the old scale data into the scales list when drawings have old scales on them', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of([]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.currentActiveAndInactiveDrawings$ = of([
      <any>{
        id: '1',
        name: 'drawingId',
        scale: null,
        scaleId: 'oldscale1',
        isDigitalDrawing: true,
        imagePath: 'mock-image-path',
        pngPath: 'mock-png-path',
      },
    ]);

    createComponent();
    jest.spyOn(component.mepGrid.dxGrid.instance, 'option');

    component.ngOnInit();
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalled();
  });

  it('should refresh the grid and set the drawings count if isProgressDialogVisible = false', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of(<Scale[]>[{ id: 'oldscale1', name: 'oldScales' }]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.currentActiveAndInactiveDrawings$ = of([
      <any>{ id: '1', name: 'drawingId', scale: null, scaleId: 'oldscale1', isDigitalDrawing: true },
    ]);
    createComponent();
    component.drawingsCount = 5;
    component.isProgressDialogVisible = false;
    jest.spyOn(component.mepGrid.dxGrid.instance, 'option');
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalled();
    expect(component.drawingsCount).toEqual(1);
  });

  it('should not refresh the grid if isProgressDialogVisible = true', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of(<Scale[]>[{ id: 'oldscale1', name: 'oldScales' }]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.currentActiveAndInactiveDrawings$ = of([
      <any>{ id: '1', name: 'drawingId', scale: null, scaleId: 'oldscale1', isDigitalDrawing: true },
    ]);
    createComponent();
    component.drawingsCount = 5;
    component.isProgressDialogVisible = true;
    jest.spyOn(component.mepGrid.dxGrid.instance, 'option');
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.option).not.toHaveBeenCalled();
    expect(component.drawingsCount).toEqual(5);
  });

  it('should find old scale data is already existing in oldscales array', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of(<Scale[]>[{ id: 'oldscale1', name: 'oldScales' }]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.currentActiveAndInactiveDrawings$ = of([
      <any>{ id: '1', name: 'drawingId', scale: null, scaleId: 'oldscale1', isDigitalDrawing: true },
    ]);
    createComponent();
    jest.spyOn(component.mepGrid.dxGrid.instance, 'option');
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalled();
  });

  it('should not push the old scale data into the scales list when drawing does not have ScaleId', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of(<Scale[]>[{ id: 'oldscale1', name: 'oldScales' }]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.currentActiveAndInactiveDrawings$ = of([
      <any>{ id: '1', name: 'drawingId', scale: null, scaleId: null, isDigitalDrawing: true },
      { id: '1', name: 'drawingId', scale: null, scaleId: NOT_SET_SCALE_ID, isDigitalDrawing: true },
    ]);

    createComponent();
    jest.spyOn(component.mepGrid.dxGrid.instance, 'option');
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalled();
  });

  describe('Drawing Versioning in progress', () => {
    it('should not refresh the drawing grid when in progress', () => {
      const scaleService = TestBed.inject(ScalesService);
      scaleService.scales$ = of([]);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.convertingDrawings$ = of([]);
      drawingsFacade.currentActiveAndInactiveDrawings$ = of([
        <any>{
          id: '1',
          name: 'drawingId',
          scale: null,
          scaleId: 'oldscale1',
          isDigitalDrawing: true,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ]);

      createComponent();
      component.isProgressDialogVisible = true;
      jest.spyOn(component.mepGrid.dxGrid.instance, 'option');

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.option).not.toHaveBeenCalled();
    });
  });

  describe('onContentReady', () => {
    it('should call sortDrawings when currentOrDefaultSortOrder is not same as column sort order ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');
      component.currentOrDefaultSortOrder = [
        {
          sortBy: 'scale',
          sortOrder: 'desc',
        },
      ];
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jest
            .fn()
            .mockName('state')
            .mockReturnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex: 0 }] }),
        },
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).toHaveBeenCalled();
    });

    it('should not call sortDrawings  when currentOrDefaultSortOrder is same as column sort order ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'sortDrawings');
      drawingsFacade.activeSort$ = of([{ sortBy: 'status', sortOrder: 'asc' }]);
      createComponent();
      component.currentOrDefaultSortOrder = [
        {
          sortBy: 'status',
          sortOrder: 'asc',
        },
      ];

      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jest
            .fn()
            .mockName('state')
            .mockReturnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex: 1 }, { name: 'thumbnail' }] }),
        },
      };

      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });

    it('should not call sortDrawings when no columns have sort order', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jest
            .fn()
            .mockName('state')
            .mockReturnValue({ columns: [{ name: 'status' }, { name: 'thumbnail' }] }),
        },
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });

    it('should properly sort columns by sortIndex', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jest
            .fn()
            .mockName('state')
            .mockReturnValue({
              columns: [
                { name: 'status', sortOrder: 'asc', sortIndex: 1 },
                { name: 'name', sortOrder: 'desc', sortIndex: 0 },
              ],
            }),
        },
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([
        { sortBy: 'name', sortOrder: 'desc' },
        { sortBy: 'status', sortOrder: 'asc' },
      ]);
    });

    it('should call sortDrawings when array lengths differ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');
      component.currentOrDefaultSortOrder = [
        { sortBy: 'status', sortOrder: 'asc' },
        { sortBy: 'name', sortOrder: 'desc' },
      ];
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jest
            .fn()
            .mockName('state')
            .mockReturnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex: 0 }] }),
        },
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([{ sortBy: 'status', sortOrder: 'asc' }]);
    });
  });

  describe('setSortingOrderInState', () => {
    it('should update sort order and call sortDrawings when sort options changed', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');

      component.currentOrDefaultSortOrder = [];

      const mockComponent = {
        state: () => ({
          columns: [{ name: 'name', sortOrder: 'asc', sortIndex: 0 }, { name: 'status' }],
        }),
      };

      component.setSortingOrderInState(mockComponent);

      expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([{ sortBy: 'name', sortOrder: 'asc' }]);
    });

    it('should handle multiple sorted columns correctly', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');

      component.currentOrDefaultSortOrder = [{ sortBy: 'name', sortOrder: 'desc' }];

      const mockComponent = {
        state: () => ({
          columns: [
            { name: 'name', sortOrder: 'asc', sortIndex: 1 },
            { name: 'status', sortOrder: 'desc', sortIndex: 0 },
            { name: 'scale' },
          ],
        }),
      };

      component.setSortingOrderInState(mockComponent);

      expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([
        { sortBy: 'status', sortOrder: 'desc' },
        { sortBy: 'name', sortOrder: 'asc' },
      ]);
      expect(component.currentOrDefaultSortOrder).toEqual([
        { sortBy: 'status', sortOrder: 'desc' },
        { sortBy: 'name', sortOrder: 'asc' },
      ]);
    });

    it('should not call sortDrawings if there are no sorted columns', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');

      const mockComponent = {
        state: () => ({
          columns: [{ name: 'name' }, { name: 'status' }],
        }),
      };

      component.setSortingOrderInState(mockComponent);

      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });

    it('should handle columns without sortIndex properly', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');

      component.currentOrDefaultSortOrder = [];

      const mockComponent = {
        state: () => ({
          columns: [
            { name: 'status', sortOrder: 'desc' },
            { name: 'name', sortOrder: 'asc', sortIndex: 1 },
          ],
        }),
      };

      component.setSortingOrderInState(mockComponent);

      expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([
        { sortBy: 'status', sortOrder: 'desc' },
        { sortBy: 'name', sortOrder: 'asc' },
      ]);
    });

    it('should not call sortDrawings when sort options are the same', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');

      component.currentOrDefaultSortOrder = [
        { sortBy: 'name', sortOrder: 'asc' },
        { sortBy: 'status', sortOrder: 'desc' },
      ];

      const mockComponent = {
        state: () => ({
          columns: [
            { name: 'name', sortOrder: 'asc', sortIndex: 0 },
            { name: 'status', sortOrder: 'desc', sortIndex: 1 },
          ],
        }),
      };

      component.setSortingOrderInState(mockComponent);

      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });

    it('should skip columns that have sortOrder but no name', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      createComponent();
      jest.spyOn(drawingsFacade, 'sortDrawings');

      component.currentOrDefaultSortOrder = [];

      const mockComponent = {
        state: () => ({
          columns: [
            { sortOrder: 'asc', sortIndex: 0 }, // No name
            { name: 'status', sortOrder: 'desc', sortIndex: 1 },
          ],
        }),
      };

      component.setSortingOrderInState(mockComponent);

      expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([{ sortBy: 'status', sortOrder: 'desc' }]);
    });
  });

  describe('onEditorPreparing', () => {
    it('should disable search for status dataField when row editing ', () => {
      createComponent();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'status',
        editorOptions: { searchEnabled: true },
        row: { data: {} },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.searchEnabled).toBe(false);
    });

    it('should check searchEnabled when dataField is other than status ', () => {
      createComponent();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'name',
        editorOptions: { searchEnabled: true },
        row: { data: <any>{ id: 'test123', name: 'test', isConverting: true } },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.searchEnabled).toBe(true);
    });
  });

  describe('onCellPrepared ', () => {
    it('should set the class row expanded when the row has previous version and expanded is true', () => {
      createComponent();

      const selectedRow = { classList: { add: jest.fn().mockName('add') } };
      const event = <any>{
        component: {
          getRowElement(index) {},
        },
        row: {
          data: {
            previousVersions: {
              expanded: true,
            },
          },
          rowIndex: 7,
        },
      };
      jest.spyOn(event.component, 'getRowElement').mockReturnValue([selectedRow]);
      component.onCellPrepared(event);

      expect(selectedRow.classList.add).toHaveBeenCalledWith('row-expanded');
      expect(event.component.getRowElement).toHaveBeenCalledWith(7);
    });
  });

  describe('onCellClick', () => {
    it('should call onCellClick event when click on thumbnailPath dataField ', () => {
      createComponent();

      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'thumbnailPath' },
        row: { data: {} },
      };
      component.onCellClick(event);

      expect(event.column.dataField).toBe('thumbnailPath');
    });

    it('should call onCellClick event when dataField is other than thumbnailPath', () => {
      createComponent();

      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'name' },
        row: { data: {} },
      };
      component.onCellClick(event);

      expect(event.column.dataField).toBe('name');
    });

    it('should not redirect when click on thumbnailPath dataField while converting the drawing', () => {
      createComponent();

      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'thumbnailPath' },
        row: { data: <any>{ id: 'test123', name: 'test', isConverting: true } },
      };
      component.onCellClick(event);

      expect(event.column.dataField).toBe('thumbnailPath');
    });

    it('should collapse the previous drawings view for the drawing when the hide previous versions cell is clicked and remove from the expanded rows list', () => {
      createComponent();
      component.expandedRows = ['test123'];

      const event = <any>{
        component: {
          collapseRow: jest.fn().mockName('collapseRow'),
          getKeyByRowIndex: jest.fn().mockName('getKeyByRowIndex').mockReturnValue('test123'),
        },
        rowType: 'data',
        column: { dataField: 'previousVersions' },
        row: {
          data: {
            id: 'test123',
            previousVersions: { expanded: true },
          },
          rowIndex: 7,
        },
      };

      component.onCellClick(event);

      expect(event.component.collapseRow).toHaveBeenCalledWith('test123');
      expect(component.expandedRows).toEqual([]);
    });
    it(`should expand the previous drawings view for the drawing and add the class row-expanded to the class list when the show previous versions cell is clicked
    and add the drawing id to the expanded rows list`, () => {
      createComponent();

      const selectedRow = { classList: { add: jest.fn().mockName('add') } };
      const event = <any>{
        component: {
          getRowElement() {},
          expandRow: jest.fn().mockName('expandRow'),
          getKeyByRowIndex: jest.fn().mockName('getKeyByRowIndex').mockReturnValue('test123'),
        },
        rowType: 'data',
        column: { dataField: 'previousVersions' },
        row: {
          data: {
            id: 'test123',
            previousVersions: { expanded: false, hasPreviousDrawings: true },
          },
          rowIndex: 7,
        },
      };
      jest.spyOn(event.component, 'getRowElement').mockReturnValue([selectedRow]);
      component.onCellClick(event);

      expect(event.component.expandRow).toHaveBeenCalledWith('test123');
      expect(selectedRow.classList.add).toHaveBeenCalledWith('row-expanded');
      expect(component.expandedRows).toEqual(['test123']);
    });
  });

  describe('deleteDrawings', () => {
    it("should display an info dialog informing the user when the drawings can't be deleted", () => {
      createComponent();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jest.fn().mockName('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const alertSpy = (component.dialogFns.custom = jest
        .fn()
        .mockName('custom')
        .mockImplementation(() => {
          return {
            show: () => {
              return Promise.resolve(true);
            },
          };
        }));
      component.deleteDrawings();
      expect(alertSpy).toHaveBeenCalled();
    });

    it('should dismiss custom dialog when click on ok button', () => {
      createComponent();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jest.fn().mockName('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const alertSpy = (component.dialogFns.custom = jest
        .fn()
        .mockName('custom')
        .mockImplementation(() => {
          return {
            show: () => {
              return Promise.resolve(true);
            },
          };
        }));
      component.deleteDrawings();
      const okButtonResult = alertSpy.mock.calls[0][0].buttons[0].onClick({});
      expect(okButtonResult).toBeTruthy();
    });

    it('should call drawingsFacade.deleteDrawings if dialogResult is true', () => {
      createComponent();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: false },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jest.fn().mockName('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const dialogService = TestBed.inject(MepDialogService);
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.deleteDrawings();
      expect(dialogService.deleteConfirmation).toHaveBeenCalled();
    });

    it('should NOT call drawingsFacade.deleteDrawings if dialogResult is false', () => {
      createComponent();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: false },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jest.fn().mockName('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const dialogService = TestBed.inject(MepDialogService);
      const drawingFacade = TestBed.inject(DrawingsFacade);
      const deleteDrawingSpy = jest.spyOn(drawingFacade, 'deleteDrawings');
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });

      component.deleteDrawings();
      expect(deleteDrawingSpy).not.toHaveBeenCalled();
    });
  });

  describe('setScaleOnSelectedDrawings', () => {
    it('does nothing when the parameters are invalid', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editMultipleDrawingsScale');
      createComponent();
      component.drawings = <any>[{ id: 'drawing-id-1' }];

      component.setScaleOnSelectedDrawings({ itemData: { scale: null } }, []);

      expect(drawingsFacade.editMultipleDrawingsScale).not.toHaveBeenCalled();
    });

    it('toggles the dialog when selected drawings contain annotations', () => {
      createComponent();
      jest.spyOn(component, 'toggleDialog');
      component.drawings = <any>[
        {
          id: 'drawing-id-1',
          isConverting: false,
          isDigitalDrawing: true,
          hasAnnotations: true,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ];

      component.setScaleOnSelectedDrawings({ itemData: { scale: {} } }, ['drawing-id-1']);
      fixture.detectChanges();

      expect(component.toggleDialog).toHaveBeenCalledWith(true);
    });

    it('calls editMultipleDrawingsScale on the drawingsFacade', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editMultipleDrawingsScale');
      createComponent();
      component.drawings = <any>[
        {
          id: 'drawing-id-1',
          isConverting: false,
          isDigitalDrawing: true,
          hasAnnotations: false,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ];

      component.setScaleOnSelectedDrawings({ itemData: { scale: <any>{ id: 'scale-id' } } }, ['drawing-id-1']);
      fixture.detectChanges();

      expect(drawingsFacade.editMultipleDrawingsScale).toHaveBeenCalled();
    });
  });

  describe('toggleDialog', () => {
    [true, false].forEach((value) =>
      it(`toggleDialog should set isDialogVisible to ${value}`, () => {
        createComponent();
        component.isDialogVisible = undefined;

        component.toggleDialog(value);
        fixture.detectChanges();

        expect(component.isDialogVisible).toBe(value);
      })
    );
  });

  describe('uploadChunk', () => {
    it('should upload given file as a drawing of the selected estimate', async () => {
      createComponent();
      component.selectedEstimateId = 'estimate-id';
      jest.spyOn(drawingsFacade, 'uploadDrawings');
      const file = { name: 'file-name.pdf' } as File;

      // calling with a different "this" because that's how dx-file-uploader calls it
      await component.uploadChunk.call({}, file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
        [{ blob: file, fileName: file.name, connectFileId: null }],
        'estimate-id'
      );
    });
  });

  describe('onChunkUploaded', () => {
    it('should reset the dx file uploader component if all files are loaded', () => {
      const e = {
        component: {
          reset: jest.fn().mockName('reset'),
          _files: [{ _isLoaded: true }],
        },
      };

      createComponent().onChunkUploaded(e);

      expect(e.component.reset).toHaveBeenCalled();
    });

    it('should NOT reset the dx file uploader component if any files are NOT loaded', () => {
      const e = {
        component: {
          reset: jest.fn().mockName('reset'),
          _files: [{ _isLoaded: false }],
        },
      };

      createComponent().onChunkUploaded(e);

      expect(e.component.reset).not.toHaveBeenCalled();
    });
  });

  describe('Toolbar', () => {
    it('should be configured as visible to show the configured buttons', () => {
      createComponent();

      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    describe('Upload button', () => {
      it('should show the "upload drawing" button when connect projects feature is disabled', () => {
        TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(false);
        projectsApi.selectedProject$ = of(undefined);
        projectsApi.selectedProject$ = of(undefined);
        estimatesApi.selectedEstimate$ = of(undefined);

        createComponent();

        const uploadButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'new-drawing-list-upload-button'
        );

        expect(uploadButton).toBeDefined();
        expect(uploadButton.text).toBe('drawingsFeature.newDrawingList.uploadDrawing');
      });

      it('should show the "add drawings" button when connect projects feature are enabled', () => {
        TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(true);
        projectsApi.selectedProject$ = of(undefined);

        createComponent();

        const addDrawingsButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'add-drawings-button'
        );

        expect(addDrawingsButton).toBeDefined();
        expect(addDrawingsButton.text).toBe('drawingsFeature.newDrawingList.addDrawings');
      });

      it('should trigger the Add Drawings modal when click button', () => {
        TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG).enableTrimbleConnectProjects$ = of(true);
        projectsApi.selectedProject$ = of(undefined);

        createComponent();

        const addDrawingsButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'add-drawings-button'
        );
        component.isAddDrawingsModalVisible = false;
        addDrawingsButton.itemClicked(undefined);

        expect(component.isAddDrawingsModalVisible).toEqual(true);
      });

      it('should show the connect folder dropdown item', () => {
        createComponent();

        const connectFoldersDropdownItem = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'connect-folders-dropdown'
        );

        expect(connectFoldersDropdownItem).toBeDefined();
      });

      it('should show the total drawings', () => {
        createComponent();

        const totalDrawingsItem = component.gridOptions.toolbarOptions.items.find((i) => i.id === 'total-drawings');

        expect(totalDrawingsItem).toBeDefined();
      });
    });

    describe('drawing conversion summary', () => {
      it('should appear as the first item on the toolbar', () => {
        createComponent();

        const firstItem = component.gridOptions.toolbarOptions.items[0];

        expect(firstItem.id).toEqual('drawing-conversion-summary');
      });
    });

    describe('drawingsBeingConvertedStatus', () => {
      it('should appear as the second item on the toolbar', () => {
        createComponent();

        const secondItem = component.gridOptions.toolbarOptions.items[1];

        expect(secondItem.id).toEqual('drawings-being-converted-status');
      });
    });

    describe('Delete button', () => {
      it('should disable the button when no drawings are selected', () => {
        createComponent();

        const deleteButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'new-drawing-list-delete-button'
        );

        let expected: boolean;
        deleteButton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.disableDeleteDrawing$.next(true);

        expect(expected).toEqual(true);
      });

      it('should enable the button when drawings are selected', () => {
        createComponent();

        const deleteButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'new-drawing-list-delete-button'
        );

        let expected: boolean;
        deleteButton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.disableDeleteDrawing$.next(true);

        expect(expected).toEqual(true);
      });
    });

    describe('Scale button', () => {
      it('should disable the button when no drawings are selected', () => {
        createComponent();

        const setScalebutton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'setScaleOnDrawingsMenuButton'
        );

        let expected: boolean;
        setScalebutton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.noDigitalDrawingsSelected$.next(true);

        expect(expected).toEqual(true);
      });

      it('should enable the button when drawings are selected', () => {
        createComponent();
        const setScalebutton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'setScaleOnDrawingsMenuButton'
        );

        let expected: boolean;
        setScalebutton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.noDigitalDrawingsSelected$.next(true);

        expect(expected).toEqual(true);
      });
    });

    describe('Version Drawings button', () => {
      it('should display the button', () => {
        createComponent();

        const versionDrawingsButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'versionDrawingsMenuButton'
        );

        expect(versionDrawingsButton).toBeTruthy();
      });

      it('should trigger the Version Drawings modal when clicked', () => {
        createComponent();

        component.drawings = [{ id: '1' } as GridRowDrawing, { id: '2' } as GridRowDrawing];
        component.mepGrid = <any>{
          dxGrid: <any>{
            instance: <any>{
              getSelectedRowKeys: () => ['2'],
            },
          },
        };

        const versionDrawingsButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'versionDrawingsMenuButton'
        );
        component.isVersionDrawingsModalVisible = false;
        versionDrawingsButton.itemClicked(undefined);

        expect(component.isVersionDrawingsModalVisible).toEqual(true);
        expect(component.selectedDrawings.length).toEqual(1);
        expect(component.selectedDrawings[0]).toEqual(component.drawings[1]);
      });
    });

    describe('Run AI button', () => {
      it('should not display the button when the feature is disabled', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(false));

        createComponent();

        const runAIButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'runAIForDrawingsMenuButton'
        );

        expect(runAIButton).toBeFalsy();
      });

      it('should display the button when the feature is enabled', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));

        createComponent();

        const runAIButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'runAIForDrawingsMenuButton'
        );

        expect(runAIButton).toBeTruthy();
      });

      it('should trigger the Run AI modal when click button', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));

        createComponent();

        const runAIButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'runAIForDrawingsMenuButton'
        );
        component.isRunAIForSelectedDrawingsShowPopup = false;
        runAIButton.itemClicked(undefined);

        expect(component.isRunAIForSelectedDrawingsShowPopup).toEqual(true);
      });

      it('should disable the button when no drawings are selected', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
        createComponent();

        const runAIButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'runAIForDrawingsMenuButton'
        );

        let expected: boolean;
        runAIButton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.noDigitalDrawingsSelected$.next(true);

        expect(expected).toEqual(true);
      });

      it('should enable the button when drawings are selected', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
        createComponent();

        const runAIButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'runAIForDrawingsMenuButton'
        );

        let expected: boolean;
        runAIButton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.noDigitalDrawingsSelected$.next(true);

        expect(expected).toEqual(true);
      });

      it('should display the tooltip when the button is disabled', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
        createComponent();

        const runAIButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'runAIForDrawingsMenuButton'
        );

        let expected: string;
        runAIButton.tooltipText$.subscribe((showTooltip) => (expected = showTooltip));
        component.noDigitalDrawingsSelected$.next(true);

        expect(expected).toEqual(`${featureScopeName}.runAIOnDrawings.selectFirstDrawing`);
      });

      it('should not display the tooltip when the button is enabled', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
        createComponent();

        const runAIButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'runAIForDrawingsMenuButton'
        );

        let expected: string;
        runAIButton.tooltipText$.subscribe((showTooltip) => (expected = showTooltip));
        component.noDigitalDrawingsSelected$.next(false);

        expect(expected).toBeFalsy();
      });
    });
  });

  describe('download', () => {
    it('should export selected drawings', () => {
      createComponent();
      component.drawings = <any>[
        { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-1'],
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1'];
      fixture.detectChanges();

      component.download();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffApi.exportDrawings).toHaveBeenCalledWith(['drawing-1'], undefined);
    });

    it('should only export digital drawings', () => {
      createComponent();
      component.drawings = [
        { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
        { id: 'drawing-2', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
        { id: 'drawing-3', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
        { id: 'drawing-4', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
      ] as GridRowDrawing[];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-1', 'drawing-2'],
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1', 'drawing-2'];
      fixture.detectChanges();

      component.download();
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.exportDrawings).toHaveBeenCalledWith(['drawing-1'], undefined);
    });

    it('should keep track of export in progress', fakeAsync(() => {
      let resolvePromise;
      const promise = new Promise<void>((resolve) => {
        resolvePromise = resolve;
      });
      (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockImplementation(() => promise);
      drawingsFacade.busy$ = of(false);

      createComponent();
      component.drawings = [
        { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
      ] as GridRowDrawing[];
      component.mepGrid = {
        dxGrid: {
          instance: {
            getSelectedRowKeys: () => ['drawing-1'],
          },
        },
      } as MEPGridComponent;
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1'];
      fixture.detectChanges();

      component.ngOnInit();
      let isBusy = false;
      const sub = component.isBusy$.subscribe((busy) => {
        isBusy = busy;
      });

      try {
        tick();
        expect(isBusy).toBe(false);

        component.download();
        expect(isBusy).toBe(true);

        tick();
        expect(isBusy).toBe(true);

        resolvePromise();
        tick();
        expect(isBusy).toBe(false);
      } finally {
        sub.unsubscribe();
      }
    }));

    it('should log error and reset progress', (done) => {
      (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockImplementation(() => Promise.reject());
      createComponent();
      component.drawings = [
        { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
        { id: 'drawing-2', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
        { id: 'drawing-3', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
        { id: 'drawing-4', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
      ] as GridRowDrawing[];
      component.mepGrid = {
        dxGrid: {
          instance: {
            getSelectedRowKeys: () => ['drawing-1'],
          },
        },
      } as MEPGridComponent;
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1'];
      fixture.detectChanges();

      component.download();

      // asserting after timeout to let the promise reject
      setTimeout(() => {
        expect(toastService.error).toHaveBeenCalledWith('drawings.drawingExportError');
        component.isBusy$.pipe(take(1)).subscribe((isBusy) => {
          expect(isBusy).toBe(false);
          done();
        });
      });
    });
  });

  describe('ngOnInit', () => {
    it('should NOT work with the original drawing', () => {
      // This test is needed so that we ensure the grid is not modifying the immutable state data and causing a break.
      // For e.g. if we want to rename the drawing name clicking on the name, writing the new name and pressing enter
      // or clicking outside the grid. If we are not creating a copy of the state data the page will break
      // and all the functionalities will not work anymore.
      const drawings = Object.freeze([{ name: 'drawing-name' }]) as Drawing[];
      const scales = [{ name: 'scale-name1' }] as Scale[];
      drawingsFacade.currentActiveAndInactiveDrawings$ = of(drawings);
      drawingsFacade.convertingDrawings$ = of([]);
      scalesService.scales$ = of(scales);

      createComponent();

      const hasTheSameReference = component.drawings[0] === drawings[0];
      expect(hasTheSameReference).toEqual(false);
    });

    it('should set the drawingsConvertedCount but not hide the converted progress if not finished', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.drawingsConverted$ = of([
        {
          name: 'drawing-1',
          completedSuccessfully: true,
        },
        {
          name: 'drawing-2',
          completedSuccessfully: true,
        },
      ]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.drawingsConvertedCount = 0;
      component.totalDrawingsBeingConverted = 5;
      component.showConvertedDrawingsProgress = true;
      component.showDrawingConversionSummary = false;

      component.ngOnInit();

      expect(component.drawingsConvertedCount).toEqual(2);
      expect(component.showConvertedDrawingsProgress).toBeTrue();
      expect(component.showDrawingConversionSummary).toBeFalse();
    });

    it('should set the drawingsConvertedCount but not hide the converted progress if total drawings being converted is 0', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.drawingsConverted$ = of([]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.drawingsConvertedCount = 5;
      component.totalDrawingsBeingConverted = 0;
      component.showConvertedDrawingsProgress = true;
      component.showDrawingConversionSummary = false;

      component.ngOnInit();

      expect(component.drawingsConvertedCount).toEqual(0);
      expect(component.showConvertedDrawingsProgress).toBeTrue();
      expect(component.showDrawingConversionSummary).toBeFalse();
    });

    it('should hide the converted progress toolbar item when finished and show an error success toast if all drawings didnt complete successfully', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);

      drawingFacade.drawingsConverted$ = of([
        {
          name: 'drawing-1',
          completedSuccessfully: true,
        },
        {
          name: 'drawing-2',
          completedSuccessfully: false,
        },
      ]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.drawingsConvertedCount = 0;
      component.totalDrawingsBeingConverted = 2;
      component.showConvertedDrawingsProgress = true;

      component.ngOnInit();

      expect(component.showConvertedDrawingsProgress).toBeFalse();
      expect(toastService.error).toHaveBeenCalledWith('1 drawingsFeature.drawings.drawingsFailedConversion');
    });

    it('should hide the converted progress toolbar item when finished and show a success toast if all completed successfully ', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);

      drawingFacade.drawingsConverted$ = of([
        {
          name: 'drawing-1',
          completedSuccessfully: true,
        },
        {
          name: 'drawing-2',
          completedSuccessfully: true,
        },
      ]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.drawingsConvertedCount = 0;
      component.totalDrawingsBeingConverted = 2;
      component.showConvertedDrawingsProgress = true;

      component.ngOnInit();

      expect(component.showConvertedDrawingsProgress).toBeFalse();
      expect(toastService.success).toHaveBeenCalledWith('2 drawingsFeature.drawings.drawingsSuccessfullyConverted');
    });

    it('should set the totalDrawingsBeingConverted count and show the converted progress if total drawings > 0', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.totalDrawingsToConvert$ = of(20);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.totalDrawingsBeingConverted = 0;
      component.showConvertedDrawingsProgress = false;
      component.showDrawingConversionSummary = true;

      component.ngOnInit();

      expect(component.totalDrawingsBeingConverted).toEqual(20);
      expect(component.showConvertedDrawingsProgress).toBeTrue();
      expect(component.showDrawingConversionSummary).toBeFalse();
    });

    it('should set the totalDrawingsBeingConverted count and hide the converted progress if total drawings = 0', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.totalDrawingsToConvert$ = of(0);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.totalDrawingsBeingConverted = 5;
      component.showConvertedDrawingsProgress = false;
      component.showDrawingConversionSummary = true;

      component.ngOnInit();

      expect(component.totalDrawingsBeingConverted).toEqual(0);
      expect(component.showConvertedDrawingsProgress).toBeFalse();
    });

    it('should set the totalDrawingsBeingConverted count and show the summary if there are drawingConversionResults failures and total drawings = 0', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.totalDrawingsToConvert$ = of(0);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.totalDrawingsBeingConverted = 0;
      component.showConvertedDrawingsProgress = false;
      component.showDrawingConversionSummary = false;
      component.drawingRecentlyFailedConversionResults = [{ name: 'drawing-1', completedSuccessfully: false }];

      component.ngOnInit();

      expect(component.totalDrawingsBeingConverted).toEqual(0);
      expect(component.showConvertedDrawingsProgress).toBeFalse();
      expect(component.showDrawingConversionSummary).toBeTrue();
    });

    it('should set the totalDrawingsBeingConverted count and show the summary if there are drawingConversionResults successes and total drawings = 0', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.totalDrawingsToConvert$ = of(0);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.totalDrawingsBeingConverted = 0;
      component.showConvertedDrawingsProgress = false;
      component.showDrawingConversionSummary = false;
      component.showDrawingConversionSummarySuccess = true;
      component.drawingConversionResults = [{ name: 'drawing-1', completedSuccessfully: true }];

      component.ngOnInit();

      expect(component.totalDrawingsBeingConverted).toEqual(0);
      expect(component.showConvertedDrawingsProgress).toBeFalse();
      expect(component.showDrawingConversionSummary).toBeTrue();
    });

    it('should set the totalDrawingsBeingConverted count and NOT show the summary if completed when user has navigated away', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.totalDrawingsToConvert$ = of(0);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      component.totalDrawingsBeingConverted = 0;
      component.showConvertedDrawingsProgress = false;
      component.showDrawingConversionSummary = false;
      component.drawingConversionResults = [{ name: 'drawing-1', completedSuccessfully: true }];
      component.showDrawingConversionSummarySuccess = false;

      component.ngOnInit();

      expect(component.totalDrawingsBeingConverted).toEqual(0);
      expect(component.showConvertedDrawingsProgress).toBeFalse();
      expect(component.showDrawingConversionSummary).toBeFalse();
    });

    it('should set hasPendingAIDetection = true if there are automated searches in pending', () => {
      const drawings: Drawing[] = [{ id: 'drawing-1', pngPath: 'drawing-url-1' } as Drawing];
      const pendingAIDetections: AIDetectionStatus[] = [{ drawingUrl: 'drawing-url-1', categories: ['category-1'] }];

      createComponent();

      const result = component.createGridRowDrawings(drawings, [], pendingAIDetections);

      expect(result[0].hasPendingAIDetection).toBe(true);
      expect(result[0].hasDoneAIDetection).toBe(false);
    });

    it('should set hasDoneAIDetection = true if there are automated searches done', () => {
      const drawings: Drawing[] = [{ id: 'drawing-1', pngPath: 'drawing-url-1' } as Drawing];
      const doneAIDetections: AIDetectionStatus[] = [{ drawingUrl: 'drawing-url-1', categories: ['category-1'] }];

      createComponent();

      const result = component.createGridRowDrawings(drawings, doneAIDetections, []);

      expect(result[0].hasPendingAIDetection).toBe(false);
      expect(result[0].hasDoneAIDetection).toBe(true);
    });
    describe('reloadAIDetectionsStatus()', () => {
      it('should not start polling to reload the AI detections status if are no drawings in grid', fakeAsync(() => {
        createComponent();

        component.createGridRowDrawings([], [], []);

        tick(AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS);

        expect(autocountApi.loadDoneAIDetectionsForEstimate).not.toHaveBeenCalled();
      }));

      it('should not start polling to reload the AI detections status if are no automated searches in pending', fakeAsync(() => {
        createComponent();

        component.createGridRowDrawings([{ id: 'drawing-1', pngPath: 'drawing-url-1' } as Drawing], [], []);

        tick(AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS);

        expect(autocountApi.loadDoneAIDetectionsForEstimate).not.toHaveBeenCalled();
      }));

      it('should start polling to reload the AI detections status if are automated searches in pending', fakeAsync(() => {
        const estimateId = 'estimate-id';

        createComponent();

        component.createGridRowDrawings(
          [{ id: 'drawing-1', pngPath: 'drawing-url-1', estimateId } as Drawing],
          [],
          [{ drawingUrl: 'drawing-url-1', categories: ['category-1'] }]
        );

        tick(AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS);

        expect(autocountApi.loadDoneAIDetectionsForEstimate).toHaveBeenCalledExactlyOnceWith(estimateId);
      }));
    });
  });

  describe('toggleAddDrawingModal', () => {
    it('should show the Add Drawings modal', () => {
      createComponent();
      component.isAddDrawingsModalVisible = false;

      component.toggleAddDrawingModal();

      expect(component.isAddDrawingsModalVisible).toEqual(true);
    });

    it('should NOT show the Add Drawings modal', () => {
      createComponent();
      component.isAddDrawingsModalVisible = true;

      component.toggleAddDrawingModal();

      expect(component.isAddDrawingsModalVisible).toEqual(false);
    });
  });

  describe('closeVersionDrawingsModal', () => {
    it('should hide the Version Drawings modal', () => {
      createComponent();
      component.isVersionDrawingsModalVisible = true;

      component.closeVersionDrawingsModal();

      expect(component.isVersionDrawingsModalVisible).toEqual(false);
    });
  });

  describe('continueToVersionDrawingsLinkModal', () => {
    it('should hide the Version Drawings modal and open the Link modal and set the selectedDrawingsForLinking to the value passed in', () => {
      createComponent();
      component.isVersionDrawingsModalVisible = true;
      component.isVersionDrawingsLinkModalVisible = false;

      component.continueToVersionDrawingsLinkModal([<any>{ id: 'drawing-1' }]);

      expect(component.isVersionDrawingsModalVisible).toEqual(false);
      expect(component.isVersionDrawingsLinkModalVisible).toEqual(true);
      expect(component.selectedDrawingsForLinking).toEqual([<any>{ id: 'drawing-1' }]);
    });
  });

  describe('closeVersionDrawingsLinkModal', () => {
    it('should hide the Version Drawings Link modal', () => {
      createComponent();
      component.isVersionDrawingsLinkModalVisible = true;

      component.closeVersionDrawingsLinkModal();

      expect(component.isVersionDrawingsLinkModalVisible).toEqual(false);
    });
  });

  describe('ngOnInit', () => {
    it('should call drawingsFacade.drawingsPageInitialized with the selected estimate ID', () => {
      const mockEstimateId = 'mock-estimate-id';
      const drawingFacade = TestBed.inject(DrawingsFacade);
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(drawingFacade, 'drawingsPageInitialized');
      estimatesApi.selectedEstimate$ = of({ id: mockEstimateId } as Estimate);
      createComponent();
      fixture.detectChanges();

      expect(drawingsFacade.drawingsPageInitialized).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.drawingsPageInitialized).toHaveBeenCalledWith(mockEstimateId);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call resetTotalDrawingsToConvert', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingFacade, 'resetTotalDrawingsToConvert');
      createComponent();

      component.ngOnDestroy();

      expect(drawingFacade.resetTotalDrawingsToConvert).toHaveBeenCalled();
    });

    it('should call drawingsFacade.drawingsPageDestroyed with the selected estimate ID', () => {
      const mockEstimateId = 'mock-estimate-id';
      const drawingFacade = TestBed.inject(DrawingsFacade);
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(drawingFacade, 'drawingsPageDestroyed');
      estimatesApi.selectedEstimate$ = of({ id: mockEstimateId } as Estimate);
      createComponent();
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(drawingsFacade.drawingsPageDestroyed).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.drawingsPageDestroyed).toHaveBeenCalledWith(mockEstimateId);
    });
  });

  describe('estimateHasProjectId', () => {
    it('should be true when estimate has projectId', () => {
      const estimate = { projectId: '123' } as Estimate;
      estimatesApi.selectedEstimate$ = of(estimate);

      createComponent();

      component.ngOnInit();

      expect(component.estimateHasProjectId).toBe(true);
    });

    it('should be false when estimate does not have projectId', () => {
      const estimate = { projectId: NO_PROJECT } as Estimate;
      estimatesApi.selectedEstimate$ = of(estimate);

      createComponent();

      component.ngOnInit();

      expect(component.estimateHasProjectId).toBe(false);
    });
  });

  describe('versionDrawingsFacade.requestsInProgress$', () => {
    it('should set isProgressDialogVisible to false if all requests in progress have completed and call showDrawingVersioningResults', () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      versionDrawingsFacade.requestsInProgress$ = of(<any>[
        {
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);
      createComponent();
      component.isProgressDialogVisible = true;
      jest.spyOn(component, 'showDrawingVersioningResults').mockReturnValue();

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.isProgressDialogVisible).toEqual(false);
      expect(component.showDrawingVersioningResults).toHaveBeenCalledWith(<any>[
        {
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);
    });

    it('should set isProgressDialogVisible to false if there are no requests but not call showDrawingVersioningResults', () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      versionDrawingsFacade.requestsInProgress$ = of(<any>[]);
      createComponent();
      component.isProgressDialogVisible = true;
      jest.spyOn(component, 'showDrawingVersioningResults').mockReturnValue();

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.isProgressDialogVisible).toEqual(false);
      expect(component.showDrawingVersioningResults).not.toHaveBeenCalled();
    });

    it('should not set isProgressDialogVisible to false if all requests in progress have not completed', () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      versionDrawingsFacade.requestsInProgress$ = of(<any>[
        {
          status: null,
        },
      ]);
      createComponent();
      component.isProgressDialogVisible = true;
      jest.spyOn(component, 'showDrawingVersioningResults').mockReturnValue();

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.isProgressDialogVisible).toEqual(true);
      expect(component.showDrawingVersioningResults).not.toHaveBeenCalled();
    });

    it('should update the progress dialog text to show the latest progress when a request completes and not all requests in progress have completed', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      versionDrawingsFacade.requestsInProgress$ = of(<any>[
        {
          status: null,
        },
        {
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
        {
          status: VersionDrawingRequestStatus.Failed,
        },
      ]);
      createComponent();
      component.progressText = '';

      component.ngOnInit();
      fixture.detectChanges();
      expect(translocoService.translate).toHaveBeenCalledWith(
        'drawingsFeature.batchDrawingVersioning.progressDialogText',
        {
          requestsCompleted: 2,
          totalRequests: 3,
        }
      );
    });

    it('should change the progress dialog text to show cancel message when cancel in progress', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      versionDrawingsFacade.requestsInProgress$ = of(<any>[
        {
          status: null,
        },
        {
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
        {
          status: VersionDrawingRequestStatus.Failed,
        },
      ]);
      createComponent();
      component.progressText = '';
      component.cancellingInProgress = true;

      component.ngOnInit();
      fixture.detectChanges();
      expect(translocoService.translate).toHaveBeenCalledWith(
        'drawingsFeature.batchDrawingVersioning.cancelDialogText',
        {
          requestsCompleted: 2,
          totalRequests: 3,
        }
      );
    });
  });

  describe('showDrawingVersioningResults', () => {
    it(`should set the total successes, refresh the drawings list, show a success snackbar and clear the requestsInProgress
      if all requests completed successfully`, () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'refreshDrawings');
      createComponent();
      fixture.detectChanges();
      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).toBeNull();
      expect(component.drawingVersioningSuccessSnackbarConfig).toBeNull();

      component.failuresDialogVisible = false;
      component.selectedEstimateId = 'estimate-id';

      component.showDrawingVersioningResults(<any>[
        {
          originalDrawingId: '1234',
          originalDrawingName: 'current_drawing_1',
          revisedDrawingId: '567',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
        {
          originalDrawingId: '5678',
          originalDrawingName: 'current_drawing_2',
          revisedDrawingId: '91011',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);

      fixture.detectChanges();

      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).not.toBeNull();
      expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('estimate-id');
      expect(component.failuresDialogVisible).toEqual(false);
      expect(component.drawingVersioningSuccessSnackbarConfig).toEqual({
        id: 'drawingVersioningSuccess',
        content: 'drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess',
        type: 'snack-success',
        icon: '',
        showCloseBtn: true,
      });
    });

    it(`should show the failures dialog with the list of failures and refresh the drawings but still clear the requestsInProgress
      if all requests didnt complete successfully`, () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'refreshDrawings');
      createComponent();
      component.failuresDialogVisible = false;
      component.selectedEstimateId = 'estimate-id';

      component.showDrawingVersioningResults(<any>[
        {
          originalDrawingId: '1234',
          originalDrawingName: 'current_drawing_1',
          revisedDrawingId: '567',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.Failed,
        },
        {
          originalDrawingId: '5678',
          originalDrawingName: 'current_drawing_2',
          revisedDrawingId: '91011',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);

      expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('estimate-id');
      expect(component.failuresDialogVisible).toEqual(true);
      expect(component.isProgressDialogVisible).toEqual(false);
    });

    it(`should set the drawingVersioningResults to an object containing both successes and failures`, () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'refreshDrawings');
      createComponent();
      component.failuresDialogVisible = false;
      component.selectedEstimateId = 'estimate-id';

      component.showDrawingVersioningResults(<any>[
        {
          correlationId: 'cor_1234',
          originalDrawingId: '1234',
          originalDrawingName: 'current_drawing_1',
          revisedDrawingId: '567',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.Failed,
        },
        {
          correlationId: 'cor_5678',
          originalDrawingId: '5678',
          originalDrawingName: 'current_drawing_2',
          revisedDrawingId: '91011',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);

      expect(component.failuresDialogVisible).toEqual(true);
      expect(component.drawingVersioningResults).toEqual({
        totalSuccesses: 1,
        totalFailures: 1,
        failures: [
          {
            correlationId: 'cor_1234',
            originalDrawingId: '1234',
            originalDrawingName: 'current_drawing_1',
            revisedDrawingId: '567',
            estimateId: 'estimate-id',
          },
        ],
      });
    });
  });

  describe('onCloseFailuresDialog', () => {
    it('should set the failuresDialogVisible to false ', () => {
      createComponent();
      component.failuresDialogVisible = true;

      component.onCloseFailuresDialog();

      expect(component.failuresDialogVisible).toEqual(false);
    });
  });

  describe('onCancelDrawingVersioning', () => {
    it(`should update the progress text to show that the process is being cancelled and call orchestrateCopyAnnotationsToNewDrawingsCancelled
      with a list of the items still to cancel and then close the subscription`, () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotationsToNewDrawingsCancelled');
      createComponent();
      component.isProgressDialogVisible = true;
      jest.spyOn(component.cancelStarted$, 'next');
      component.selectedEstimateId = 'estimate-id';

      versionDrawingsFacade.requestsInProgress$ = of(<any>[
        {
          correlationId: '1234',
          status: null,
        },
        {
          correlationId: '5678',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
        {
          correlationId: '9101112',
          status: VersionDrawingRequestStatus.Cancelled,
        },
      ]);

      component.onCancelDrawingVersioning();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'drawingsFeature.batchDrawingVersioning.cancelDialogText',
        {
          requestsCompleted: 2,
          totalRequests: 3,
        }
      );

      expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled).toHaveBeenCalledWith(
        ['1234'],
        'estimate-id'
      );
      expect(component.cancellingInProgress).toEqual(true);
      expect(component.isProgressDialogVisible).toEqual(true);
      expect(component.cancelStarted$.next).toHaveBeenCalled();
    });

    it(`should update the progress text to show that the process is being cancelled but not call orchestrateCopyAnnotationsToNewDrawingsCancelled
      with a list of the items still to cancel and not close the subscription if the requests are not yet in state`, () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotationsToNewDrawingsCancelled');
      createComponent();
      component.isProgressDialogVisible = true;
      jest.spyOn(component.cancelStarted$, 'next');
      component.selectedEstimateId = 'estimate-id';

      versionDrawingsFacade.requestsInProgress$ = of(<any>[]);

      component.onCancelDrawingVersioning();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'drawingsFeature.batchDrawingVersioning.cancelDialogText',
        {
          requestsCompleted: 0,
          totalRequests: 0,
        }
      );

      expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled).not.toHaveBeenCalled();
      expect(component.cancellingInProgress).toEqual(true);
      expect(component.isProgressDialogVisible).toEqual(true);
      expect(component.cancelStarted$.next).not.toHaveBeenCalled();
    });
  });

  describe('drawingVersioningSuccessCloseClicked', () => {
    it('should hide the success snack bar ', () => {
      createComponent();
      component.drawingVersioningSuccessSnackbarConfig = {
        id: 'drawingVersioningSuccess',
        content: 'drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess',
        type: 'snack-success',
        icon: '',
        showCloseBtn: true,
      };

      fixture.detectChanges();
      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).not.toBeNull();

      component.drawingVersioningSuccessCloseClicked();
      fixture.detectChanges();
      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).toBeNull();
      expect(component.drawingVersioningSuccessSnackbarConfig).toBeNull();
    });
  });

  describe('copyAnnotationsToNewVersions', () => {
    it('should close the version drawings link modal, hide the success snackbar and show the progress dialog with the 0 of total requests', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      createComponent();
      component.isProgressDialogVisible = false;
      component.isVersionDrawingsLinkModalVisible = true;
      component.cancellingInProgress = true;
      component.drawingVersioningSuccessSnackbarConfig = {
        id: 'drawingVersioningSuccess',
        content: 'drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess',
        type: 'snack-success',
        icon: '',
        showCloseBtn: true,
      };
      component.progressText = '';

      component.onCopyAnnotationsToNewVersions(10);

      expect(component.isVersionDrawingsLinkModalVisible).toEqual(false);
      expect(component.isProgressDialogVisible).toEqual(true);
      expect(component.cancellingInProgress).toEqual(false);
      expect(component.drawingVersioningSuccessSnackbarConfig).toBeNull();
      expect(component.progressText).toEqual('drawingsFeature.batchDrawingVersioning.progressDialogText');
      expect(translocoService.translate).toHaveBeenCalledWith(
        'drawingsFeature.batchDrawingVersioning.progressDialogText',
        {
          requestsCompleted: 0,
          totalRequests: 10,
        }
      );
    });
  });

  describe('onTogglePopover', () => {
    it('should set isConversionPopoverVisible to false if hideEvent is true', () => {
      createComponent();
      component.isConversionPopoverVisible = true;
      component.drawingRecentlyFailedConversionResults = [{ name: 'drawing-1', completedSuccessfully: false }];

      component.onTogglePopover(true);

      expect(component.isConversionPopoverVisible).toEqual(false);
    });

    it('should set isConversionPopoverVisible to inverted value', () => {
      createComponent();
      component.isConversionPopoverVisible = false;
      component.drawingRecentlyFailedConversionResults = [{ name: 'drawing-1', completedSuccessfully: false }];

      component.onTogglePopover();

      expect(component.isConversionPopoverVisible).toEqual(true);
    });
  });

  describe('dismissFailedConversionSummary', () => {
    it('should call dismissFailedConversionSummary and set isConversionPopoverVisible to false', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const dismissFailedConversionSummarySpy = jest.spyOn(drawingsFacade, 'dismissFailedConversionSummary');
      createComponent();
      component.isConversionPopoverVisible = true;

      component.dismissFailedConversionSummary();

      expect(dismissFailedConversionSummarySpy).toHaveBeenCalled();
      expect(component.isConversionPopoverVisible).toEqual(false);
    });
  });

  // describe('isBusy$ state', () => {
  //   beforeEach(() => {
  //     drawingsFacade.busy$ = of(false);
  //     drawingsFacade.isScaleChangeInProgress$.next(false);
  //   });

  //   it('should be true when isScaleChangeInProgress$ is true', (done) => {
  //     drawingsFacade.isScaleChangeInProgress$ = new BehaviorSubject(true);
  //     drawingsFacade.showSpinnerDuringScaleChange = true;

  //     createComponent();

  //     component.isBusy$.pipe(take(1)).subscribe({
  //       next: (isBusy) => {
  //         expect(isBusy).toBe(true);
  //         done();
  //       },
  //       error: (err) => {
  //         fail('Should not error: ' + err);
  //         done();
  //       },
  //     });
  //   });

  //   it('should be false when all observables are false', (done) => {
  //     drawingsFacade.busy$ = of(false);
  //     drawingsFacade.isScaleChangeInProgress$ = new BehaviorSubject(false);

  //     createComponent();
  //     component['isExportInProgress$'].next(false);

  //     component.isBusy$.pipe(take(1)).subscribe({
  //       next: (isBusy) => {
  //         expect(isBusy).toBe(false);
  //         done();
  //       },
  //       error: (err) => {
  //         fail('Should not error: ' + err);
  //         done();
  //       },
  //     });
  //   });

  //   it('should be true when busy$ is true regardless of isScaleChangeInProgress', (done) => {
  //     drawingsFacade.busy$ = of(true);
  //     drawingsFacade.isScaleChangeInProgress$ = new BehaviorSubject(false);

  //     createComponent();

  //     component.isBusy$.pipe(take(1)).subscribe({
  //       next: (isBusy) => {
  //         expect(isBusy).toBe(true);
  //         done();
  //       },
  //       error: (err) => {
  //         fail('Should not error: ' + err);
  //         done();
  //       },
  //     });
  //   });

  //   it('should be true when isExportInProgress$ is true regardless of isScaleChangeInProgress', (done) => {
  //     drawingsFacade.busy$ = of(false);
  //     drawingsFacade.isScaleChangeInProgress$ = new BehaviorSubject(false);

  //     createComponent();
  //     component['isExportInProgress$'].next(true);

  //     component.isBusy$.pipe(take(1)).subscribe({
  //       next: (isBusy) => {
  //         expect(isBusy).toBe(true);
  //         done();
  //       },
  //       error: (err) => {
  //         fail('Should not error: ' + err);
  //         done();
  //       },
  //     });
  //   });

  //   it('should combine multiple busy states correctly', (done) => {
  //     drawingsFacade.busy$ = of(true);
  //     drawingsFacade.isScaleChangeInProgress$ = new BehaviorSubject(true);

  //     createComponent();

  //     component['isExportInProgress$'].next(true);

  //     component.isBusy$.pipe(take(1)).subscribe({
  //       next: (isBusy) => {
  //         expect(isBusy).toBe(true);
  //         done();
  //       },
  //       error: (err) => {
  //         fail('Should not error: ' + err);
  //         done();
  //       },
  //     });
  //   });
  // });
});
