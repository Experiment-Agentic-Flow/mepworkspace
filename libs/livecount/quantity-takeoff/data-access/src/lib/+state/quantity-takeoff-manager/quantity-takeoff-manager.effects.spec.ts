import { TestBed } from '@angular/core/testing';
import {
  OriginType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, take, throwError } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY } from './quantity-takeoff-manager.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerEffects } from './quantity-takeoff-manager.effects';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';
import * as quantityTakeoffQuery from './quantity-takeoff-manager.selectors';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';
import { OPFSService } from '../../services/opfs.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';

describe('QuantityTakeoffManagerEffects', () => {
  let actions$: ReplaySubject<Action>;
  let featureState: QuantityTakeoffManagerState;
  let mepToastService: MepToastService;
  let estimatesApiMock: jest.Mocked<EstimatesApi>;
  let opfsServiceMock: jest.Mocked<OPFSService>;
  let quantityTakeoffOPFSServiceMock: jest.Mocked<QuantityTakeoffOPFSService>;
  let featureFlagsApiMock: jest.Mocked<FeatureFlagsApi>;

  beforeEach(() => {
    featureState = cloneDeep({
      selectedRowTakeoffItem: undefined,
      updatedItemType: undefined,
      isTakeoffManagerLoaded: false,
      isTakeoffItemDeleted: undefined,
    } as any);
    actions$ = new ReplaySubject(1);

    const quantityTakeoffServiceStub = MockService(QuantityTakeoffService);
    mepToastService = MockService(MepToastService);

    estimatesApiMock = {
      selectedEstimateId: jest.fn().mockReturnValue('test-estimate-id'),
      selectedEstimate$: of({ id: 'test-estimate-id' }),
    } as unknown as jest.Mocked<EstimatesApi>;

    opfsServiceMock = {
      initialize: jest.fn().mockResolvedValue(true),
      saveConnectFileData: jest.fn().mockResolvedValue(true),
      loadConnectFileData: jest.fn().mockResolvedValue([]),
      connectFileExists: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<OPFSService>;

    quantityTakeoffOPFSServiceMock = {
      downloadConnectModels: jest.fn(),
      processConnectFilesData: jest.fn(),
      loadEstimateItems: jest.fn(),
      ngOnDestroy: jest.fn(),
      addTakeoffEntries: jest.fn(),
      getModel3DIndicesAssociatedWithTakeoffItem$: jest.fn(),
      performTakeoffDeletion: jest.fn(),
      updateEstimateItem: jest.fn(),
      updateEstimateElement: jest.fn(),
      updateEstimateElementOnItemTypeChange: jest.fn(),
    } as unknown as jest.Mocked<QuantityTakeoffOPFSService>;

    featureFlagsApiMock = {
      getFlagStatus: jest.fn(),
    } as unknown as jest.Mocked<FeatureFlagsApi>;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        QuantityTakeoffManagerEffects,
        provideMockActions(() => actions$),
        provideMockStore({
          initialState: {
            [QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY]: featureState,
          },
        }),
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceStub },
        { provide: MepToastService, useValue: mepToastService },
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: OPFSService, useValue: opfsServiceMock },
        { provide: QuantityTakeoffOPFSService, useValue: quantityTakeoffOPFSServiceMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(QuantityTakeoffManagerEffects);
    expect(subject).toBeTruthy();
  });

  describe('deleteTakeoff$', () => {
    it('should remove data from store and make a service call to delete takeoff item', (done) => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const id = '1';
      const parentToUpdate = {
        id: 'parent-1',
        estimateId: 'est1',
      } as ConnectFileItem;

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(true));
      
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(true);

      effect.delete3DTakeoffEntry$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
        expect(service.updateTakeoffItem).toHaveBeenCalled();
        expect(quantityTakeoffOPFSService.performTakeoffDeletion).toHaveBeenCalledWith(id, parentToUpdate);
        done();
      });
      
      actions$.next(QuantityTakeoffAction.itemDelete({ id, parentToUpdate }));
    });

    it('should remove data from store and make a service call to delete 3D takeoff parent item (without parentToUpdate)', (done) => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const id = 'parent-item-123';
      const expectedEstimateId = 'test-estimate-id'; // from estimatesApi mock

      let service = TestBed.inject(QuantityTakeoffService);
      const updateSpy = jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(true));
      
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(true);

      const estimatesApi = TestBed.inject(EstimatesApi);
      const estimatesApiSpy = jest.spyOn(estimatesApi, 'selectedEstimateId');

      effect.delete3DTakeoffEntry$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
        
        // Verify estimatesApi.selectedEstimateId() was called
        expect(estimatesApiSpy).toHaveBeenCalled();
        
        // Verify the service was called with correct parameters
        expect(updateSpy).toHaveBeenCalledWith({
          id,
          estimateId: expectedEstimateId, // Should use estimatesApi.selectedEstimateId()
          parentId: null,
          isDeleted: true,
        });
        
        // Verify OPFS cleanup was called
        expect(quantityTakeoffOPFSService.performTakeoffDeletion).toHaveBeenCalledWith(id, undefined);
        
        done();
      });
      
      actions$.next(QuantityTakeoffAction.itemDelete({ id, parentToUpdate: undefined }));
    });

    it('should emit error when API service fails', (done) => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const id = '1';
      const parentToUpdate = {
        id: 'parent-1',
        estimateId: 'est1',
      } as ConnectFileItem;
      
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(false));
      
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion');

      effect.delete3DTakeoffEntry$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(
          QuantityTakeoffAction.takeoffEntryDeleteFailure({ 
            error: new Error('Failed to delete 3D takeoff entry') 
          })
        );
        expect(service.updateTakeoffItem).toHaveBeenCalled();
        // OPFS cleanup should NOT be called when API fails
        expect(quantityTakeoffOPFSService.performTakeoffDeletion).not.toHaveBeenCalled();
        done();
      });
      
      actions$.next(QuantityTakeoffAction.itemDelete({ id, parentToUpdate }));
    });

    it('should emit error when API service throws exception', (done) => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const id = '1';
      const error = new Error('Delete failed');
      
      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(throwError(() => error));
      
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion');

      effect.delete3DTakeoffEntry$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.takeoffEntryDeleteFailure({ error }));
        expect(service.updateTakeoffItem).toHaveBeenCalled();
        // OPFS cleanup should NOT be called when API throws
        expect(quantityTakeoffOPFSService.performTakeoffDeletion).not.toHaveBeenCalled();
        done();
      });
      
      actions$.next(QuantityTakeoffAction.itemDelete({ id, parentToUpdate: undefined }));
    });

    it('should emit error when OPFS cleanup fails after successful API call', (done) => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const id = '1';
      const parentToUpdate = {
        id: 'parent-1',
        estimateId: 'est1',
      } as ConnectFileItem;

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(true));
      
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(false);

      effect.delete3DTakeoffEntry$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(
          QuantityTakeoffAction.takeoffEntryDeleteFailure({ 
            error: new Error('Failed to update OPFS after 3D takeoff deletion') 
          })
        );
        expect(service.updateTakeoffItem).toHaveBeenCalled();
        expect(quantityTakeoffOPFSService.performTakeoffDeletion).toHaveBeenCalledWith(id, parentToUpdate);
        done();
      });
      
      actions$.next(QuantityTakeoffAction.itemDelete({ id, parentToUpdate }));
    });
  });

  describe('clear3DHighlightsOnManualOrDeselecting$', () => {
    it('should dispatch clear action when selected row is undefined', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      effect.clear3DHighlightsOnManualOrDeselecting$.subscribe((action) => emits.push(action));

      // Dispatch rowSelected with undefined (deselecting)
      actions$.next(QuantityTakeoffAction.rowSelected({ value: undefined }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.clear3DObjectsToHighlight());
    });

    it('should dispatch clear action when selected row has Manual origin', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      effect.clear3DHighlightsOnManualOrDeselecting$.subscribe((action) => emits.push(action));

      const manualRow = {
        id: 'row-1',
        origin: OriginType.manual,
      } as unknown as QuantityTakeoffItem;

      actions$.next(QuantityTakeoffAction.rowSelected({ value: manualRow }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.clear3DObjectsToHighlight());
    });

    it('should NOT emit when selected row origin is not Manual', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      effect.clear3DHighlightsOnManualOrDeselecting$.subscribe((action) => emits.push(action));

      const modelRow = {
        id: 'row-2',
        origin: OriginType.model3D,
      } as unknown as QuantityTakeoffItem;

      actions$.next(QuantityTakeoffAction.rowSelected({ value: modelRow }));

      expect(emits.length).toBe(0);
    });
  });

  describe('highlightParentElements$', () => {
    test.each([
      [OriginType.model3D, 'ref-model-1', [0, 2, 5]],
      [OriginType.varies, 'ref-varies-1', [10, 20]],
    ])(
      'should dispatch set3DObjectsToHighlight when origin is %s and service returns indices',
      (origin, referenceId, returnedIndices) => {
        const effect = TestBed.inject(QuantityTakeoffManagerEffects);
        const emits: any[] = [];

        const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
        jest
          .spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$')
          .mockReturnValue(of(returnedIndices));

        effect.highlightParentElements$.subscribe((action) => emits.push(action));

        const row = {
          id: 'parent-param',
          parentId: null,
          origin,
          referenceId,
        } as unknown as QuantityTakeoffItem;

        actions$.next(QuantityTakeoffAction.rowSelected({ value: row }));

        expect(emits[0]).toEqual(
          QuantityTakeoffAction.set3DObjectsToHighlight({
            value: { referenceId, modelIndices: returnedIndices },
          })
        );
      }
    );

    test.each([
      ['service returns empty array', () => of([])],
      ['service throws an error', () => throwError(() => new Error('OPFS failure'))],
    ])('should dispatch clear3DObjectsToHighlight when %s', (_caseDescription, responseFactory) => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest
        .spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$')
        .mockReturnValue(responseFactory() as any);

      effect.highlightParentElements$.subscribe((action) => emits.push(action));

      const row = {
        id: 'parent-clear',
        parentId: null,
        origin: OriginType.model3D,
        referenceId: 'ref-clear',
      } as unknown as QuantityTakeoffItem;

      actions$.next(QuantityTakeoffAction.rowSelected({ value: row }));

      // Make intent explicit
      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual(QuantityTakeoffAction.clear3DObjectsToHighlight());
    });
  });

  describe('highlightChildElement$', () => {
    it('should dispatch set3DObjectsToHighlight with the single model index for a child row', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      effect.highlightChildElement$.subscribe((action) => emits.push(action));

      const childRow = {
        id: 'child-1',
        parentId: 'parent-1',
        origin: OriginType.model3D,
        referenceId: 'ref-child',
        model3DItemIdIndex: { idx: 3 },
      } as unknown as QuantityTakeoffItem;

      actions$.next(QuantityTakeoffAction.rowSelected({ value: childRow }));

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.set3DObjectsToHighlight({
          value: { referenceId: 'ref-child', modelIndices: [3] },
        })
      );
    });

    it('should NOT emit when the selected child row has Manual origin', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      effect.highlightChildElement$.subscribe((action) => emits.push(action));

      const manualChildRow = {
        id: 'child-3',
        parentId: 'parent-1',
        origin: OriginType.manual,
        referenceId: 'ref-manual',
        model3DItemIdIndex: { idx: 1 },
      } as unknown as QuantityTakeoffItem;

      actions$.next(QuantityTakeoffAction.rowSelected({ value: manualChildRow }));

      expect(emits.length).toBe(0);
    });
  });

  describe('removePropertyChangeset$', () => {
    it('should reset property successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const removePropertyChangesetRequest: ChangeSetUpdateRequest = { 
        id: '1', 
        estimateId: 'est1',
        changeset: {
          fieldName: 'count',
          value: null
        }
      };

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(true));

      effect.removePropertyChangeset$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.removePropertyChangeset({ removePropertyChangesetRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.setPropertyChangesetRemovalResult({ isSuccess: true }));
    });

    it('should handle error when updating takeoff item fails', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const removePropertyChangesetRequest: ChangeSetUpdateRequest = { 
        id: '1', 
        estimateId: 'est1',
        changeset: {
          fieldName: 'count',
          value: null
        }
      };

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(throwError('Update failed'));

      effect.removePropertyChangeset$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.removePropertyChangeset({ removePropertyChangesetRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.setPropertyChangesetRemovalResult({ isSuccess: false }));
    });
  });

  describe('drawingSelected$', () => {
    it('should set drawing selected to true when feature flag is enabled', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];

      // Mock the feature flag as enabled
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

      effect.drawingSelected$.subscribe((action) => emits.push(action));
      actions$.next(DrawingsEvents.drawingSelected);

      expect(emits[0]).toEqual(QuantityTakeoffAction.setDrawingSelected({ drawingSelected: true }));
    });

    it('should not emit when feature flag is disabled', () => {
      // Mock the feature flag as disabled
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      effect.drawingSelected$.subscribe((action) => emits.push(action));
      actions$.next(DrawingsEvents.drawingSelected);

      expect(emits.length).toBe(0);
    });
  });

  describe('downloadConnectModelsData$', () => {
    it('should download connect models successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
        } as Model3D,
        {
          id: 'model2',
          connectFileId: 'connect2',
          fileDownloadUrl: 'url2',
        } as Model3D,
      ];

      // Mock the OPFS service
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadConnectModels').mockReturnValue(of(true));

      // Subscribe to the effect and trigger the action
      effect.downloadConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.downloadConnectModels({ jobModelsList }));

      // Verify the result
      expect(quantityTakeoffOPFSService.downloadConnectModels).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );
    });

    it('should handle download failure', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
        } as Model3D,
      ];
      const error = new Error('Download failed');

      // Mock the OPFS service to return an error
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadConnectModels').mockReturnValue(throwError(error));

      // Subscribe to the effect and trigger the action
      effect.downloadConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.downloadConnectModels({ jobModelsList }));

      // Verify the error action is dispatched
      expect(quantityTakeoffOPFSService.downloadConnectModels).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.downloadConnectModelsFailure({ error }));
    });
  });

  describe('processConnectModelsData$', () => {
    it('should process connect models data successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
        {
          id: 'model2',
          connectFileId: 'connect2',
          fileDownloadUrl: 'url2',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
      ];

      // Mock the OPFS service
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'processConnectFilesData').mockReturnValue(of(true));

      // Subscribe to the effect and trigger the action
      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );
      actions$.next(QuantityTakeoffAction.processModelUpdates({ jobModelsList }));

      // Verify the result
      expect(quantityTakeoffOPFSService.processConnectFilesData).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.processConnectModelsDataSuccess({
          result: true,
        })
      );
    });

    it('should handle processing failure', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
      ];
      const error = new Error('Processing failed');

      // Mock the OPFS service to return an error
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'processConnectFilesData').mockReturnValue(throwError(error));

      // Subscribe to the effect and trigger the action
      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );

      // Verify the error action is dispatched
      expect(quantityTakeoffOPFSService.processConnectFilesData).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.processConnectModelsDataFailure({ error }));
    });

    it('should handle case when processing returns false', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
      ];

      // Mock the OPFS service to return false (processing failed but no error)
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'processConnectFilesData').mockReturnValue(of(false));

      // Subscribe to the effect and trigger the action
      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );

      // Verify the failure action is dispatched for false result
      expect(quantityTakeoffOPFSService.processConnectFilesData).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.processConnectModelsDataFailure({
          error: new Error('Connect files processing failed'),
        })
      );
    });
  });

  describe('publishTakeoffData$', () => {
    it('should publish takeoff data successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem, { id: 'item2' } as ConnectFileItem];
      const result = true;

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(connectFileItems));
      const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(result));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(quantityTakeoffOPFSService.loadEstimateItems).toHaveBeenCalledWith(['col1', 'col2']);
      expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(connectFileItems);
      expect(emits[0]).toEqual(QuantityTakeoffAction.publishTakeoffDataSuccess({ result }));
    });

    it('should emit failure if publishTakeoffData returns falsey result', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem];

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(connectFileItems));
      const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(undefined));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.publishTakeoffDataFailure({ error: new Error('Failed to publish takeoff data') })
      );
    });

    it('should emit failure if loadEstimateItems throws error', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const error = new Error('loadEstimateItems failed');

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(throwError(error));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.publishTakeoffDataFailure({ error }));
    });

    it('should emit failure if publishTakeoffData throws error', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem];
      const error = new Error('publishTakeoffData failed');

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(connectFileItems));
      const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(throwError(error));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.publishTakeoffDataFailure({ error }));
    });
  });

  describe('addTakeoffEntry$', () => {
  let quantityTakeoffService: QuantityTakeoffService;
  let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
  let effects: QuantityTakeoffManagerEffects;
  
  beforeEach(() => {
    quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
    effects = TestBed.inject(QuantityTakeoffManagerEffects);
  });

  it('should return addTakeoffEntrySuccess when both services succeed', (done) => {
    // Arrange
    const parentItem = {
      id: 'mock-guid-123',
      itemDescription: 'Test Item',
      itemType: 'Object',
      origin: 'Manual',
      count: { value: 2 },
      referenceId: 'ref-123',
      estimateId: 'mock-estimate-id'
    };
    
    const childElement = {
      id: 'mock-guid-456',
      itemDescription: 'Test Item (1)',
      itemType: 'Object',
      origin: 'Manual',
      count: { value: 2 },
      referenceId: 'ref-123',
      parentId: 'mock-guid-123',
      estimateId: 'mock-estimate-id'
    };
    
    const manualTakeoffEntries = [parentItem, childElement];

    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock service calls using jest.spyOn
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      // Effect now filters entries: elements first, then new parents
      expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledTimes(2);
      expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenNthCalledWith(1, [childElement]);
      expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenNthCalledWith(2, [parentItem]);
      done();
    });
  });

  it('should return addTakeoffEntryFailure when API service fails', (done) => {
    // Arrange
    const manualTakeoffEntries = [
      {
        id: 'mock-guid-123',
        itemDescription: 'Test Item',
        itemType: 'Object',
        origin: 'Manual',
        estimateId: 'mock-estimate-id'
      }
    ];
    
    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock API service call to return false using jest.spyOn
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries');

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntryFailure({
          error: new Error('Failed to add takeoff Entries')
        })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      expect(quantityTakeoffOPFSService.addTakeoffEntries).not.toHaveBeenCalled();
      done();
    });
  });

  it('should return addTakeoffEntryFailure when OPFS service throws error', (done) => {
    // Arrange
    const manualTakeoffEntries = [
      {
        id: 'mock-guid-123',
        itemDescription: 'Test Item',
        itemType: 'Object',
        origin: 'Manual',
        estimateId: 'mock-estimate-id'
      }
    ];
    
    const error = new Error('OPFS service error');
    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock service calls using jest.spyOn
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(throwError(() => error));

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntryFailure({ error })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      done();
    });
  });

  it('should return success with false result when OPFS operations fail', (done) => {
    // Arrange
    const manualTakeoffEntries = [
      {
        id: 'mock-guid-123',
        itemDescription: 'Test Item',
        itemType: 'Object',
        origin: 'Manual',
        estimateId: 'mock-estimate-id',
        parentId: 'parent-123' // This is an element
      }
    ];
    
    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock API success but OPFS returns false
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(false));

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntrySuccess({ result: false })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      done();
    });
  });
  });

  describe('updateTakeoffEntry$', () => {
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let effects: QuantityTakeoffManagerEffects;
    
    beforeEach(() => {
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
    });

    describe('Manual Takeoff Updates', () => {
      it('should update manual takeoff item and return updateTakeoffEntrySuccess', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'manual-item-1',
          estimateId: 'est1',
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.manual,
          netSurfaceArea: { 
            value: 5, 
            originalValue: null, 
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²'
          },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'netSurfaceArea';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemPatches: [{
              id: 'manual-item-1',
              field: 'netSurfaceArea',
              updatedValue: { 
                value: 5, 
                originalValue: null, 
                isManuallyEdited: false,
                propertyType: 1,
                unit: 'ft²'
              }
            }]
          });
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            'manual-item-1',
            'netSurfaceArea',
            { 
              value: 5, 
              originalValue: null, 
              isManuallyEdited: false,
              propertyType: 1,
              unit: 'ft²'
            }
          );
          done();
        });
      });

      it('should update manual takeoff element with parent update', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'element-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          itemType: QuantityTakeoffItemType.objectType,
          parentId: 'parent-1',
          netSurfaceArea: { 
            value: 3, 
            originalValue: null, 
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²'
          }
        } as ConnectFileItem;
        const parentToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          itemType: QuantityTakeoffItemType.objectType,
          netSurfaceArea: { 
            value: 10, 
            originalValue: null, 
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²'
          }
        } as ConnectFileItem;
        const propertyName = 'netSurfaceArea';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemPatches: [
              {
                id: 'element-1',
                field: 'netSurfaceArea',
                updatedValue: { 
                  value: 3, 
                  originalValue: null, 
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²'
                }
              },
              {
                id: 'parent-1',
                field: 'netSurfaceArea',
                updatedValue: { 
                  value: 10, 
                  originalValue: null, 
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²'
                }
              }
            ]
          });
          expect(quantityTakeoffOPFSService.updateEstimateElement).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalled();
          done();
        });
      });

      it('should update manual takeoff element without parent update when parent has 3D Model origin', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'element-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          itemType: QuantityTakeoffItemType.objectType,
          parentId: 'parent-1',
          netSurfaceArea: {
            value: 3,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²',
          },
        } as ConnectFileItem;
        const parentToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.model3D, // Parent has 3D Model origin
          itemType: QuantityTakeoffItemType.objectType,
          netSurfaceArea: {
            value: 10,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²',
          },
        } as ConnectFileItem;
        const propertyName = 'netSurfaceArea';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          // Should only include the element patch, not the parent (because parent is 3D Model origin)
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemPatches: [
              {
                id: 'element-1',
                field: 'netSurfaceArea',
                updatedValue: {
                  value: 3,
                  originalValue: null,
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²',
                },
              },
              // Parent patch should NOT be included because parent.origin is model3D
            ],
          });
          expect(quantityTakeoffOPFSService.updateEstimateElement).toHaveBeenCalled();
          // Parent OPFS update should still be called for element edits
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith('parent-1', 'netSurfaceArea', {
            value: 10,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²',
          });
          done();
        });
      });
    });

    describe('3D Model Takeoff Updates', () => {
      it('should update 3D model takeoff item and return updateTakeoffEntrySuccess', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-item-1',
          estimateId: 'est1',
          origin: OriginType.model3D,
          count: { value: 7 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-1',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'count',
              value: '7' // Numbers are stringified for 3D model API
            }
          });
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            '3d-item-1',
            'count',
            { value: 7 }
          );
          done();
        });
      });

      it('should update 3D model element and parent', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-element-1',
          estimateId: 'est1',
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
          parentId: '3d-parent-1',
          length: { value: 15.5 }
        } as ConnectFileItem;
        const parentToUpdate = {
          id: '3d-parent-1',
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
          length: { value: 100.5 }
        } as ConnectFileItem;
        const propertyName = 'length';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-element-1',
            estimateId: 'est1',
            parentId: '3d-parent-1',
            changeset: {
              fieldName: 'length',
              value: '15.5'
            }
          });
          expect(quantityTakeoffOPFSService.updateEstimateElement).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            '3d-parent-1',
            'length',
            { value: 100.5 }
          );
          done();
        });
      });

      it('should handle string values correctly in 3D model updates', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-item-2',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemDescription: 'Updated Description',
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemDescription';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-2',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'itemDescription',
              value: 'Updated Description' // Strings passed as-is
            }
          });
          done();
        });
      });

      it('should handle null values correctly in 3D model updates without stringifying to "null"', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-item-3',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemDescription: null,
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemDescription';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-3',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'itemDescription',
              value: null // null should remain null, not stringified to "null"
            }
          });
          done();
        });
      });
    });

    describe('itemType Updates', () => {
      it('should propagate itemType changes to child elements', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemType: QuantityTakeoffItemType.objectType,
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemType';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange).toHaveBeenCalledWith(
            'parent-1',
            'itemType',
            QuantityTakeoffItemType.objectType
          );
          done();
        });
      });

      it('should return failure if itemType propagation fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemType: QuantityTakeoffItemType.objectType,
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemType';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update OPFS after takeoff entry update') 
            })
          );
          done();
        });
      });
    });

    describe('Error Handling', () => {
      it('should return updateTakeoffEntryFailure when API call fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'item-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          count: { value: 5 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service call to return false
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update takeoff entry') 
            })
          );
          done();
        });
      });

      it('should return updateTakeoffEntryFailure when OPFS update fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'item-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          count: { value: 5 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock API success but OPFS failure
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update OPFS after takeoff entry update') 
            })
          );
          done();
        });
      });

      it('should return updateTakeoffEntryFailure when service throws error', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'item-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          count: { value: 5 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        const error = new Error('Service error');
        
        // Mock service call to throw error
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(throwError(() => error));

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ error })
          );
          done();
        });
      });

      it('should return updateTakeoffEntryFailure when parent OPFS update fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'element-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          parentId: 'parent-1',
          count: { value: 3 }
        } as ConnectFileItem;
        const parentToUpdate = {
          id: 'parent-1',
          count: { value: 10 }
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate 
        });
        
        // Mock element update success but parent update failure
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update OPFS after takeoff entry update') 
            })
          );
          done();
        });
      });
    });
  });

  describe('deleteManualTakeoff$', () => {
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let effects: QuantityTakeoffManagerEffects;
    
    beforeEach(() => {
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
    });

    it('should delete manual takeoff entry and return takeoffEntryDeleteSuccess', (done) => {
      // Arrange
      const id = 'manual-takeoff-123';
      const parentToUpdate = {
        id: 'parent-1',
        origin: OriginType.manual,
        estimateId: 'est1',
      } as ConnectFileItem;
      const action = QuantityTakeoffAction.deleteManualTakeoff({ id, parentToUpdate });
      
      // Mock service calls
      jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
      jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(true);

      // Act
      actions$.next(action);

      // Assert
      effects.deleteManualTakeoff$.pipe(take(1)).subscribe(resultAction => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.takeoffEntryDeleteSuccess()
        );
        expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
          idToDelete: id,
          itemsToUpsert: [parentToUpdate]
        });
        done();
      });
    });

    it('should return takeoffEntryDeleteFailure when service returns false', (done) => {
      // Arrange
      const id = 'manual-takeoff-123';
      const parentToUpdate = undefined;
      const action = QuantityTakeoffAction.deleteManualTakeoff({ id, parentToUpdate });
      
      // Mock service call to return false
      jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));

      // Act
      actions$.next(action);

      // Assert
      effects.deleteManualTakeoff$.pipe(take(1)).subscribe(resultAction => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.takeoffEntryDeleteFailure({ 
            error: new Error('Failed to delete manual takeoff entry') 
          })
        );
        expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
          idToDelete: id,
          itemsToUpsert: undefined
        });
        done();
      });
    });

    it('should return takeoffEntryDeleteFailure when service throws error', (done) => {
      // Arrange
      const id = 'manual-takeoff-123';
      const parentToUpdate = undefined;
      const action = QuantityTakeoffAction.deleteManualTakeoff({ id, parentToUpdate });
      const error = new Error('Service error');
      
      // Mock service call to throw error
      jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(throwError(() => error));

      // Act
      actions$.next(action);

      // Assert
      effects.deleteManualTakeoff$.pipe(take(1)).subscribe(resultAction => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.takeoffEntryDeleteFailure({ error })
        );
        expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
          idToDelete: id,
          itemsToUpsert: undefined
        });
        done();
      });
    });
  });

  describe('autoPublishTakeoffData$', () => {
    let effects: QuantityTakeoffManagerEffects;
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let estimatesApi: EstimatesApi;

    beforeEach(() => {
      jest.useFakeTimers();
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      estimatesApi = TestBed.inject(EstimatesApi);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should auto-publish takeoff data after successful add entry and debounce', (done) => {
      const estimateId = 'estimate-123';
      const mockGridState = {
        columns: [
          { name: 'itemType' },
          { name: 'quantity' },
          { name: 'documentName' }, // Should be filtered out
          { name: 'origin' }, // Should be filtered out
        ]
      };
      const mockItems: ConnectFileItem[] = [{ id: '1', estimateId } as ConnectFileItem];

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, mockGridState);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
        expect(quantityTakeoffOPFSService.loadEstimateItems).toHaveBeenCalledWith(
          ['id', 'jobModelId', 'estimateId', 'itemType', 'quantity'],
          estimateId
        );
        expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(mockItems, estimateId);
        done();
      });

      actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
      
      // Advance timers past debounce period
      jest.advanceTimersByTime(30000);
    });

    it('should handle publish failure and retry', (done) => {
      const estimateId = 'estimate-456';
      const mockGridState = { columns: [{ name: 'itemType' }] };
      const mockItems: ConnectFileItem[] = [{ id: '2', estimateId } as ConnectFileItem];
      const error = new Error('Publish failed');

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, mockGridState);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(throwError(() => error));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataFailure({ error, estimateId }));
        // Verify retry was attempted (3 times)
        expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledTimes(4); // Initial + 3 retries
        done();
      });

      actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
      
      // Advance timers past debounce period
      jest.advanceTimersByTime(30000);
      // Advance timers for retry delays (1s + 2s + 3s = 6s total)
      jest.advanceTimersByTime(6000);
    });

    it('should skip auto-publish when no estimate is selected', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(null);
      const loadItemsSpy = jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems');
      const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData');

      actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

      // Advance timers - effect should be filtered out before debounce
      jest.advanceTimersByTime(30000);

      // Verify no service calls were made
      expect(loadItemsSpy).not.toHaveBeenCalled();
      expect(publishSpy).not.toHaveBeenCalled();
    });

    it('should include required columns even when grid state is empty', (done) => {
      const estimateId = 'estimate-789';
      const mockItems: ConnectFileItem[] = [{ id: '3', estimateId } as ConnectFileItem];

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, null);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
        // Should only have required columns when grid state is null
        expect(quantityTakeoffOPFSService.loadEstimateItems).toHaveBeenCalledWith(
          ['id', 'jobModelId', 'estimateId'],
          estimateId
        );
        done();
      });

      actions$.next(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
      
      // Advance timers past debounce period
      jest.advanceTimersByTime(30000);
    });

    describe('Trigger Points', () => {
      it('should trigger auto-publish on addTakeoffEntrySuccess', (done) => {
        const estimateId = 'estimate-trigger-1';
        const mockItems: ConnectFileItem[] = [{ id: 'item1', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(mockItems, estimateId);
          done();
        });

        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on updateTakeoffEntrySuccess', (done) => {
        const estimateId = 'estimate-trigger-2';
        const mockItems: ConnectFileItem[] = [{ id: 'item2', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on takeoffEntryDeleteSuccess', (done) => {
        const estimateId = 'estimate-trigger-3';
        const mockItems: ConnectFileItem[] = [{ id: 'item3', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on processConnectModelsDataSuccess', (done) => {
        const estimateId = 'estimate-trigger-4';
        const mockItems: ConnectFileItem[] = [{ id: 'item4', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.processConnectModelsDataSuccess({ result: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on setPropertyChangesetRemovalResult', (done) => {
        const estimateId = 'estimate-trigger-5';
        const mockItems: ConnectFileItem[] = [{ id: 'item5', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.setPropertyChangesetRemovalResult({ isSuccess: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on setCurrentGridState', (done) => {
        const estimateId = 'estimate-trigger-6';
        const mockItems: ConnectFileItem[] = [{ id: 'item6', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [{ name: 'itemType' }] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.setCurrentGridState({ gridState: { columns: [{ name: 'itemType' }] } }));
        jest.advanceTimersByTime(30000);
      });
    });

    describe('Multi-Estimate Scenarios (groupBy + mergeMap)', () => {
      it('should independently sync multiple estimates when switched within debounce period', (done) => {
        const itemsA: ConnectFileItem[] = [{ id: 'itemA', estimateId: 'estimate-A' } as ConnectFileItem];
        const itemsB: ConnectFileItem[] = [{ id: 'itemB', estimateId: 'estimate-B' } as ConnectFileItem];

        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems')
          .mockImplementation((fields, estimateId) => {
            if (estimateId === 'estimate-A') return of(itemsA);
            if (estimateId === 'estimate-B') return of(itemsB);
            return of([]);
          });

        const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));
        const estimateIdSpy = jest.spyOn(estimatesApi, 'selectedEstimateId');

        const results: any[] = [];
        effects.autoPublishTakeoffData$.subscribe((action) => {
          results.push(action);
          if (results.length === 2) {
            // Both estimates should have synced independently
            expect(results).toEqual([
              QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-A' }),
              QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-B' }),
            ]);
            expect(publishSpy).toHaveBeenCalledWith(itemsA, 'estimate-A');
            expect(publishSpy).toHaveBeenCalledWith(itemsB, 'estimate-B');
            done();
          }
        });

        // Simulate editing estimate A at t=0s
        estimateIdSpy.mockReturnValue('estimate-A');
        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

        // Simulate switching to estimate B at t=15s (within 30s debounce)
        jest.advanceTimersByTime(15000);
        estimateIdSpy.mockReturnValue('estimate-B');
        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
        
        // Advance to t=30s (estimate A syncs)
        jest.advanceTimersByTime(15000);
        
        // Advance to t=45s (estimate B syncs)
        jest.advanceTimersByTime(15000);
      });

      it('should cancel outdated sync when same estimate receives new edits within debounce', (done) => {
        const items: ConnectFileItem[] = [{ id: 'itemX', estimateId: 'estimate-X' } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-X');
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(items));
        const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-X' }));
          // Should only publish once (second edit should have reset debounce)
          expect(publishSpy).toHaveBeenCalledTimes(1);
          done();
        });

        // First edit at t=0s
        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

        // Second edit at t=20s (should reset debounce, canceling first sync)
        jest.advanceTimersByTime(20000);
        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
        
        // Advance final 30s for debounce to complete
        jest.advanceTimersByTime(30000);
      });

      it('should handle concurrent syncs for different estimates without interference', (done) => {
        const itemsA: ConnectFileItem[] = [{ id: 'A1', estimateId: 'estimate-concurrent-A' } as ConnectFileItem];
        const itemsB: ConnectFileItem[] = [{ id: 'B1', estimateId: 'estimate-concurrent-B' } as ConnectFileItem];
        const itemsC: ConnectFileItem[] = [{ id: 'C1', estimateId: 'estimate-concurrent-C' } as ConnectFileItem];

        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems')
          .mockImplementation((fields, estimateId) => {
            if (estimateId === 'estimate-concurrent-A') return of(itemsA);
            if (estimateId === 'estimate-concurrent-B') return of(itemsB);
            if (estimateId === 'estimate-concurrent-C') return of(itemsC);
            return of([]);
          });

        const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));
        const estimateIdSpy = jest.spyOn(estimatesApi, 'selectedEstimateId');

        const results: any[] = [];
        effects.autoPublishTakeoffData$.subscribe((action) => {
          results.push(action);
          if (results.length === 3) {
            // All three estimates should have synced independently
            expect(results).toContainEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-A' }));
            expect(results).toContainEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-B' }));
            expect(results).toContainEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-C' }));
            expect(publishSpy).toHaveBeenCalledTimes(3);
            done();
          }
        });

        // Edit estimate A at t=0s
        estimateIdSpy.mockReturnValue('estimate-concurrent-A');
        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

        // Edit estimate B at t=10s
        jest.advanceTimersByTime(10000);
        estimateIdSpy.mockReturnValue('estimate-concurrent-B');
        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));

        // Edit estimate C at t=20s
        jest.advanceTimersByTime(10000);
        estimateIdSpy.mockReturnValue('estimate-concurrent-C');
        actions$.next(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
        
        // Advance to t=30s (estimate A syncs)
        jest.advanceTimersByTime(10000);
        
        // Advance to t=40s (estimate B syncs)
        jest.advanceTimersByTime(10000);
        
        // Advance to t=50s (estimate C syncs)
        jest.advanceTimersByTime(10000);
      });
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
