import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { NOT_SET_SCALE_ID, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ConnectFileOrFolderItem,
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingsSelectionOptions,
  Legend,
} from '@hcworkspace/shared/estimating/drawings/model';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import {
  ClearSelectedDrawing,
  ClearSelectedDrawingIds,
  DeleteDrawing,
  DeleteDrawingOverlay,
  DeleteDrawings,
  EditDrawingName,
  EditDrawingOrder,
  EditDrawingRotation,
  EditDrawingScale,
  EditDrawingStatus,
  EditDrawingVersionText,
  EditMultipleDrawingsScale,
  GetDrawingOverlays,
  GetDrawingsWithAnnotations,
  LoadDrawings,
  NextDrawing,
  OrchestrateCopyAnnotationsToNewDrawing,
  PreviousDrawing,
  RealignDrawingOverlay,
  RefreshDrawings,
  ReplaceDrawingOverlay,
  RestoreDrawing,
  SaveAndSwapDrawingOverlay,
  SaveCalibratedDrawingScale,
  SaveDocumentToConvert,
  SaveDrawingOverlay,
  SaveLegend,
  SelectDrawing,
  SelectDrawingIds,
  SelectNextSelectedDrawing,
  SelectPreviouslySelectedDrawing,
  SetCurrentDrawingsSelection,
  SetDrawingsListFilterText,
  SortDrawings,
  SwapDrawings,
  UpdateDrawingOverlay,
} from './drawings.actions';
import { DrawingsFacade } from './drawings.facade';
import { drawingsQuery } from './drawings.selectors';

