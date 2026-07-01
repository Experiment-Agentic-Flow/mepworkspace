import { signal, WritableSignal } from '@angular/core';
import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands, DrawingsConfigService, DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import {
  ConnectFileOrFolderItem,
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingsSelectionOptions,
  Legend,
  RunScaleDetectionOption,
  StatusType,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_PROJECT, Project } from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of, Subject } from 'rxjs';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import {
  clearSelectedDrawing,
  convertDrawings,
  deleteDrawing,
  deleteDrawingOverlay,
  deleteDrawings,
  dismissFailedConversionSummary,
  editDrawingMatrix,
  editDrawingNameAndNumber,
  editDrawingRotation,
  editDrawingScale,
  editDrawingStatus,
  editMultipleDrawingsScale,
  getDrawingOverlays,
  getDrawingsWithAnnotations,
  loadDrawings,
  nextDrawing,
  patchDrawing,
  previousDrawing,
  realignDrawingOverlay,
  refreshDrawings,
  replaceDrawingOverlay,
  resetDrawingsConverted,
  resetTotalDrawingsToConvert,
  restoreDrawing,
  saveAndSwapDrawingOverlay,
  saveCalibratedDrawingScale,
  saveDocumentToConvert,
  saveDrawingOverlay,
  saveLegend,
  scaleChange,
  selectDrawing,
  selectDrawingIds,
  selectNextSelectedDrawing,
  selectPreviouslySelectedDrawing,
  setCurrentDrawingsSelection,
  setDrawingsAutoRenameCheckbox,
  setDrawingsListFilterText,
  setRenameDrawingContext,
  setScaleDetectionVerified,
  sortDrawings,
  updateDrawingOverlay,
} from './drawings.actions';
import { AddDrawingsMode, DrawingsFacade } from './drawings.facade';
import { drawingsQuery } from './drawings.selectors';
import { FeatureFlags } from '../../../../drawings-flags';

