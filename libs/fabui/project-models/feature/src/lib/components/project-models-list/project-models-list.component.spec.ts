import { signal, WritableSignal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  FabricationModelsStore,
  ModelSyncState,
  OtherModelsStore,
  ProjectModelsFacade,
} from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { ProjectModelsListComponent } from './project-models-list.component';

const createModel = (overrides: Partial<IModel> = {}): IModel => ({
  id: 'model-1',
  projectId: 'project-1',
  trimbleConnect: { projectId: null, region: '' },
  modelId: 'tc-model-1',
  versionId: 'v1',
  revision: 1,
  size: 100,
  name: 'Test Model',
  path: '/path/to/model',
  ingested: false,
  outdated: false,
  createInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  updateInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  ...overrides,
});

interface StoreMock {
  models: WritableSignal<IModel[]>;
  loading: WritableSignal<boolean>;
  hasMore: WritableSignal<boolean>;
  loadPage: jest.Mock;
  loadMore: jest.Mock;
  reset: jest.Mock;
}

const createStoreMock = (): StoreMock => ({
  models: signal<IModel[]>([]),
  loading: signal(false),
  hasMore: signal(false),
  loadPage: jest.fn(),
  loadMore: jest.fn(),
  reset: jest.fn(),
});

describe('ProjectModelsListComponent', () => {
  let fixture: ComponentFixture<ProjectModelsListComponent>;
  let component: ProjectModelsListComponent;
  let fabricationStore: StoreMock;
  let otherStore: StoreMock;
  let routerMock: Router;
  let modelSyncStateSubject: BehaviorSubject<ModelSyncState>;
  let projectModelsFacadeMock: ProjectModelsFacade;

  const createComponent = () => {
    fixture = TestBed.createComponent(ProjectModelsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(() => {
    jest.resetAllMocks();
    URL.revokeObjectURL = jest.fn<typeof URL.revokeObjectURL>();

    fabricationStore = createStoreMock();
    otherStore = createStoreMock();
    routerMock = MockService(Router, { navigate: jest.fn() });
    modelSyncStateSubject = new BehaviorSubject<ModelSyncState>('idle');
    projectModelsFacadeMock = MockService(ProjectModelsFacade, {
      modelSyncState$: modelSyncStateSubject.asObservable(),
      createModelSyncSignalR: jest.fn(),
      disconnectModelSyncSignalR: jest.fn(),
      startModelSync: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [ProjectModelsListComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: routerMock },
        { provide: TRIMBLE_CONNECT_API_URI, useValue: 'https://mock-connect-uri' },
      ],
    }).overrideComponent(ProjectModelsListComponent, {
      set: {
        template: '<div></div>',
        //--- replace component-level providers to prevent real store instantiation
        providers: [
          { provide: FabricationModelsStore, useValue: fabricationStore },
          { provide: OtherModelsStore, useValue: otherStore },
          { provide: ProjectModelsFacade, useValue: projectModelsFacadeMock },
        ],
      },
    });
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('projectId effect', () => {
    it('should call loadPage on both stores when projectId is set', () => {
      createComponent();

      fixture.componentRef.setInput('projectId', 'project-123');
      fixture.detectChanges();

      expect(fabricationStore.loadPage).toHaveBeenCalledWith('project-123', 0);
      expect(otherStore.loadPage).toHaveBeenCalledWith('project-123', 0);
      expect(projectModelsFacadeMock.createModelSyncSignalR).toHaveBeenCalledWith('project-123');
    });

    it('should call reset on both stores when projectId is null', () => {
      createComponent();
      // projectId defaults to null → effect fires immediately on creation

      expect(fabricationStore.reset).toHaveBeenCalled();
      expect(otherStore.reset).toHaveBeenCalled();
    });
  });

  describe('initialLoadedModelIds', () => {
    it('should seed loadedModelIds so loaded models toggle load/unload actions', () => {
      createComponent();

      fixture.componentRef.setInput('initialLoadedModelIds', ['model-a', 'model-b']);
      fixture.detectChanges();

      const actions = [
        { id: 'load', display: true },
        { id: 'unload', display: false },
      ];
      const result = component.getItemActions('model-a', actions);

      expect(result.find((a) => a.id === 'load')?.display).toBe(false);
      expect(result.find((a) => a.id === 'unload')?.display).toBe(true);
    });

    it('should emit loadedModelIdsChange when initialLoadedModelIds is set', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.loadedModelIdsChange, 'emit');

      fixture.componentRef.setInput('initialLoadedModelIds', ['model-a']);
      fixture.detectChanges();

      expect(emitSpy).toHaveBeenCalledWith(['model-a']);
    });
  });

  describe('modelCountsLabel', () => {
    it('should return total count as string when models exist', () => {
      fabricationStore.models.set([createModel({ id: 'a' }), createModel({ id: 'b' })]);
      otherStore.models.set([createModel({ id: 'c' })]);
      createComponent();

      expect(component.modelCountsLabel()).toBe('3');
    });

    it('should return "0" when no models exist', () => {
      createComponent();

      expect(component.modelCountsLabel()).toBe('0');
    });
  });

  describe('fabricationModels and otherModels', () => {
    it('should delegate fabricationModels to fabricationStore', () => {
      const models = [createModel({ id: 'a' }), createModel({ id: 'b' })];
      fabricationStore.models.set(models);
      createComponent();

      expect(component.fabricationModels()).toEqual(models);
    });

    it('should delegate otherModels to otherStore', () => {
      const models = [createModel({ id: 'c' })];
      otherStore.models.set(models);
      createComponent();

      expect(component.otherModels()).toEqual(models);
    });
  });

  describe('search filtering', () => {
    it('should return all models when search query is empty', () => {
      const fabrication = [
        createModel({ id: 'fab-1', name: 'Pipe Model' }),
        createModel({ id: 'fab-2', name: 'Duct' }),
      ];
      const other = [createModel({ id: 'other-1', name: 'Electrical Rack' })];
      fabricationStore.models.set(fabrication);
      otherStore.models.set(other);
      createComponent();

      expect(component.filteredFabricationModels()).toEqual(fabrication);
      expect(component.filteredOtherModels()).toEqual(other);
    });

    it('should filter models by case-insensitive name contains match', () => {
      fabricationStore.models.set([
        createModel({ id: 'fab-1', name: 'Pipe Main' }),
        createModel({ id: 'fab-2', name: 'Duct Branch' }),
      ]);
      createComponent();

      component.onSearchChange('PIPE');

      expect(component.filteredFabricationModels().map((m) => m.id)).toEqual(['fab-1']);
    });

    it('should filter fabrication and other groups independently with the same query', () => {
      fabricationStore.models.set([
        createModel({ id: 'fab-1', name: 'Alpha Fabrication' }),
        createModel({ id: 'fab-2', name: 'Beta Fabrication' }),
      ]);
      otherStore.models.set([
        createModel({ id: 'other-1', name: 'Alpha Coordination' }),
        createModel({ id: 'other-2', name: 'Gamma Coordination' }),
      ]);
      createComponent();

      component.onSearchChange('alpha');

      expect(component.filteredFabricationModels().map((m) => m.id)).toEqual(['fab-1']);
      expect(component.filteredOtherModels().map((m) => m.id)).toEqual(['other-1']);
    });
  });

  describe('loading', () => {
    it('should be true when fabricationStore is loading', () => {
      fabricationStore.loading.set(true);
      createComponent();

      expect(component.loading()).toBe(true);
    });

    it('should be true when otherStore is loading', () => {
      otherStore.loading.set(true);
      createComponent();

      expect(component.loading()).toBe(true);
    });

    it('should be false when neither store is loading', () => {
      createComponent();

      expect(component.loading()).toBe(false);
    });
  });

  describe('groupActions', () => {
    it('should return default (project-dashboard) actions when context is undefined', () => {
      createComponent();

      const fab = component.fabricationGroupActions();

      expect(fab.find((a) => a.id === 'link')?.display).toBe(true);
      expect(fab.find((a) => a.id === 'load')?.display).toBe(false);
    });

    it('should return project-dashboard actions when context is project-dashboard', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      const fab = component.fabricationGroupActions();
      const other = component.otherGroupActions();

      expect(fab.find((a) => a.id === 'link')?.display).toBe(true);
      expect(other.find((a) => a.id === 'menu')?.display).toBe(false);
    });

    it('should return project-viewer-3d actions when context is project-viewer-3d', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      const fab = component.fabricationGroupActions();
      const other = component.otherGroupActions();

      expect(fab.find((a) => a.id === 'link')?.display).toBe(false);
      expect(fab.find((a) => a.id === 'load')?.display).toBe(true);
      expect(other.find((a) => a.id === 'menu')?.display).toBe(true);
    });
  });

  describe('expandCollapseChange', () => {
    it('should set activeGroup when expanded is true', () => {
      createComponent();

      component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: true } }));

      expect(component.activeGroup()).toBe('other');
    });

    it('should not change activeGroup when expanded is false', () => {
      createComponent();

      component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: false } }));

      expect(component.activeGroup()).toBe('fabrication');
    });
  });

  describe('getItemActions', () => {
    const baseActions = [
      { id: 'load', display: true },
      { id: 'unload', display: false },
      { id: 'link', display: false },
    ];

    it('should return groupActions unchanged when model is not loaded', () => {
      createComponent();

      expect(component.getItemActions('not-loaded-id', baseActions)).toEqual(baseActions);
    });

    it('should hide load, show unload, and leave other actions unchanged when model is loaded', () => {
      createComponent();
      fixture.componentRef.setInput('initialLoadedModelIds', ['loaded-id']);
      fixture.detectChanges();

      const result = component.getItemActions('loaded-id', baseActions);

      expect(result.find((a) => a.id === 'load')?.display).toBe(false);
      expect(result.find((a) => a.id === 'unload')?.display).toBe(true);
      expect(result.find((a) => a.id === 'link')?.display).toBe(false);
    });
  });

  describe('onModelAction', () => {
    it('should always emit modelActionTriggered', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.modelActionTriggered, 'emit');
      const model = createModel({ id: 'model-x' });

      component.onModelAction({ model, action: 'load' });

      expect(emitSpy).toHaveBeenCalledWith({ model, action: 'load' });
    });

    it('should add model to loadedModelIds on load in project-viewer-3d context', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'load' });

      expect(
        component.getItemActions('model-x', [{ id: 'unload', display: false }]).find((a) => a.id === 'unload')?.display
      ).toBe(true);
    });

    it('should not modify loadedModelIds on load in project-dashboard context', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'load' });

      expect(
        component.getItemActions('model-x', [{ id: 'load', display: true }]).find((a) => a.id === 'load')?.display
      ).toBe(true);
    });

    it('should not modify loadedModelIds when model is undefined', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      expect(() => component.onModelAction({ model: undefined, action: 'load' })).not.toThrow();
      expect(() => component.onModelAction({ model: undefined, action: 'unload' })).not.toThrow();
    });

    it('should remove model from loadedModelIds on unload in project-viewer-3d context', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.componentRef.setInput('initialLoadedModelIds', ['model-x']);
      fixture.detectChanges();

      component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'unload' });

      expect(
        component.getItemActions('model-x', [{ id: 'load', display: true }]).find((a) => a.id === 'load')?.display
      ).toBe(true);
    });

    it('should not modify loadedModelIds on unload in project-dashboard context', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.componentRef.setInput('initialLoadedModelIds', ['model-x']);
      fixture.detectChanges();

      component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'unload' });

      // model-x remains loaded — dashboard context does not manage loaded state
      expect(
        component.getItemActions('model-x', [{ id: 'unload', display: false }]).find((a) => a.id === 'unload')?.display
      ).toBe(true);
    });

    it('should emit loadedModelIdsChange after load in project-viewer-3d context', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.loadedModelIdsChange, 'emit');

      component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'load' });
      fixture.detectChanges();

      expect(emitSpy).toHaveBeenCalledWith(['model-x']);
    });
  });

  describe('onModelSelected', () => {
    it('should emit selectedModel', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.selectedModel, 'emit');
      const model = createModel({ id: 'model-x' });

      component.onModelSelected(model);

      expect(emitSpy).toHaveBeenCalledWith(model);
    });

    it('should navigate to viewer-3d when context is project-dashboard and projectId is set', () => {
      createComponent();
      fixture.componentRef.setInput('projectId', 'proj-1');
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      component.onModelSelected(createModel({ id: 'model-x' }));

      expect(routerMock.navigate).toHaveBeenCalledWith(
        ['/projects', 'proj-1', 'viewer-3d'],
        expect.objectContaining({
          queryParams: expect.objectContaining({ modelId: 'model-x', returnUrl: '/projects/proj-1' }),
        })
      );
    });

    it('should not navigate when context is project-viewer-3d', () => {
      createComponent();
      fixture.componentRef.setInput('projectId', 'proj-1');
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      component.onModelSelected(createModel({ id: 'model-x' }));

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate when projectId is null', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      component.onModelSelected(createModel({ id: 'model-x' }));

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });
  });

  describe('navigate3DViewer', () => {
    it('should navigate to viewer-3d when context is project-dashboard and projectId is set', () => {
      createComponent();
      fixture.componentRef.setInput('projectId', 'proj-1');
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      component.navigate3DViewer();

      expect(routerMock.navigate).toHaveBeenCalledWith(
        ['/projects', 'proj-1', 'viewer-3d'],
        expect.objectContaining({
          queryParams: expect.objectContaining({ returnUrl: '/projects/proj-1' }),
        })
      );
    });

    it('should not navigate when context is project-viewer-3d', () => {
      createComponent();
      fixture.componentRef.setInput('projectId', 'proj-1');
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      component.navigate3DViewer();

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate when projectId is null', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      component.navigate3DViewer();

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });
  });

  describe('fetchNewModels', () => {
    it('should call startModelSync when projectId is set', () => {
      createComponent();
      fixture.componentRef.setInput('projectId', 'project-123');
      fixture.detectChanges();

      component.fetchNewModels();

      expect(projectModelsFacadeMock.startModelSync).toHaveBeenCalledWith('project-123');
    });

    it('should not call startModelSync when projectId is not set', () => {
      createComponent();

      component.fetchNewModels();

      expect(projectModelsFacadeMock.startModelSync).not.toHaveBeenCalled();
    });
  });

  describe('getThumbnailUrl', () => {
    it('should return null when modelId is null', () => {
      createComponent();
      expect(component.getThumbnailUrl(null)).toBeNull();
    });

    it('should return null when no thumbnail has been loaded for the modelId', () => {
      createComponent();
      expect(component.getThumbnailUrl('unknown-tc-id')).toBeNull();
    });

    it('should return the blob URL when a thumbnail is present for the modelId', () => {
      createComponent();
      (component as any).thumbnails.set(new Map([['tc-file-1', 'blob:test-url']]));
      expect(component.getThumbnailUrl('tc-file-1')).toBe('blob:test-url');
    });
  });

  describe('thumbnail loading effect', () => {
    it('should call loadThumbnail for each model that has a modelId not yet cached', () => {
      createComponent();
      const loadSpy = jest.spyOn(component as any, 'loadThumbnail').mockResolvedValue(undefined);

      fabricationStore.models.set([createModel({ modelId: 'tc-1' })]);
      otherStore.models.set([createModel({ id: 'model-2', modelId: 'tc-2' })]);
      fixture.detectChanges();

      expect(loadSpy).toHaveBeenCalledWith('tc-1');
      expect(loadSpy).toHaveBeenCalledWith('tc-2');
    });

    it('should not call loadThumbnail for a model whose thumbnail is already cached', () => {
      createComponent();
      (component as any).thumbnails.set(new Map([['tc-1', 'blob:existing']]));
      const loadSpy = jest.spyOn(component as any, 'loadThumbnail').mockResolvedValue(undefined);

      fabricationStore.models.set([createModel({ modelId: 'tc-1' })]);
      fixture.detectChanges();

      expect(loadSpy).not.toHaveBeenCalled();
    });

    it('should not call loadThumbnail for models with a null modelId', () => {
      createComponent();
      const loadSpy = jest.spyOn(component as any, 'loadThumbnail').mockResolvedValue(undefined);

      fabricationStore.models.set([createModel({ modelId: null })]);
      fixture.detectChanges();

      expect(loadSpy).not.toHaveBeenCalled();
    });
  });
});