describe('DrawingsFacade', () => {
  let trimbleConversionService: TrimbleConversionService;
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      selectedEstimateId$: of('estimate-id-1'),
      enableAutomateTakeoff$: of(true),
    });

    trimbleConversionService = MockService(TrimbleConversionService);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        provideMockStore(),
        { provide: StateService, useFactory: () => stateService },
        { provide: TrimbleConversionService, useFactory: () => trimbleConversionService },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('loaded$', () => {
    it('should provide the loaded flag from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getDrawingsLoaded, true);

      const subject = TestBed.inject(DrawingsFacade);

      let loadedResult;
      subject.loaded$.subscribe((loaded) => (loadedResult = loaded));

      expect(loadedResult).toEqual(true);
    });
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
      store.overrideSelector(drawingsQuery.getDrawingsLoaded, true);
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
  });

  describe('allActiveAndInactiveDrawings$', () => {
    it('should provide drawings list from state for the currently selected estimate versions', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getDrawingsLoaded, true);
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
      store.overrideSelector(drawingsQuery.getDrawingsLoaded, true);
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
      store.overrideSelector(drawingsQuery.getDrawingsLoaded, true);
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

  describe('isDrawingSwapComplete$', () => {
    it('should provide the completion status of the drawing compare swap drawings process', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getIsDrawingSwapComplete, true);

      const subject = TestBed.inject(DrawingsFacade);

      let result;
      subject.isDrawingSwapComplete$.subscribe((complete) => (result = complete));

      expect(result).toEqual(true);
    });
  });

  describe('isDrawingSwapError$', () => {
    it('should provide the error status of the drawing compare swap drawings process', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(drawingsQuery.getIsDrawingSwapError, true);

      const subject = TestBed.inject(DrawingsFacade);

      let result;
      subject.isDrawingSwapError$.subscribe((complete) => (result = complete));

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

  describe('LoadAll', () => {
    it('should dispatch a load drawings action for the specified estimate id', () => {
      const mockStore = TestBed.inject(MockStore);
      const estimateId = 'estimate-id-1';
      mockStore.overrideSelector(drawingsQuery.getAllActiveDrawings, [
        {
          estimateId,
        } as Drawing,
      ]);
      mockStore.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DrawingsFacade);

      subject.loadAll(estimateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new LoadDrawings(estimateId));
      expect(mockStore.dispatch).not.toHaveBeenCalledWith(
        new SetCurrentDrawingsSelection({ type: DrawingsSelectionOptions.all })
      );
    });

    it('should dispatch the SetCurrentDrawingsSelection action when the specified estimate id is different from the previous one', () => {
      const mockStore = TestBed.inject(MockStore);
      const previousEstimateId = 'previous-estimate-id';
      const estimateId = 'estimate-id';
      mockStore.overrideSelector(drawingsQuery.getAllActiveDrawings, [
        {
          estimateId: previousEstimateId,
        } as Drawing,
      ]);
      mockStore.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DrawingsFacade);

      subject.loadAll(estimateId);

      expect(mockStore.dispatch).toHaveBeenCalledTimes(2);
      expect(mockStore.dispatch).toHaveBeenCalledWith(new LoadDrawings(estimateId));
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new SetCurrentDrawingsSelection({ type: DrawingsSelectionOptions.all })
      );
    });
  });

  describe('refreshDrawings', () => {
    it('should dispatch refresh drawings action for the specified estimate id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.refreshDrawings('estimate-id-test');

      expect(mockStore.dispatch).toHaveBeenCalledWith(new RefreshDrawings('estimate-id-test'));
    });
  });

  describe('uploadDrawings', () => {
    it('should upload files to trimble conversion service', () => {
      const promise = Promise.resolve();
      spyOn(trimbleConversionService, 'uploadFiles').and.returnValue(promise);
      const subject = TestBed.inject(DrawingsFacade);

      const files = [{ blob: {} as Blob, fileName: 'file-name.pdf', connectFileId: 'connect-file-id' }];
      const result = subject.uploadDrawings(files, 'estimate-id');

      expect(result).toBe(promise);
      expect(trimbleConversionService.uploadFiles).toHaveBeenCalledWith(files, jasmine.anything());
    });

    it('should save document to convert by file uploaded callback', async () => {
      const subject = TestBed.inject(DrawingsFacade);
      spyOn(subject, 'saveDocumentToConvert');
      spyOn(trimbleConversionService, 'uploadFiles').and.callFake((_files, callback) => {
        expect(subject.saveDocumentToConvert).not.toHaveBeenCalled();
        callback('file-name', 'drawing-id', Promise.resolve('connect-file-id'));
        return Promise.resolve();
      });

      await subject.uploadDrawings([], 'estimate-id');

      expect(subject.saveDocumentToConvert).toHaveBeenCalledWith('file-name', {
        estimateId: 'estimate-id',
        connectFileId: 'connect-file-id',
        documentId: 'drawing-id',
        scaleId: NOT_SET_SCALE_ID,
      });
    });
  });

  describe('saveDocumentToConvert', () => {
    it('should dispatch SaveDocumentToConvert', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'drawing-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
      };
      subject.saveDocumentToConvert('file-name', documentToConvert);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SaveDocumentToConvert('file-name', documentToConvert));
    });
  });

  describe('deleteDrawing', () => {
    it('should dispatch a DeleteDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.deleteDrawing('drawing-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(new DeleteDrawing('drawing-id'));
    });
  });

  describe('deleteDrawings', () => {
    it('should dispatch a DeleteDrawings action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.deleteDrawings(['drawing-id']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new DeleteDrawings(['drawing-id']));
    });
  });

  describe('NextDrawing', () => {
    it('should dispatch NextDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.nextDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(new NextDrawing());
    });
  });

  describe('PreviousDrawing', () => {
    it('should dispatch PreviousDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.previousDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(new PreviousDrawing());
    });
  });

  describe('SelectPreviouslySelectedDrawing', () => {
    it('should dispatch SelectPreviouslySelectedDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.selectPreviouslySelectedDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SelectPreviouslySelectedDrawing());
    });
  });

  describe('SelectNextSelectedDrawing', () => {
    it('should dispatch SelectNextSelectedDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.selectNextSelectedDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SelectNextSelectedDrawing());
    });
  });

  describe('editDrawingName', () => {
    it('should dispatch an EditDrawingName action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingName('drawing-id', 'new name', 'old name');

      expect(mockStore.dispatch).toHaveBeenCalledWith(new EditDrawingName('drawing-id', 'new name', 'old name'));
    });
  });

  describe('editDrawingVersionText', () => {
    it('should dispatch an EditDrawingVersionText action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingVersionText('drawing-id', 'new versionText', 'old versionText');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new EditDrawingVersionText('drawing-id', 'new versionText', 'old versionText')
      );
    });
  });

  describe('editDrawingOrder', () => {
    it('should dispatch an EditDrawingOrder action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingOrder('drawing-id', 2, 1);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new EditDrawingOrder('drawing-id', 2, 1));
    });
  });

  describe('selectDrawing', () => {
    it('should dispatch a SelectDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.selectDrawing('abc123');

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SelectDrawing('abc123'));
    });
  });

  describe('clearSelectedDrawing', () => {
    it('should dispatch a ClearSelectedDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.clearSelectedDrawing();

      expect(mockStore.dispatch).toHaveBeenCalledWith(new ClearSelectedDrawing());
    });
  });

  describe('editDrawingRotation', () => {
    it('should dispatch a EditDrawingRotation action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingRotation('drawing-id', 'new-rotation', 'old-rotation');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new EditDrawingRotation('drawing-id', 'new-rotation', 'old-rotation')
      );
    });
  });

  describe('editDrawingScale', () => {
    it('should dispatch a EditDrawingScale action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingScale('drawing-id', <Scale>{ id: 'new-scale' }, 'old-scale');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new EditDrawingScale('drawing-id', <Scale>{ id: 'new-scale' }, 'old-scale')
      );
    });
  });

  describe('editMultipleDrawingsScale', () => {
    it('should dispatch a EditMultipleDrawingsScale action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editMultipleDrawingsScale(['d-1', 'd-2'], <Scale>{ id: 'new-scale' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new EditMultipleDrawingsScale(['d-1', 'd-2'], <Scale>{ id: 'new-scale' })
      );
    });
  });

  describe('orchestrateCopyAnnotations', () => {
    it('should dispatch a OrchestrateCopyAnnotationsToNewDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.orchestrateCopyAnnotations('drawing1', 'drawing2', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new OrchestrateCopyAnnotationsToNewDrawing('drawing1', 'drawing2', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 })
      );
    });
  });

  describe('editDrawingStatus', () => {
    it('should dispatch a EditDrawingStatus action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.editDrawingStatus('drawing-id', 1, 2);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new EditDrawingStatus('drawing-id', 1, 2));
    });
  });

  describe('swapDrawings', () => {
    it('should dispatch a swapDrawings action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.swapDrawings('orig_1234', 'rev_5647', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new SwapDrawings('orig_1234', 'rev_5647', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 })
      );
    });
  });

  describe('saveCalibratedDrawingScale', () => {
    it('should dispatch a SaveCalibratedDrawingScale action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.saveCalibratedDrawingScale(<Scale>{ id: 'scale-id' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SaveCalibratedDrawingScale(<Scale>{ id: 'scale-id' }));
    });
  });

  describe('saveLegend', () => {
    it('should dispatch SaveLegend', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.saveLegend('drawing-id', { active: true } as Legend);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SaveLegend('drawing-id', { active: true } as Legend));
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
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setSelectedDrawingIds(['drawing-id-1', 'drawing-id-2']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SelectDrawingIds(['drawing-id-1', 'drawing-id-2']));
    });

    describe('clearSelectedDrawingIds', () => {
      it('should dispatch a clearSelectedDrawingIds action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(DrawingsFacade);

        subject.clearSelectedDrawingIds();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new ClearSelectedDrawingIds());
      });
    });

    it('should provide all drawing Ids', () => {
      const drawingIds: string[] = new Array<string>();
      drawingIds.push('drawing-id-1');

      const store = TestBed.inject(MockStore);

      store.overrideSelector(drawingsQuery.getSelectedDrawingIds, drawingIds);

      const subject = TestBed.inject(DrawingsFacade);
      const emits = [];
      subject.selectedDrawingIds$.subscribe((ids) => emits.push(ids));
      expect(emits[0]).toEqual(<string[]>drawingIds);
    });
  });

  describe('getDrawingsWithAnnotations', () => {
    it('should dispatch an action to load drawing Ids which has annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      subject.getDrawingsWithAnnotations('estimateId');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new GetDrawingsWithAnnotations('estimateId'));
    });
  });

  describe('restoreDrawing', () => {
    it('should dispatch RestoreDrawing', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.restoreDrawing('drawing-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(new RestoreDrawing('drawing-id'));
    });
  });

  describe('sortDrawings', () => {
    it('should dispatch an action to sort drawings', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      subject.sortDrawings('scale', 'asc');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new SortDrawings('scale', 'asc'));
    });
  });

  describe('setDrawingsListFilterText', () => {
    it('should dispatch SetDrawingsListFilterText action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setDrawingsListFilterText('text');

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SetDrawingsListFilterText('text'));
    });
  });

  describe('saveDrawingOverlay', () => {
    it('should dispatch SaveDrawingOverlay action if onCopyAnnotations is false', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.saveDrawingOverlay(mockOverlay, false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new SaveDrawingOverlay({ name: 'Test ' } as DrawingOverlay));
    });

    it('should dispatch a SaveAndSwapDrawingOverlay action if onCopyAnnotations is true', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.saveDrawingOverlay(mockOverlay, true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new SaveAndSwapDrawingOverlay({ name: 'Test ' } as DrawingOverlay)
      );
    });
  });

  describe('realignDrawingOverlay', () => {
    it('should dispatch a RealignDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.realignDrawingOverlay(mockOverlay);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new RealignDrawingOverlay({ name: 'Test ' } as DrawingOverlay));
    });
  });

  describe('replaceDrawingOverlay', () => {
    it('should dispatch a ReplaceDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.replaceDrawingOverlay(mockOverlay);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new ReplaceDrawingOverlay({ name: 'Test ' } as DrawingOverlay));
    });
  });

  describe('updateDrawingOverlay', () => {
    it('should dispatch a UpdateDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.updateDrawingOverlay(mockOverlay);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new UpdateDrawingOverlay({ name: 'Test ' } as DrawingOverlay));
    });
  });

  describe('getDrawingOverlays', () => {
    it('should dispatch GetDrawingOverlays action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockid = 'test-id';

      subject.getDrawingOverlays(mockid);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new GetDrawingOverlays(mockid));
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should dispatch deleteDrawingOverlay action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);
      const mockid = 'test-id';

      subject.deleteDrawingOverlay(mockid);

      expect(mockStore.dispatch).toHaveBeenCalledWith(new DeleteDrawingOverlay(mockid));
    });
  });

  describe('setCurrentDrawingsSelection', () => {
    it('should dispatch a setCurrentDrawingsSelection action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DrawingsFacade);

      subject.setCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged });

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        new SetCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged })
      );
    });
  });
});