describe('DrawingsFacade', () => {
  let actions$: Subject<any>;
  let featureFlagsApi: FeatureFlagsApi;
  let trimbleConversionService: TrimbleConversionService;
  let estimatesApi: EstimatesApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let drawingsConfigService: Partial<DrawingsConfigService>;
  let projectsApi: ProjectsApi;
  let config: { enableTrimbleConnectProjects$: Observable<boolean> };
  let selectedEstimateSignal: WritableSignal<Estimate>;
  let selectedProjectSignal: WritableSignal<Project>;

  beforeEach(() => {
    actions$ = new Subject<any>();

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('estimate-id-1'),
      selectedEstimate$: of({ measurementSystem: MeasurementSystem.UsScale } as Estimate),
      selectedEstimate: (selectedEstimateSignal = signal(undefined as unknown as Estimate)),
    });

    trimbleConversionService = MockService(TrimbleConversionService);

    drawingsConfigService = {
      showSpinnerDuringScaleChange: signal(true),
    };

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiScales: signal(false),
      aiRename: signal(false),
    });

    projectsApi = MockService(ProjectsApi, {
      selectedProject: (selectedProjectSignal = signal(undefined as unknown as Project)),
    });

    config = {
      enableTrimbleConnectProjects$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        provideMockStore({ selectors: [{ selector: drawingsQuery.getBusy, value: false }] }),
        provideMockActions(() => actions$),
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: TrimbleConversionService, useValue: trimbleConversionService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: DrawingsConfigService, useValue: drawingsConfigService },
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: SHARED_ESTIMATING_DRAWINGS_CONFIG, useValue: config },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('drawingsRealigned$', () => {
    it('should provide the drawings realigned boolean from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getDrawingsRealigned, true);

      const subject = TestBed.inject(DrawingsFacade);

      let drawingsRealignedResult;
      subject.drawingsRealigned$.subscribe((drawingsRealigned) => (drawingsRealignedResult = drawingsRealigned));

      expect(drawingsRealignedResult).toEqual(true);
    });
  });

  describe('selectedId$', () => {
    it('should provide the selected drawingId from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getSelectedId, '123');

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.selectedId$.subscribe((id) => emits.push(id));
      expect(emits[0]).toEqual('123');
    });
  });

  describe('totalDrawingsToConvert$', () => {
    it('should provide the total number of drawings being converted', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getTotalDrawingsToConvert, 15);

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.totalDrawingsToConvert$.subscribe((total) => emits.push(total));
      expect(emits[0]).toEqual(15);
    });
  });

  describe('drawingsConverted$', () => {
    it('should provide the number of drawings converted', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getDrawingsConverted, [
        {
          name: 'drawing-1',
          completedSuccessfully: false,
        },
        {
          name: 'drawing-id-7',
          completedSuccessfully: false,
        },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.drawingsConverted$.subscribe((total) => emits.push(total));
      expect(emits[0]).toEqual([
        {
          name: 'drawing-1',
          completedSuccessfully: false,
        },
        {
          name: 'drawing-id-7',
          completedSuccessfully: false,
        },
      ]);
    });
  });

  describe('convertingDrawings$', () => {
    it('should provide a list of drawings being converted for the current estimate', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getConvertingDrawings, <any>[
        { estimateId: 'estimate-id-1' },
        { estimateId: 'estimate-id-2' },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      let converted;
      subject.convertingDrawings$.subscribe((drawings) => (converted = drawings));
      expect(converted).toEqual(<any>[{ estimateId: 'estimate-id-1' }]);
    });

    it('should return an empty list of drawings being converted for the current estimate if not available', fakeAsync(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getConvertingDrawings, null);

      const subject = TestBed.inject(DrawingsFacade);

      let converted;
      subject.convertingDrawings$.subscribe((drawings) => (converted = drawings));
      flush();
      expect(converted).toEqual(<any>[]);
    }));
  });

  describe('allActiveDrawings$', () => {
    it('should provide drawings list from state for the currently selected estimate', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, <any>[
        { id: 'id1', estimateId: 'estimate-id-1' },
        { id: 'id2', estimateId: 'estimate-id-2' },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits: Drawing[][] = [];
      subject.allActiveDrawings$.subscribe((drawings) => emits.push(drawings));
      expect(emits[0].length).toEqual(1);
      expect(emits[0]).toEqual(<Drawing[]>[{ id: 'id1', estimateId: 'estimate-id-1' }]);
    });

    it('should re-emit with the correct drawings when switching jobs (selectedEstimateId$ changes)', () => {
      const selectedEstimateId$ = new BehaviorSubject<string>('job-a');
      TestBed.overrideProvider(EstimatesApi, {
        useValue: MockService(EstimatesApi, { selectedEstimateId$ }),
      });

      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, <Drawing[]>[{ id: 'id1', estimateId: 'job-a' }]);

      const subject = TestBed.inject(DrawingsFacade);
      const emits: Drawing[][] = [];

      subject.allActiveDrawings$.subscribe((drawings) => emits.push(drawings));
      expect(emits[0]).toEqual(<Drawing[]>[{ id: 'id1', estimateId: 'job-a' }]);

      // drawings for job-b, but selectedEstimateId is still job-a
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, <Drawing[]>[{ id: 'id2', estimateId: 'job-b' }]);
      store.refreshState();
      expect(emits[1]).toEqual(<Drawing[]>[]);

      selectedEstimateId$.next('job-b');
      expect(emits[2]).toEqual(<Drawing[]>[{ id: 'id2', estimateId: 'job-b' }]);
    });
  });

  describe('allActiveAndInactiveDrawings$', () => {
    it('should provide drawings list from state for the currently selected estimate versions', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveAndInactiveDrawings, <any>[
        { id: 'id1', estimateId: 'estimate-id-1' },
        { id: 'id2', estimateId: 'estimate-id-2' },
        { id: 'id3', estimateId: 'estimate-id-1', activeVersionId: 'id1' },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits: Drawing[][] = [];
      subject.allActiveAndInactiveDrawings$.subscribe((drawings) => emits.push(drawings));
      expect(emits[0].length).toEqual(2);
      expect(emits[0]).toEqual(<Drawing[]>[
        { id: 'id1', estimateId: 'estimate-id-1' },
        { id: 'id3', estimateId: 'estimate-id-1', activeVersionId: 'id1' },
      ]);
    });
  });

  describe('currentActiveDrawings$', () => {
    it('should provide drawings list from state ', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getCurrentActiveDrawings, <any>[
        { id: 'id1', estimateId: 'estimate-id-1' },
        { id: 'id2', estimateId: 'estimate-id-2' },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits: Drawing[][] = [];
      subject.currentActiveDrawings$.subscribe((drawings) => emits.push(drawings));
      expect(emits[0].length).toEqual(2);
      expect(emits[0][0]).toEqual(<Drawing>{ id: 'id1', estimateId: 'estimate-id-1' });
      expect(emits[0][1]).toEqual(<Drawing>{ id: 'id2', estimateId: 'estimate-id-2' });
    });
  });

  describe('currentDrawingsIncludeCurrentVersions$', () => {
    it('should provide drawings list from state versions', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getCurrentActiveAndInactiveDrawings, <any>[
        { id: 'id1', estimateId: 'estimate-id-1' },
        { id: 'id3', estimateId: 'estimate-id-1', activeVersionId: 'id1' },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits: Drawing[][] = [];
      subject.currentActiveAndInactiveDrawings$.subscribe((drawings) => emits.push(drawings));
      expect(emits[0].length).toEqual(2);
      expect(emits[0][0]).toEqual(<Drawing>{ id: 'id1', estimateId: 'estimate-id-1' });
      expect(emits[0][1]).toEqual(<Drawing>{ id: 'id3', estimateId: 'estimate-id-1', activeVersionId: 'id1' });
    });
  });

  describe('isLoadDrawingsWithAnnotationsSuccess$', () => {
    it('should provide the success status of the process to fetch drawings with annotations', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getLoadDrawingsWithAnnotationsSuccess, true);

      const subject = TestBed.inject(DrawingsFacade);

      let result;
      subject.isLoadDrawingsWithAnnotationsSuccess$.subscribe((complete) => (result = complete));

      expect(result).toEqual(true);
    });
  });

  describe('drawingsListFilterText$', () => {
    it('should provide the filter text for drawings list', (done) => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getDrawingsListFilterText, 'searchText');

      const subject = TestBed.inject(DrawingsFacade);

      subject.drawingsListFilterText$.subscribe((text) => {
        expect(text).toEqual('searchText');
        done();
      });
    });
  });

  describe('selectedDigitalDrawings', () => {
    it('should only include selected drawings that have an image or PNG path', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, [
        { id: 'digital-1', estimateId: 'estimate-id-1', pngPath: 'drawing.png' },
        { id: 'image-1', estimateId: 'estimate-id-1', imagePath: 'image.png' },
        { id: 'physical-1', estimateId: 'estimate-id-1' },
      ] as Drawing[]);
      store.overrideSelector(drawingsQuery.getSelectedDrawingIds, new Set(['digital-1', 'image-1', 'physical-1']));

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.selectedDigitalDrawings().map((d) => d.id)).toEqual(['digital-1', 'image-1']);
    });
  });

  describe('noDrawings', () => {
    it('should be true when there are no drawings with an id', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, [
        { id: null, estimateId: 'estimate-id-1' },
      ] as Drawing[]);

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.noDrawings()).toBe(true);
    });

    it('should be false when at least one drawing has an id', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, [
        { id: 'drawing-1', estimateId: 'estimate-id-1' },
      ] as Drawing[]);

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.noDrawings()).toBe(false);
    });
  });

  describe('addDrawingsMode', () => {
    it('should be UploadDrawings when trimble connect projects are disabled', () => {
      config.enableTrimbleConnectProjects$ = of(false);

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.addDrawingsMode()).toBe(AddDrawingsMode.UploadDrawings);
    });

    it('should be AddDrawingsWithoutConnect when the estimate has no project', () => {
      config.enableTrimbleConnectProjects$ = of(true);
      selectedEstimateSignal.set({ projectId: NO_PROJECT } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.addDrawingsMode()).toBe(AddDrawingsMode.AddDrawingsWithoutConnect);
    });

    it('should be RequestProjectAccess when the estimate has a project but no project is selected', () => {
      config.enableTrimbleConnectProjects$ = of(true);
      selectedEstimateSignal.set({ projectId: 'project-1' } as Estimate);
      selectedProjectSignal.set(undefined as unknown as Project);

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.addDrawingsMode()).toBe(AddDrawingsMode.RequestProjectAccess);
    });

    it('should be AddDrawings when the estimate has a project and a project is selected', () => {
      config.enableTrimbleConnectProjects$ = of(true);
      selectedEstimateSignal.set({ projectId: 'project-1' } as Estimate);
      selectedProjectSignal.set({ id: 'project-1' } as Project);

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.addDrawingsMode()).toBe(AddDrawingsMode.AddDrawings);
    });
  });

  describe('patchDrawing', () => {
    it('should dispatch a patch drawing action with the drawing id and patch', () => {
      const mockStore = TestBed.inject(MockStore);
      mockStore.dispatch = jest.fn();
      const subject = TestBed.inject(DrawingsFacade);

      subject.patchDrawing('drawing-1', { name: 'New name' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        patchDrawing({ drawingId: 'drawing-1', patch: { name: 'New name' } })
      );
    });
  });

  describe('LoadAll', () => {
    it('should dispatch a load drawings action for the specified estimate id', () => {
      const mockStore = TestBed.inject(MockStore);
      const estimateId = 'estimate-id-1';
      mockStore.overrideSelector(drawingsQuery.getAllActiveDrawings, [
        {
          estimateId,
        } as Drawing,
      ]);
      mockStore.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(DrawingsFacade);

      subject.loadAll(estimateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(loadDrawings({ estimateId }));
      expect(mockStore.dispatch).not.toHaveBeenCalledWith(
        setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.all } })
      );
    });

    it('should dispatch the setCurrentDrawingsSelection action when the specified estimate id is different from the previous one', () => {
      const mockStore = TestBed.inject(MockStore);
      const previousEstimateId = 'previous-estimate-id';
      const estimateId = 'estimate-id';
      mockStore.overrideSelector(drawingsQuery.getAllActiveDrawings, [
        {
          estimateId: previousEstimateId,
        } as Drawing,
      ]);
      mockStore.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(DrawingsFacade);

      subject.loadAll(estimateId);

      expect(mockStore.dispatch).toHaveBeenCalledTimes(2);
      expect(mockStore.dispatch).toHaveBeenCalledWith(loadDrawings({ estimateId }));
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.all } })
      );
    });
  });

  describe('refreshDrawings', () => {
    it('should dispatch refresh drawings action for the specified estimate id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.refreshDrawings('estimate-id-test');

      expect(mockStore.dispatch).toHaveBeenCalledWith(refreshDrawings({ estimateId: 'estimate-id-test' }));
    });
  });

  describe('resetTotalDrawingsToConvert', () => {
    it('should dispatch reset total drawings to convert action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.resetTotalDrawingsToConvert();

      expect(mockStore.dispatch).toHaveBeenCalledWith(resetTotalDrawingsToConvert());
    });
  });

  describe('resetDrawingsConverted', () => {
    it('should dispatch reset drawings converted action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.resetDrawingsConverted();

      expect(mockStore.dispatch).toHaveBeenCalledWith(resetDrawingsConverted());
    });
  });

  describe('dismissFailedConversionSummary', () => {
    it('should dispatch dismiss failed conversion summary action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.dismissFailedConversionSummary();

      expect(mockStore.dispatch).toHaveBeenCalledWith(dismissFailedConversionSummary());
    });
  });

  describe('uploadDrawings', () => {
    it('should upload files to trimble conversion service and dispatch a convertDrawings action with the number of drawings to convert', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const promise = Promise.resolve();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockReturnValue(promise);
      const subject = TestBed.inject(DrawingsFacade);

      const files = [{ blob: {} as Blob, fileName: 'file-name.pdf', connectFileId: 'connect-file-id' }];

      const result = subject.uploadDrawings(files, {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
        autoRenamePrefix: undefined,
        autoRenameSuffix: undefined,
      });

      expect(result).toBe(promise);
      expect(mockStore.dispatch).toHaveBeenCalledWith(resetDrawingsConverted());
      expect(mockStore.dispatch).toHaveBeenCalledWith(convertDrawings({ totalDrawingsToConvert: 1 }));
      expect(trimbleConversionService.uploadFiles).toHaveBeenCalledWith(files, expect.anything());
    });

    it('should save document to convert by file uploaded callback (runScaleDetectionOption false)', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(false));

      estimatesApi.selectedEstimate$ = of({
        id: '1111',
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        expect(subject.saveDocumentToConvert).not.toHaveBeenCalled();
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: true,
        autoRenamePrefix: undefined,
        autoRenameSuffix: undefined,
        storeFileTextData: undefined,
        runClassifyDrawing: false,
      });
    });

    it('should save document to convert by file uploaded callback (runScaleDetectionOption true for metric if feature is enabled and estimate measurement system is metric)', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(true));

      estimatesApi.selectedEstimate$ = of({
        id: '1111',
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        expect(subject.saveDocumentToConvert).not.toHaveBeenCalled();
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.YesMetric,
        runTitleBlockExtraction: true,
        autoRenamePrefix: undefined,
        autoRenameSuffix: undefined,
        storeFileTextData: undefined,
        runClassifyDrawing: false,
      });
    });

    it('should save document to convert by file uploaded callback (runScaleDetectionOption true for imperial if feature is enabled and estimate measurement system is imperial)', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(true));

      estimatesApi.selectedEstimate$ = of({
        id: '1111',
        measurementSystem: MeasurementSystem.UsScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        expect(subject.saveDocumentToConvert).not.toHaveBeenCalled();
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.YesImperial,
        runTitleBlockExtraction: true,
        autoRenamePrefix: undefined,
        autoRenameSuffix: undefined,
        storeFileTextData: undefined,
        runClassifyDrawing: false,
      });
    });

    it('should pass prefix when provided with auto-rename enabled', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(false));

      estimatesApi.selectedEstimate$ = of({
        measurementSystem: MeasurementSystem.UsScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
        autoRenamePrefix: 'REV-A ',
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: true,
        autoRenamePrefix: 'REV-A ',
        autoRenameSuffix: undefined,
        storeFileTextData: undefined,
        runClassifyDrawing: false,
      });
    });

    it('should pass suffix when provided with auto-rename enabled', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(false));

      estimatesApi.selectedEstimate$ = of({
        measurementSystem: MeasurementSystem.UsScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
        autoRenameSuffix: ' -DRAFT',
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: true,
        autoRenamePrefix: undefined,
        autoRenameSuffix: ' -DRAFT',
        storeFileTextData: undefined,
        runClassifyDrawing: false,
      });
    });

    it('should pass both prefix and suffix when provided with auto-rename enabled', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(true));

      estimatesApi.selectedEstimate$ = of({
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
        autoRenamePrefix: 'PROJECT_',
        autoRenameSuffix: '_V2',
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.YesMetric,
        runTitleBlockExtraction: true,
        autoRenamePrefix: 'PROJECT_',
        autoRenameSuffix: '_V2',
        storeFileTextData: undefined,
        runClassifyDrawing: false,
      });
    });

    it('should pass storeFileTextData when provided in options', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(false));

      estimatesApi.selectedEstimate$ = of({
        measurementSystem: MeasurementSystem.UsScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: false,
        storeFileTextData: true,
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: false,
        autoRenamePrefix: undefined,
        autoRenameSuffix: undefined,
        storeFileTextData: true,
        runClassifyDrawing: false,
      });
    });

    it('should pass undefined for prefix/suffix when auto-rename is disabled even if values provided', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiScales').mockImplementation(signal(false));

      estimatesApi.selectedEstimate$ = of({
        measurementSystem: MeasurementSystem.UsScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], {
        estimateId: 'estimate-id',
        autoRenameDrawings: false,
        autoRenamePrefix: 'SHOULD_BE_IGNORED',
        autoRenameSuffix: '_ALSO_IGNORED',
      });

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: false,
        autoRenamePrefix: undefined,
        autoRenameSuffix: undefined,
        storeFileTextData: undefined,
        runClassifyDrawing: false,
      });
    });
  });

  describe('isTextSearchEnabled', () => {
    it('should return true when TruEst_LC_2DCanvas_TextSearch flag is enabled', () => {
      const mockFeatureFlagsApi = {
        getFlagStatus: jest.fn().mockImplementation((flag) => {
          if (flag === 'TruEst_LC_2DCanvas_TextSearch') {
            return signal(true);
          }
          return signal(false);
        }),
      };
      TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

      const facade = TestBed.inject(DrawingsFacade);

      expect(facade.isTextSearchEnabled()).toBe(true);
    });

    it('should return false when TruEst_LC_2DCanvas_TextSearch flag is disabled', () => {
      const mockFeatureFlagsApi = {
        getFlagStatus: jest.fn().mockImplementation(() => signal(false)),
      };
      TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

      const facade = TestBed.inject(DrawingsFacade);

      expect(facade.isTextSearchEnabled()).toBe(false);
    });

    it('should pass runClassifyDrawing: true when TruEst_LC_2DCanvas_DrawingClassification feature flag is enabled', async () => {
      const mockFeatureFlagsApi = {
        getFlagStatus: jest.fn().mockImplementation((flag: string) => {
          if (flag === FeatureFlags.TruEst_LC_2DCanvas_DrawingClassification) {
            return signal(true);
          }
          return signal(false);
        }),
      };
      TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

      estimatesApi.selectedEstimate$ = of({
        id: '1111',
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], 'estimate-id', true);

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith(
        'file-name',
        expect.objectContaining({ runClassifyDrawing: true })
      );
    });

    it('should pass runClassifyDrawing: false when TruEst_LC_2DCanvas_DrawingClassification feature flag is disabled', async () => {
      const mockFeatureFlagsApi = {
        getFlagStatus: jest.fn().mockReturnValue(signal(false)),
      };
      TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

      estimatesApi.selectedEstimate$ = of({
        id: '1111',
        measurementSystem: MeasurementSystem.MetricScale,
      } as Estimate);

      const subject = TestBed.inject(DrawingsFacade);
      jest.spyOn(subject, 'saveDocumentToConvert').mockImplementation();
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation(async (_files, callback) => {
        await callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return;
      });

      await subject.uploadDrawings([], 'estimate-id', true);

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith(
        'file-name',
        expect.objectContaining({ runClassifyDrawing: false })
      );
    });
  });

  describe('saveDocumentToConvert', () => {
    it('should dispatch saveDocumentToConvert', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'drawing-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: false,
      };
      subject.saveDocumentToConvert('file-name', documentToConvert);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        saveDocumentToConvert({ fileName: 'file-name', documentToConvert })
      );
    });
  });

  describe('deleteDrawing', () => {
    it('should dispatch a deleteDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.deleteDrawing('drawing-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(deleteDrawing({ drawingId: 'drawing-id' }));
    });
  });

  describe('deleteDrawings', () => {
    it('should dispatch a deleteDrawings action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.deleteDrawings(['drawing-id']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(deleteDrawings({ drawingIds: ['drawing-id'] }));
    });
  });

  describe('nextDrawing', () => {
    it('should dispatch nextDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.nextDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(nextDrawing());
    });
  });

  describe('previousDrawing', () => {
    it('should dispatch previousDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.previousDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(previousDrawing());
    });
  });

  describe('selectPreviouslySelectedDrawing', () => {
    it('should dispatch selectPreviouslySelectedDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.selectPreviouslySelectedDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(selectPreviouslySelectedDrawing());
    });
  });

  describe('selectNextSelectedDrawing', () => {
    it('should dispatch selectNextSelectedDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.selectNextSelectedDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(selectNextSelectedDrawing());
    });
  });

  describe('editDrawingNameAndNumber', () => {
    it('should dispatch an editDrawingNameAndNumber action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingNameAndNumber('drawing-id', 'new-name', 'old-name', 'new-number', 'old-number');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        editDrawingNameAndNumber({
          drawingId: 'drawing-id',
          newName: 'new-name',
          oldName: 'old-name',
          newNumberText: 'new-number',
          oldNumberText: 'old-number',
        })
      );
    });
  });

  describe('selectDrawing', () => {
    it('should dispatch a selectDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.selectDrawing('abc123');

      expect(mockStore.dispatch).toHaveBeenCalledWith(selectDrawing({ drawingId: 'abc123' }));
    });
  });

  describe('clearSelectedDrawing', () => {
    it('should dispatch a clearSelectedDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.clearSelectedDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(clearSelectedDrawing());
    });
  });

  describe('editDrawingRotation', () => {
    it('should dispatch a editDrawingRotation action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingRotation('drawing-id', 'new-rotation', 'old-rotation');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        editDrawingRotation({ drawingId: 'drawing-id', newRotation: 'new-rotation', oldRotation: 'old-rotation' })
      );
    });
  });

  describe('editDrawingScale', () => {
    it('should dispatch a editDrawingScale action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingScale('drawing-id', <Scale>{ id: 'new-scale' }, 'old-scale');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        editDrawingScale({ drawingId: 'drawing-id', newScale: <Scale>{ id: 'new-scale' }, oldScaleId: 'old-scale' })
      );
    });
  });

  describe('setScaleDetectionVerified', () => {
    it('should dispatch a setScaleDetectionVerified action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setScaleDetectionVerified('drawing-id', true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        setScaleDetectionVerified({ drawingId: 'drawing-id', status: true })
      );
    });
  });

  describe('editMultipleDrawingsScale', () => {
    it('should dispatch a editMultipleDrawingsScale action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editMultipleDrawingsScale(['d-1', 'd-2'], <Scale>{ id: 'new-scale' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        editMultipleDrawingsScale({ drawingIds: ['d-1', 'd-2'], newScale: <Scale>{ id: 'new-scale' } })
      );
    });
  });

  describe('editDrawingMatrix', () => {
    it('should dispatch a editDrawingMatrix action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingMatrix('drawing-id', <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        editDrawingMatrix({
          drawingId: 'drawing-id',
          matrix: <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        })
      );
    });
  });

  describe('editDrawingStatus', () => {
    it('should dispatch a editDrawingStatus action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingStatus('drawing-id', 1, 2);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        editDrawingStatus({ drawingId: 'drawing-id', newStatus: 1, oldStatus: 2 })
      );
    });
  });

  describe('saveCalibratedDrawingScale', () => {
    it('should dispatch a saveCalibratedDrawingScale action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.saveCalibratedDrawingScale(<Scale>{ id: 'scale-id' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        saveCalibratedDrawingScale({ calibratedScale: <Scale>{ id: 'scale-id' } })
      );
    });
  });

  describe('saveLegend', () => {
    it('should dispatch saveLegend', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.saveLegend('drawing-id', { active: true } as Legend);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        saveLegend({ drawingId: 'drawing-id', legend: { active: true } as Legend })
      );
    });
  });

  describe('currentDrawingsSelection$', () => {
    it('should provide the connect Folder Dropdown Selected Value from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getCurrentDrawingsSelection, {
        type: DrawingsSelectionOptions.folder,
        id: 'connect-id-1',
        name: 'connect-folder-1',
      });

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.currentDrawingsSelection$.subscribe((currentDrawingSelection) => emits.push(currentDrawingSelection));
      expect(emits[0].id).toEqual('connect-id-1');
    });
  });

  describe('activeDrawingsFilesAndFolders$', () => {
    it('should provide all the connect files and folder from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getActiveDrawingsFilesAndFolders, <ConnectFileOrFolderItem[]>[
        {
          id: 'connect-file-folder-item',
        },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.activeDrawingsFilesAndFolders$.subscribe((connectFileOrFolderItems) =>
        emits.push(connectFileOrFolderItems)
      );
      expect(emits[0][0].id).toEqual('connect-file-folder-item');
    });
  });

  describe('activeAndInactiveDrawingsFilesAndFolders$', () => {
    it('should provide all the connect files and folder from state versions', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getActiveAndInactiveDrawingsFilesAndFolders, <ConnectFileOrFolderItem[]>[
        {
          id: 'connect-file-folder-item',
        },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.activeAndInactiveDrawingsFilesAndFolders$.subscribe((connectFileOrFolderItems) =>
        emits.push(connectFileOrFolderItems)
      );
      expect(emits[0][0].id).toEqual('connect-file-folder-item');
    });
  });

  describe('unmanagedActiveDrawings$', () => {
    it('should provide unmanaged drawings', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getUnmanagedActiveDrawings, <Drawing[]>[
        {
          id: 'unmanaged-drawing-id1',
        },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.unmanagedActiveDrawings$.subscribe((unmanagedDrawings) => emits.push(unmanagedDrawings));
      expect(emits[0].length).toEqual(1);
      expect(emits[0][0].id).toEqual('unmanaged-drawing-id1');
    });
  });

  describe('unmanagedActiveAndInactiveDrawings$', () => {
    it('should provide unmanaged drawings versions', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getUnmanagedActiveAndInactiveDrawings, <Drawing[]>[
        {
          id: 'unmanaged-drawing-id1',
        },
        {
          id: 'unmanaged-drawing-id2',
          activeVersionId: 'unmanaged-drawing-id1',
        },
      ]);

      const subject = TestBed.inject(DrawingsFacade);

      const emits = [];
      subject.unmanagedActiveAndInactiveDrawings$.subscribe((unmanagedDrawings) => emits.push(unmanagedDrawings));
      expect(emits[0].length).toEqual(2);
      expect(emits[0][0].id).toEqual('unmanaged-drawing-id1');
      expect(emits[0][1].id).toEqual('unmanaged-drawing-id2');
    });
  });

  describe('selectDrawingIds', () => {
    it('should dispatch a selectDrawingIds action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      const drawingIds = new Set(['drawing-id-1', 'drawing-id-2']);
      subject.setSelectedDrawingIds(drawingIds);

      expect(mockStore.dispatch).toHaveBeenCalledWith(selectDrawingIds({ drawingIds }));
    });

    it('should provide all drawing Ids', () => {
      const drawingIds = new Set(['drawing-id-1']);

      const store = TestBed.inject(MockStore);

      store.overrideSelector(drawingsQuery.getSelectedDrawingIds, drawingIds);

      const subject = TestBed.inject(DrawingsFacade);
      expect([...subject.selectedDrawingIds()]).toEqual([...drawingIds]);
    });
  });

  describe('getDrawingsWithAnnotations', () => {
    it('should dispatch an action to load drawing Ids which has annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(DrawingsFacade);
      subject.getDrawingsWithAnnotations('estimateId');
      expect(dispatchSpy.mock.calls[0][0]).toEqual(getDrawingsWithAnnotations({ estimateId: 'estimateId' }));
    });
  });

  describe('restoreDrawing', () => {
    it('should dispatch restoreDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.restoreDrawing('drawing-id', 'warningMessage');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        restoreDrawing({ drawingId: 'drawing-id', warningMessage: 'warningMessage' })
      );
    });
  });

  describe('sortDrawings', () => {
    it('should dispatch an action to sort drawings', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(DrawingsFacade);
      subject.sortDrawings([{ sortBy: 'scale', sortOrder: 'asc' }]);
      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        sortDrawings({ sortOptions: [{ sortBy: 'scale', sortOrder: 'asc' }] })
      );
    });
  });

  describe('setRenameDrawingContext', () => {
    it('should dispatch setRenameDrawingContext', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setRenameDrawingContext('chooseManualOrAuto');

      expect(mockStore.dispatch).toHaveBeenCalledWith(setRenameDrawingContext({ context: 'chooseManualOrAuto' }));
    });
  });

  describe('setDrawingsListFilterText', () => {
    it('should dispatch setDrawingsListFilterText action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setDrawingsListFilterText('text');

      expect(mockStore.dispatch).toHaveBeenCalledWith(setDrawingsListFilterText({ text: 'text' }));
    });
  });

  describe('saveDrawingOverlay', () => {
    it('should dispatch saveDrawingOverlay action if onCopyAnnotations is false', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.saveDrawingOverlay(mockOverlay, false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        saveDrawingOverlay({ overlay: { name: 'Test ' } as DrawingOverlay })
      );
    });

    it('should dispatch a saveAndSwapDrawingOverlay action if onCopyAnnotations is true', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.saveDrawingOverlay(mockOverlay, true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        saveAndSwapDrawingOverlay({ overlay: { name: 'Test ' } as DrawingOverlay })
      );
    });
  });

  describe('realignDrawingOverlay', () => {
    it('should dispatch a realignDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.realignDrawingOverlay(mockOverlay);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        realignDrawingOverlay({ overlay: { name: 'Test ' } as DrawingOverlay })
      );
    });
  });

  describe('replaceDrawingOverlay', () => {
    it('should dispatch a replaceDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.replaceDrawingOverlay(mockOverlay);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        replaceDrawingOverlay({ overlay: { name: 'Test ' } as DrawingOverlay })
      );
    });
  });

  describe('updateDrawingOverlay', () => {
    it('should dispatch a updateDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.updateDrawingOverlay(mockOverlay);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        updateDrawingOverlay({ overlay: { name: 'Test ' } as DrawingOverlay })
      );
    });
  });

  describe('getDrawingOverlays', () => {
    it('should dispatch getDrawingOverlays action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const estimateId = 'test-id';

      subject.getDrawingOverlays(estimateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(getDrawingOverlays({ estimateId }));
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should dispatch deleteDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const drawingOverlayId = 'test-id';

      subject.deleteDrawingOverlay(drawingOverlayId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(deleteDrawingOverlay({ drawingOverlayId }));
    });
  });

  describe('setCurrentDrawingsSelection', () => {
    it('should dispatch a setCurrentDrawingsSelection action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.unmanaged } })
      );
    });
  });

  describe('scaleChange', () => {
    it('should dispatch a scaleChange action with the provided parameters', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      const scaleMultiplier = 2;

      const newScale: Scale = {
        id: 'scale-1',
        name: '1/4"=1\'',
        drawingLength: 100,
        screenLength: 25,
        scaleType: ScaleType.Imperial,
      };

      const mockDrawing: Drawing = {
        id: 'drawing-123',
        name: 'Drawing Name',
        status: StatusType.InProgress,
        createdDate: '2023-05-01T00:00:00',
        estimateId: 'estimate-1',
        scale: {
          id: 'scale-2',
          name: '1/10"=1\'',
          drawingLength: 100,
          screenLength: 25,
          scaleType: ScaleType.Imperial,
        },
        scaleId: 'scale-1',
        rotation: 0,
        pageNumber: 1,
        userId: 'user-1',
      } as Drawing;

      subject.scaleChange(newScale, mockDrawing, scaleMultiplier);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        scaleChange({
          newScale,
          drawing: mockDrawing,
          scaleMultiplier,
        })
      );
    });
  });

  describe('drawingsPageInitialized', () => {
    it('should dispatch DrawingsEvents.drawingsPageInitialized action with the provided estimateId', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      const testEstimateId = 'est-init-123';

      subject.drawingsPageInitialized(testEstimateId);

      expect(mockStore.dispatch).toHaveBeenCalledTimes(1);
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        DrawingsEvents.drawingsPageInitialized({ estimateId: testEstimateId })
      );
    });
  });

  describe('drawingsPageDestroyed', () => {
    it('should dispatch DrawingsEvents.drawingsPageDestroyed action with the provided estimateId', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const testEstimateId = 'est-destroy-456';

      subject.drawingsPageDestroyed(testEstimateId);

      expect(mockStore.dispatch).toHaveBeenCalledTimes(1);
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        DrawingsEvents.drawingsPageDestroyed({ estimateId: testEstimateId })
      );
    });
  });

  describe('isScaleChangeInProgress', () => {
    it('should emit true with a 200ms delay when scaleChange action is dispatched', fakeAsync(() => {
      const facade = TestBed.inject(DrawingsFacade);

      actions$.next(
        scaleChange({
          newScale: {} as Scale,
          drawing: {} as Drawing,
          scaleMultiplier: 1,
        })
      );

      tick(100);
      expect(facade.isScaleChangeInProgress()).toEqual(false);

      tick(101);
      expect(facade.isScaleChangeInProgress()).toEqual(true);
    }));

    it('should emit false when DrawingCommands.syncScaleChange action is dispatched', fakeAsync(() => {
      const facade = TestBed.inject(DrawingsFacade);

      actions$.next(
        scaleChange({
          newScale: {} as Scale,
          drawing: {} as Drawing,
          scaleMultiplier: 1,
        })
      );

      tick(200);
      expect(facade.isScaleChangeInProgress()).toEqual(true);

      actions$.next(
        DrawingCommands.syncScaleChange({
          drawingId: 'drawing-1',
          newScale: {} as Scale,
        })
      );

      expect(facade.isScaleChangeInProgress()).toEqual(false);
    }));

    it('should emit false when DrawingCommands.revertScaleChange action is dispatched', fakeAsync(() => {
      const facade = TestBed.inject(DrawingsFacade);

      actions$.next(
        scaleChange({
          newScale: {} as Scale,
          drawing: {} as Drawing,
          scaleMultiplier: 1,
        })
      );

      tick(200);
      expect(facade.isScaleChangeInProgress()).toEqual(true);

      actions$.next(
        DrawingCommands.revertScaleChange({
          drawingId: 'drawing-1',
        })
      );

      expect(facade.isScaleChangeInProgress()).toEqual(false);
    }));
  });

  describe('runTitleBlockExtraction', () => {
    [false, undefined, null].forEach((optOutFlag) => {
      it('should return true when extract title block flag is true and opt-out flag is false or undefined', async () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiRename').mockImplementation(signal(true));
        const mockFeatureFlagsApi = {
          getFlagStatus: jest.fn().mockImplementation((flag) => {
            return signal(optOutFlag);
          }),
        };
        TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

        const facade = TestBed.inject(DrawingsFacade);

        expect(facade.runTitleBlockExtraction()).toBe(true);
      });
    });

    it('should return false when extract title block flag is true and opt-out flag is also true', async () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiRename').mockImplementation(signal(false));
      const mockFeatureFlagsApi = {
        getFlagStatus: jest.fn().mockImplementation((flag) => {
          return signal(true);
        }),
      };
      TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

      const facade = TestBed.inject(DrawingsFacade);

      expect(facade.runTitleBlockExtraction()).toBe(false);
    });

    it('should return false when extract title block flag is false', async () => {
      const mockFeatureFlagsApi = {
        getFlagStatus: jest.fn().mockImplementation((flag) => {
          if (flag === 'TruEst_LC_2DCanvas_ExtractDrawingTitleBlockInfo') {
            return signal(false);
          } else if (flag === 'TruEst_LC_2DCanvas_ExtractDrawingTitleBlockInfo_OptOut') {
            return signal(false);
          }
          return signal(false);
        }),
      };
      TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

      const facade = TestBed.inject(DrawingsFacade);
      expect(facade.runTitleBlockExtraction()).toBe(false);
    });
  });

  describe('setDrawingsAutoRenameCheckbox', () => {
    it('should dispatch setDrawingsAutoRenameCheckbox action with the provided boolean value', () => {
      const store = TestBed.inject(Store);
      store.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setDrawingsAutoRenameCheckbox(true);

      expect(store.dispatch).toHaveBeenCalledWith(setDrawingsAutoRenameCheckbox({ isAutoRenameEnabled: true }));

      subject.setDrawingsAutoRenameCheckbox(false);

      expect(store.dispatch).toHaveBeenCalledWith(setDrawingsAutoRenameCheckbox({ isAutoRenameEnabled: false }));
    });
  });

  describe('isAutoRenameEnabled', () => {
    it('should provide the auto-rename enabled status from state as a signal', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getIsAutoRenameEnabled, true);

      const subject = TestBed.inject(DrawingsFacade);

      expect(subject.isAutoRenameEnabled()).toBe(true);

      store.overrideSelector(drawingsQuery.getIsAutoRenameEnabled, false);
      store.refreshState();

      expect(subject.isAutoRenameEnabled()).toBe(false);
    });
  });

  describe('uploadDrawings with auto-rename prefix/suffix', () => {
    it('should pass prefix and suffix to saveDocumentToConvert when auto-rename is enabled', async () => {
      const subject = TestBed.inject(DrawingsFacade);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, []);

      const mockFiles = [{ blob: new Blob(['test']), fileName: 'test.pdf', connectFileId: 'connect-id-1' }];

      const uploadCallbacks: any[] = [];
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation((files, callback) => {
        uploadCallbacks.push(callback);
        return Promise.resolve();
      });

      subject.saveDocumentToConvert = jest.fn();

      await subject.uploadDrawings(mockFiles, {
        estimateId: 'estimate-id',
        autoRenameDrawings: true,
        autoRenamePrefix: 'REV-A ',
        autoRenameSuffix: ' -DRAFT',
      });

      // Execute the callback
      await uploadCallbacks[0]('test.pdf', 'doc-id-1', 'connect-id-1');

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('test.pdf', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-id-1',
        documentId: 'doc-id-1',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: expect.any(Number),
        runTitleBlockExtraction: true,
        autoRenamePrefix: 'REV-A ',
        autoRenameSuffix: ' -DRAFT',
        runClassifyDrawing: false,
      });
    });

    it('should pass undefined prefix/suffix when auto-rename is disabled', async () => {
      const subject = TestBed.inject(DrawingsFacade);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllActiveDrawings, []);

      const mockFiles = [{ blob: new Blob(['test']), fileName: 'test.pdf', connectFileId: 'connect-id-1' }];

      const uploadCallbacks: any[] = [];
      jest.spyOn(trimbleConversionService, 'uploadFiles').mockImplementation((files, callback) => {
        uploadCallbacks.push(callback);
        return Promise.resolve();
      });

      subject.saveDocumentToConvert = jest.fn();

      await subject.uploadDrawings(mockFiles, {
        estimateId: 'estimate-id',
        autoRenameDrawings: false,
        autoRenamePrefix: 'REV-A ',
        autoRenameSuffix: ' -DRAFT',
      });

      // Execute the callback
      await uploadCallbacks[0]('test.pdf', 'doc-id-1', 'connect-id-1');

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('test.pdf', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-id-1',
        documentId: 'doc-id-1',
        scaleId: NOT_SET_SCALE_ID,
        runScaleDetectionOption: expect.any(Number),
        runTitleBlockExtraction: false,
        autoRenamePrefix: undefined,
        autoRenameSuffix: undefined,
        runClassifyDrawing: false,
      });
    });
  });

  describe('searchDrawing', () => {
    it('should dispatch searchDrawing action and return matches when status is success', (done) => {
      const store = TestBed.inject(MockStore);
      const matches = [
        {
          drawingId: 'drawing-1',
          fileKey: 'path/to/drawing.png',
          boundingBox: [10, 20, 100, 20, 100, 40, 10, 40] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
        },
      ];
      store.overrideSelector(drawingsQuery.getTextSearchStatus, 'success' as any);
      store.overrideSelector(drawingsQuery.getTextSearchMatches, matches);
      const mockStore = TestBed.inject(MockStore);
      mockStore.dispatch = jest.fn();

      const subject = TestBed.inject(DrawingsFacade);

      subject.searchDrawing('drawing-1', 'path/to/drawing.png', 'pipe').subscribe((result) => {
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          expect.objectContaining({ type: '[textSearch] Search Drawing' })
        );
        expect(result).toEqual(matches);
        done();
      });
    });

    it('should throw when status is failure', (done) => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getTextSearchStatus, 'failure' as any);
      store.overrideSelector(drawingsQuery.getTextSearchMatches, []);

      const subject = TestBed.inject(DrawingsFacade);

      subject.searchDrawing('drawing-1', 'path/to/drawing.png', 'pipe').subscribe({
        error: (err) => {
          expect(err.message).toBe('OCR search failed');
          done();
        },
      });
    });
  });

  describe('clearTextSearch', () => {
    it('should dispatch clearTextSearch action', () => {
      const mockStore = TestBed.inject(MockStore);
      mockStore.dispatch = jest.fn();
      const subject = TestBed.inject(DrawingsFacade);

      subject.clearTextSearch();

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: '[textSearch] Clear Text Search' })
      );
    });
  });

  describe('countAllDrawings', () => {
    it('should dispatch countAllDrawings with estimateId and return counts when status is success', (done) => {
      const store = TestBed.inject(MockStore);
      const counts = [{ fileKey: 'path/to/drawing-1.png', count: 3 }];
      store.overrideSelector(drawingsQuery.getAllDrawingsTextSearchCountStatus, 'success' as any);
      store.overrideSelector(drawingsQuery.getAllDrawingsTextSearchCounts, counts);
      const mockStore = TestBed.inject(MockStore);
      mockStore.dispatch = jest.fn();

      const subject = TestBed.inject(DrawingsFacade);

      subject.countAllDrawings('pipe').subscribe((result) => {
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          expect.objectContaining({
            type: '[allDrawingsTextSearch] Count All Drawings',
            estimateId: 'estimate-id-1',
            query: 'pipe',
          })
        );
        expect(result).toEqual(counts);
        done();
      });
    });

    it('should throw when count status is failure', (done) => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getAllDrawingsTextSearchCountStatus, 'failure' as any);
      store.overrideSelector(drawingsQuery.getAllDrawingsTextSearchCounts, []);

      const subject = TestBed.inject(DrawingsFacade);

      subject.countAllDrawings('pipe').subscribe({
        error: (err) => {
          expect(err.message).toBe('OCR all-drawings count search failed');
          done();
        },
      });
    });
  });

  describe('clearAllDrawingsTextSearch', () => {
    it('should dispatch clearAllDrawingsTextSearch action', () => {
      const mockStore = TestBed.inject(MockStore);
      mockStore.dispatch = jest.fn();
      const subject = TestBed.inject(DrawingsFacade);

      subject.clearAllDrawingsTextSearch();

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: '[allDrawingsTextSearch] Clear All Drawings Text Search' })
      );
    });
  });
});
