import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import {
  LayerMetadata,
  LayerNode,
  LayerTemplate,
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
  LayerToImport,
  LayerTreeResponse,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { DefaultLayersProvider } from '../config/default-layers-provider';
import * as LayersActions from './layers.actions';
import { LayersFacade } from './layers.facade';
import { LayersPartialState, LayersState } from './layers.reducer';
import { layersQuery } from './layers.selectors';

describe('LayersFacade', () => {
  const initialState: LayersState = {
    customerLayerForestId: 'customer_forest',
    estimateTreeId: 'customer_tree',
    currentTree: <LayerTreeResponse>{
      forestId: 'f-id',
      name: 'tree-name',
    },
    layers: <LayerNode[]>[
      <LayerNode>{
        forestId: 'f-id',
        treeId: 't-id',
        nodeName: 'node-1',
        metadata: <LayerMetadata>{
          styleReferenceId: 'style-ref-id',
        },
      },
    ],
    treeLoaded: true,
    nodesLoaded: true,
    isCreateOrEditLayerPopupVisible: false,
    isLayerSaveInProgress: false,
    manageLayersVisible: false,
    isLayerDeleteInProgress: false,
    selectedLayerId: null,
    activeLayerId: null,
    customerLayerTemplateForestId: null,
    layerTemplates: [],
    isSaveTemplateDialogOpen: false,
    isImportLayerTemplatePopupVisible: false,
    isLayerTemplateSaveInProgress: false,
  };
  let store: MockStore<LayersPartialState>;

  let licenseApi: LicenseApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let annotationStylesApi: AnnotationStylesApi;
  let licenseAccountIdSignal: WritableSignal<string>;
  let regionSignal: WritableSignal<Region>;
  let defaultLayersProvider: DefaultLayersProvider;
  let companyStylesSignal: WritableSignal<Style[]>;

  beforeEach(() => {
    licenseAccountIdSignal = signal<string>(null);
    regionSignal = signal<Region>(null);
    companyStylesSignal = signal<Style[]>([]);

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: regionSignal,
    });

    annotationStylesApi = MockService(AnnotationStylesApi, {
      companyStyles: companyStylesSignal,
    });

    licenseApi = MockService(LicenseApi, {
      licenseAccountId: licenseAccountIdSignal,
    });

    defaultLayersProvider = MockService(DefaultLayersProvider, {
      getDefaultLayerTemplatesByRegion(region) {
        return [];
      },
    });

    TestBed.configureTestingModule({
      providers: [
        LayersFacade,
        provideMockStore({ initialState }),
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: DefaultLayersProvider, useValue: defaultLayersProvider },
        { provide: LicenseApi, useValue: licenseApi },
      ],
    });

    store = TestBed.inject(Store) as MockStore<LayersPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('constructor', () => {
    it('should dispatch loadCompanyStyles action when initialized', async () => {
      jest.useFakeTimers();
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([{ name: 'Electrical 1', id: 'style-id-1' } as Style]);

      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: 'Layer template',
        metadata: {
          description: 'Electrical layers',
          industries: ['Electrical', 'ICT'],
        },
        layers: [{ nodeName: 'Electrical 1', metadata: { styleReferenceId: 'style-id-1' } }],
      };

      jest.spyOn(defaultLayersProvider, 'getDefaultLayerTemplatesByRegion').mockReturnValue([layerTemplateToCreate]);

      const action = LayersActions.createLayerTemplate({ layerTemplateToCreate });
      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as any)) {
          return of([]);
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(false);
        }
        return EMPTY;
      });

      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      await jest.advanceTimersByTimeAsync(50);
      await jest.runAllTimersAsync();

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);

      jest.useRealTimers();
    });

    it('should dispatch loadCompanyStyles action when initialized with empty layerTemplates', async () => {
      jest.useFakeTimers();
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([{ name: 'Electrical 1', id: 'style-id-1' } as Style]);

      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: 'Layer template',
        metadata: {
          description: 'Electrical layers',
          industries: ['Electrical', 'ICT'],
        },
        layers: [{ nodeName: 'Electrical 1', metadata: { styleReferenceId: 'style-id-1' } }],
      };

      jest.spyOn(defaultLayersProvider, 'getDefaultLayerTemplatesByRegion').mockReturnValue([layerTemplateToCreate]);

      const action = LayersActions.createLayerTemplate({ layerTemplateToCreate });
      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as any)) {
          return of(null); // Emit null to trigger the || [] fallback
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(false);
        }
        return EMPTY;
      });

      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      await jest.advanceTimersByTimeAsync(50);
      await jest.runAllTimersAsync();

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);

      jest.useRealTimers();
    });

    it('should dispatch an action for each layer template to create', async () => {
      jest.useFakeTimers();
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([
        { name: 'Electrical 1', id: 'style-id-1' } as Style,
        { name: 'Mechanical 1', id: 'style-id-2' } as Style,
      ]);

      const layerTemplatesToCreate: LayerTemplateToCreate[] = [
        {
          name: 'Layer template',
          metadata: {
            description: 'Electrical layers',
            industries: ['Electrical', 'ICT'],
          },
          layers: [{ nodeName: 'Electrical 1', metadata: { styleReferenceId: 'style-id-1' } }],
        },
        {
          name: 'Layer template 2',
          metadata: {
            description: 'Mechanical layers',
            industries: ['Mechanical'],
          },
          layers: [{ nodeName: 'Mechanical 1', metadata: { styleReferenceId: 'style-id-2' } }],
        },
      ];

      jest.spyOn(defaultLayersProvider, 'getDefaultLayerTemplatesByRegion').mockReturnValue(layerTemplatesToCreate);

      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as any)) {
          return of([]);
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(false);
        }
        return EMPTY;
      });

      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      jest.advanceTimersByTime(50);
      await jest.runAllTimersAsync();

      expect(mockStore.dispatch).toHaveBeenCalledTimes(2);
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.createLayerTemplate({ layerTemplateToCreate: layerTemplatesToCreate[0] })
      );
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.createLayerTemplate({ layerTemplateToCreate: layerTemplatesToCreate[1] })
      );

      jest.useRealTimers();
    });

    it('should not dispatch createLayerTemplate action when customer already has templates created', async () => {
      jest.useFakeTimers();
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([{ name: 'Electrical 1', id: 'style-id-1' } as Style]);

      const customerCreatedLayerTemplates: LayerTemplateToCreate[] = [
        {
          name: 'Custom Layer template',
          metadata: {
            description: 'Custom electrical layers',
            industries: ['Electrical', 'ICT'],
          },
          layers: [{ nodeName: 'Electrical 1', metadata: { styleReferenceId: 'style-id-1' } }],
        },
        {
          name: 'Custom Layer template 2',
          metadata: {
            description: 'Custom mechanical layers',
            industries: ['Mechanical'],
          },
          layers: [{ nodeName: 'Mechanical 1', metadata: { styleReferenceId: 'style-id-2' } }],
        },
      ];

      const layerTemplatesToCreate: LayerTemplateToCreate[] = [
        {
          name: 'Layer template',
          metadata: {
            description: 'Electrical layers',
            industries: ['Electrical', 'ICT'],
          },
          layers: [{ nodeName: 'Electrical 1', metadata: { styleReferenceId: 'style-id-1' } }],
        },
      ];

      jest.spyOn(defaultLayersProvider, 'getDefaultLayerTemplatesByRegion').mockReturnValue(layerTemplatesToCreate);

      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as unknown)) {
          return of(customerCreatedLayerTemplates);
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(false);
        }
        return EMPTY;
      });

      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      jest.advanceTimersByTime(50);
      await jest.runAllTimersAsync();

      expect(mockStore.dispatch).not.toHaveBeenCalled();

      jest.useRealTimers();
    });

    it('should not dispatch createLayerTemplate action when customer already has styles created', async () => {
      jest.useFakeTimers();
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([{ name: 'Custom User Style', id: 'style-id-custom' } as Style]);

      const layerTemplatesToCreate: LayerTemplateToCreate[] = [
        {
          name: 'Layer template',
          metadata: {
            description: 'Electrical layers',
            industries: ['Electrical', 'ICT'],
          },
          layers: [{ nodeName: 'Electrical 1', metadata: { styleReferenceId: 'style-id-1' } }],
        },
        {
          name: 'Layer template 2',
          metadata: {
            description: 'Mechanical layers',
            industries: ['Mechanical'],
          },
          layers: [{ nodeName: 'Mechanical 1', metadata: { styleReferenceId: 'style-id-2' } }],
        },
      ];

      jest.spyOn(defaultLayersProvider, 'getDefaultLayerTemplatesByRegion').mockReturnValue(layerTemplatesToCreate);

      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as unknown)) {
          return of([]);
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(false);
        }
        return EMPTY;
      });

      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      jest.advanceTimersByTime(50);
      await jest.runAllTimersAsync();

      expect(mockStore.dispatch).not.toHaveBeenCalled();

      jest.useRealTimers();
    });

    it('should filter out default, annotations & notes and annotaties en notities styles', async () => {
      jest.useFakeTimers();
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([
        { name: 'Default', id: 'style-id-default' },
        { name: 'Annotations & Notes', id: 'style-id-annotations-notes' },
        { name: 'Branch Wiring', id: 'style-id-1' },
        { name: 'Demolition', id: 'style-id-2' },
      ] as Style[]);

      const layerTemplatesToCreate: LayerTemplateToCreate[] = [
        {
          name: 'Layer template',
          metadata: {
            description: 'Electrical layers',
            industries: ['Electrical', 'ICT'],
          },
          layers: [{ nodeName: 'Branch Wiring', metadata: { styleReferenceId: 'style-id-1' } }],
        },
        {
          name: 'Layer template 2',
          metadata: {
            description: 'Mechanical layers',
            industries: ['Mechanical'],
          },
          layers: [{ nodeName: 'Demolition', metadata: { styleReferenceId: 'style-id-2' } }],
        },
      ];

      jest.spyOn(defaultLayersProvider, 'getDefaultLayerTemplatesByRegion').mockReturnValue(layerTemplatesToCreate);

      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as unknown)) {
          return of([]);
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(false);
        }
        return EMPTY;
      });
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      jest.advanceTimersByTime(50);
      await jest.runAllTimersAsync();

      expect(mockStore.dispatch).toHaveBeenCalledTimes(2);
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.createLayerTemplate({ layerTemplateToCreate: layerTemplatesToCreate[0] })
      );
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.createLayerTemplate({ layerTemplateToCreate: layerTemplatesToCreate[1] })
      );

      jest.useRealTimers();
    });

    it('should not dispatch createLayerTemplate action when layerTemplates are already loaded', async () => {
      jest.useFakeTimers();
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([{ name: 'Electrical 1', id: 'style-id-1' } as Style]);

      const existingLayerTemplate: LayerTemplateToCreate = {
        name: 'Layer template',
        metadata: {
          description: 'Electrical layers',
          industries: ['Electrical', 'ICT'],
        },
        layers: [{ nodeName: 'Electrical 1', metadata: { styleReferenceId: 'style-id-1' } }],
      };

      jest.spyOn(defaultLayersProvider, 'getDefaultLayerTemplatesByRegion').mockReturnValue([existingLayerTemplate]);

      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as unknown)) {
          return of([existingLayerTemplate]);
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(false);
        }
        return EMPTY;
      });

      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      jest.advanceTimersByTime(50);
      await jest.runAllTimersAsync();

      expect(mockStore.dispatch).not.toHaveBeenCalled();

      jest.useRealTimers();
    });

    it('should not dispatch createLayerTemplate action when layerTemplateSaveInProgress is true', async () => {
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([{ name: 'Electrical 1', id: 'style-id-1' } as Style]);

      const mockStore = TestBed.inject(Store);

      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === (layersQuery.getLayerTemplates as unknown)) {
          return of([]);
        }
        if (selector === layersQuery.getIsLayerTemplateSaveInProgress) {
          return of(true);
        }
        return EMPTY;
      });

      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      expect(mockStore.dispatch).not.toHaveBeenCalled();
    });

    it('should not dispatch loadCompanyStyles action when licenseAccountId is not set', async () => {
      licenseAccountIdSignal.set(null);
      regionSignal.set('NL');
      companyStylesSignal.set([{ name: 'Electrical-1', id: 'style-id-1' } as Style]);

      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      expect(mockStore.dispatch).not.toHaveBeenCalled();
    });

    it('should not dispatch loadCompanyStyles action when region is not set', async () => {
      licenseAccountIdSignal.set('test');
      regionSignal.set(null);
      companyStylesSignal.set([{ name: 'Electrical-1', id: 'style-id-1' } as Style]);

      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      expect(mockStore.dispatch).not.toHaveBeenCalled();
    });

    it('should not dispatch loadCompanyStyles action when companyStyles are not set', async () => {
      licenseAccountIdSignal.set('test');
      regionSignal.set('NL');
      companyStylesSignal.set([]);

      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(LayersFacade);

      expect(mockStore.dispatch).not.toHaveBeenCalled();
    });

    [
      {
        license: null,
        region: 'NL',
        companyStyles: [{ name: 'Electrical 1', id: 'style-id-1' } as Style],
        name: 'license',
      },
      {
        license: 'test',
        region: null,
        companyStyles: [{ name: 'Electrical 1', id: 'style-id-1' } as Style],
        name: 'region',
      },
      { license: 'test', region: 'NL', companyStyles: [], name: 'companyStyles' },
    ].forEach((testCase) => {
      it(`test case`, async () => {
        jest.useFakeTimers();
        licenseAccountIdSignal.set(testCase.license);
        regionSignal.set(testCase.region as Region);
        companyStylesSignal.set(testCase.companyStyles);
        jest.spyOn(layersQuery, 'getLayerTemplates').mockImplementation();

        TestBed.inject(LayersFacade);

        await jest.runAllTimersAsync();

        expect(layersQuery.getLayerTemplates).not.toHaveBeenCalled();
        jest.useRealTimers();
      });
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LayersFacade);
    expect(subject).toBeTruthy();
  });

  describe('createLayer', () => {
    it('should dispatch a addLayerNode action with layer and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.createLayer('layer-name', 'style-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.addLayerNode({ layerName: 'layer-name', styleId: 'style-id' })
      );
    });
  });

  describe('toggleCreateLayerDialog ', () => {
    it('should dispatch a toggleCreateLayerDialog action with layer and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.toggleCreateLayerDialog(false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.toggleCreateLayerDialog({ state: false }));
    });
  });

  describe('resetActiveLayer', () => {
    it('should dispatch the action resetActiveLayer', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const action = LayersActions.resetActiveLayer();
      const subject = TestBed.inject(LayersFacade);
      subject.resetActiveLayer();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('toggleManageLayerSlider', () => {
    it('should dispatch a toggleManageLayerSlider action with layer and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.toggleManageLayerSlider(false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.toggleManageLayerSlider({ state: false }));
    });
  });

  describe('setSelectedLayer', () => {
    it('should dispatch a setSelectedLayer action with layer id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);
      const layerId = 'layer-id-1';

      subject.setSelectedLayer(layerId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.setSelectedLayer({ layerId }));
    });
  });

  describe('clearSelectedLayer', () => {
    it('should dispatch a clearSelectedLayer action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.clearSelectedLayer();

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.clearSelectelayer());
    });
  });

  describe('deleteLayer', () => {
    it('should dispatch a deleteLayer action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.deleteLayer();

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.deleteLayer());
    });
  });

  describe('editLayer', () => {
    it('should dispatch a editLayerNode action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.editLayer('layer-id', 'layer-name', 'style-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.editLayerNode({ layerId: 'layer-id', layerName: 'layer-name', styleId: 'style-id' })
      );
    });
  });

  describe('setActiveLayer', () => {
    it('should dispatch the action setActiveLayer', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const action = LayersActions.setActiveLayer({ layerId: 'test' });
      const subject = TestBed.inject(LayersFacade);
      subject.setActiveLayer('test');
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('layers$', () => {
    it('should provide all the layers from state', () => {
      const mockLayers = [
        <LayerNode>{
          forestId: 'f-id',
          treeId: 't-id',
          nodeName: 'node-1',
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-ref-id',
          },
        },
      ];
      const store = TestBed.inject(MockStore);
      store.overrideSelector(layersQuery.getAllSortedLayers, mockLayers);

      const subject = TestBed.inject(LayersFacade);

      const emits = [];
      subject.layers$.subscribe((id) => emits.push(id));
      expect(emits[0]).toEqual(mockLayers);
    });
  });

  describe('setLayerStyle', () => {
    it('should dispatch a setLayerStyle action with layer name, layer id and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.setLayerStyle('layer-name', 'layer-id', 'style-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.setLayerStyle({ layerName: 'layer-name', layerId: 'layer-id', styleId: 'style-id' })
      );
    });
  });

  describe('layerTemplates$', () => {
    it('should provide all the layer templates from state', () => {
      const mockLayerTemplates = [
        <LayerTemplate>{
          name: 'Layer template',
        },
      ];

      // Fix: Use select spy instead of overrideSelector which causes the TypeError
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'select').mockImplementation((selector) => {
        if (selector === (layersQuery.getLayerTemplates as unknown)) {
          return of(mockLayerTemplates);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(LayersFacade);

      const emits = [];
      subject.layerTemplates$.subscribe((id) => emits.push(id));
      expect(emits[0]).toEqual(mockLayerTemplates);
    });
  });

  describe('toggleSaveLayerTemplateDialog', () => {
    it('should dispatch the action toggleSaveLayerTemplateDialog', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');
      const action = LayersActions.toggleSaveLayerTemplateDialog();

      const subject = TestBed.inject(LayersFacade);
      subject.toggleSaveLayerTemplateDialog();

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('createLayerTemplate', () => {
    it('should dispatch the action createLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplate = <LayerTemplateToCreate>{ name: 'Layer template' };
      const action = LayersActions.createLayerTemplate({ layerTemplateToCreate: layerTemplate });

      const subject = TestBed.inject(LayersFacade);
      subject.createLayerTemplate(layerTemplate);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('updateLayerTemplate', () => {
    it('should dispatch the action updateLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplateToUpdate = { name: 'Layer template' } as LayerTemplateToUpdate;
      const action = LayersActions.updateLayerTemplate({ layerTemplateToUpdate });

      const subject = TestBed.inject(LayersFacade);
      subject.updateLayerTemplate(layerTemplateToUpdate);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('loadLayerTemplateLayerNodes', () => {
    it('should dispatch the action loadLayerTemplateLayerNodes', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplateId = 'layer-template-id';
      const action = LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId });

      const subject = TestBed.inject(LayersFacade);
      subject.loadLayerTemplateLayerNodes(layerTemplateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('deleteLayerTemplate', () => {
    it('should dispatch the action deleteLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplateId = 'layer-template-id';
      const action = LayersActions.deleteLayerTemplate({ layerTemplateId });

      const subject = TestBed.inject(LayersFacade);
      subject.deleteLayerTemplate(layerTemplateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('toggleImportLayerTemplateDialog', () => {
    it('should dispatch the action toggleImportLayerTemplateDialog', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');
      const action = LayersActions.toggleImportLayerTemplateDialog();

      const subject = TestBed.inject(LayersFacade);
      subject.toggleImportLayerTemplateDialog();

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('importLayerTemplate', () => {
    it('should dispatch the action importLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layersToImport: LayerToImport[] = [{ name: 'Layer template', metadata: { styleReferenceId: 'style-id' } }];
      const action = LayersActions.importLayersFromLayerTemplate({ layersToImport });

      const subject = TestBed.inject(LayersFacade);
      subject.importLayersFromLayerTemplate(layersToImport);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });
});
