import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import {
  FabricationModelsStore,
  ModelSyncState,
  NewModelsStore,
  OtherModelsStore,
  ProjectModelsFacade,
} from '@hcworkspace/fabui/project-models/data-access';
import { IIngestModelResponse, IModel } from '@hcworkspace/fabui/project-models/models';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Subject } from 'rxjs';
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

const TEST_TEMPLATE = `
  <div>
    <modus-wc-icon data-testid="new-header-icon" [name]="activeGroup() === 'new' ? 'expand_more' : 'chevron_right'"></modus-wc-icon>
    <modus-wc-icon
      data-testid="fabrication-header-icon"
      [name]="activeGroup() === 'fabrication' ? 'expand_more' : 'chevron_right'"
    ></modus-wc-icon>
    <modus-wc-icon data-testid="other-header-icon" [name]="activeGroup() === 'other' ? 'expand_more' : 'chevron_right'"></modus-wc-icon>
  </div>
`;

describe('ProjectModelsListComponent', () => {
  let fixture: ComponentFixture<ProjectModelsListComponent>;
  let component: ProjectModelsListComponent;
  let fabricationStore: StoreMock;
  let newStore: StoreMock;
  let otherStore: StoreMock;
  let routerMock: Router;
  let routeQueryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let modelSyncStateSubject: BehaviorSubject<ModelSyncState>;
  let ingestModelSuccessSubject: Subject<{ response: IIngestModelResponse }>;
  let ingestModelFailureSubject: Subject<void>;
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
    newStore = createStoreMock();
    otherStore = createStoreMock();
    routerMock = MockService(Router, {
      navigate: jest.fn<Router['navigate']>(() => Promise.resolve(true)),
    });
    routeQueryParamMap$ = new BehaviorSubject(convertToParamMap({}));
    modelSyncStateSubject = new BehaviorSubject<ModelSyncState>('idle');
    ingestModelSuccessSubject = new Subject<{ response: IIngestModelResponse }>();
    ingestModelFailureSubject = new Subject<void>();
    const projectModelsFacadeOverrides: Partial<ProjectModelsFacade> = {
      modelSyncState$: modelSyncStateSubject.asObservable(),
      ingestModelSuccess$: ingestModelSuccessSubject.asObservable(),
      ingestModelFailure$: ingestModelFailureSubject.asObservable(),
      createModelSyncSignalR: jest.fn(),
      disconnectModelSyncSignalR: jest.fn(),
      startModelSync: jest.fn(),
      ingestModel: jest.fn(),
    };
    projectModelsFacadeMock = MockService(ProjectModelsFacade, projectModelsFacadeOverrides);

    TestBed.configureTestingModule({
      imports: [ProjectModelsListComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: routerMock },
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: routeQueryParamMap$.asObservable(),
          },
        },
        { provide: TRIMBLE_CONNECT_API_URI, useValue: 'https://mock-connect-uri' },
      ],
    }).overrideComponent(ProjectModelsListComponent, {
      set: {
        template: TEST_TEMPLATE,
        //--- replace component-level providers to prevent real store instantiation
        providers: [
          { provide: FabricationModelsStore, useValue: fabricationStore },
          { provide: NewModelsStore, useValue: newStore },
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
      expect(newStore.loadPage).toHaveBeenCalledWith('project-123', 0);
      expect(otherStore.loadPage).toHaveBeenCalledWith('project-123', 0);
      expect(projectModelsFacadeMock.createModelSyncSignalR).toHaveBeenCalledWith('project-123');
    });

    it('should call reset on both stores when projectId is null', () => {
      createComponent();
      // projectId defaults to null → effect fires immediately on creation

      expect(fabricationStore.reset).toHaveBeenCalled();
      expect(newStore.reset).toHaveBeenCalled();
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

  describe('viewer-3d route model focus', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.runOnlyPendingTimers();
      jest.useRealTimers();
    });

    it('should identify model group from modelId query param and set activeGroup to fabrication', () => {
      routeQueryParamMap$.next(convertToParamMap({ modelId: 'fab-1' }));
      fabricationStore.models.set([createModel({ id: 'fab-1' })]);
      createComponent();

      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      expect(component.activeGroup()).toBe('fabrication');
    });

    it('should identify model group from modelId query param and set activeGroup to new', () => {
      routeQueryParamMap$.next(convertToParamMap({ modelId: 'new-1' }));
      newStore.models.set([createModel({ id: 'new-1' })]);
      createComponent();

      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      expect(component.activeGroup()).toBe('new');
    });

    it('should scroll matched model row into view when query param model is found', () => {
      routeQueryParamMap$.next(convertToParamMap({ modelId: 'fab-1' }));
      fabricationStore.models.set([createModel({ id: 'fab-1' })]);
      createComponent();

      const scrollIntoView = jest.fn();
      const querySelectorSpy = jest
        .spyOn((component as any).hostElement.nativeElement, 'querySelector')
        .mockReturnValue({ scrollIntoView } as unknown as HTMLElement);

      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();
      jest.runOnlyPendingTimers();

      expect(querySelectorSpy).toHaveBeenCalledWith('[data-model-row-id="fab-1"]');
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'nearest' });
    });

    it('should not change activeGroup when query param model cannot be found', () => {
      routeQueryParamMap$.next(convertToParamMap({ modelId: 'missing-model-id' }));
      createComponent();

      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      expect(component.activeGroup()).toBe('fabrication');
    });

    it('should apply route model focus only once and not force activeGroup again', () => {
      routeQueryParamMap$.next(convertToParamMap({ modelId: 'fab-1' }));
      fabricationStore.models.set([createModel({ id: 'fab-1' })]);
      createComponent();

      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();
      jest.runOnlyPendingTimers();

      component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: true } }));
      fabricationStore.models.set([createModel({ id: 'fab-1' }), createModel({ id: 'fab-2' })]);
      fixture.detectChanges();
      jest.runOnlyPendingTimers();

      expect(component.activeGroup()).toBe('other');
    });
  });

  describe('modelCountsLabel', () => {
    it('should return total count as string when models exist', () => {
      fabricationStore.models.set([createModel({ id: 'a' }), createModel({ id: 'b' })]);
      newStore.models.set([createModel({ id: 'n1' })]);
      otherStore.models.set([createModel({ id: 'c' })]);
      createComponent();

      expect((component as any).modelCountsLabel()).toBe('4');
    });

    it('should return "0" when no models exist', () => {
      createComponent();

      expect((component as any).modelCountsLabel()).toBe('0');
    });
  });

  describe('fabricationModels, newModels, and otherModels', () => {
    it('should delegate fabricationModels to fabricationStore', () => {
      const models = [createModel({ id: 'a' }), createModel({ id: 'b' })];
      fabricationStore.models.set(models);
      createComponent();

      expect(component.fabricationModels()).toEqual(models);
    });

    it('should delegate newModels to newStore', () => {
      const models = [createModel({ id: 'n1' })];
      newStore.models.set(models);
      createComponent();

      expect(component.newModels()).toEqual(models);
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
      const newModels = [createModel({ id: 'new-1', name: 'New IFC Model' })];
      const other = [createModel({ id: 'other-1', name: 'Electrical Rack' })];
      fabricationStore.models.set(fabrication);
      newStore.models.set(newModels);
      otherStore.models.set(other);
      createComponent();

      expect(component.filteredFabricationModels()).toEqual(fabrication);
      expect(component.filteredNewModels()).toEqual(newModels);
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

    it('should filter fabrication, new, and other groups independently with the same query', () => {
      fabricationStore.models.set([
        createModel({ id: 'fab-1', name: 'Alpha Fabrication' }),
        createModel({ id: 'fab-2', name: 'Beta Fabrication' }),
      ]);
      newStore.models.set([
        createModel({ id: 'new-1', name: 'Alpha New' }),
        createModel({ id: 'new-2', name: 'Delta New' }),
      ]);
      otherStore.models.set([
        createModel({ id: 'other-1', name: 'Alpha Coordination' }),
        createModel({ id: 'other-2', name: 'Gamma Coordination' }),
      ]);
      createComponent();

      component.onSearchChange('alpha');

      expect(component.filteredFabricationModels().map((m) => m.id)).toEqual(['fab-1']);
      expect(component.filteredNewModels().map((m) => m.id)).toEqual(['new-1']);
      expect(component.filteredOtherModels().map((m) => m.id)).toEqual(['other-1']);
    });
  });

  describe('loading', () => {
    it('should be true when fabricationStore is loading', () => {
      fabricationStore.loading.set(true);
      createComponent();

      expect(component.loading()).toBe(true);
    });

    it('should be true when newStore is loading', () => {
      newStore.loading.set(true);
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
      const newActions = component.newGroupActions();

      expect(fab.find((a) => a.id === 'link')?.display).toBe(true);
      expect(fab.find((a) => a.id === 'load')?.display).toBe(false);
      expect(newActions.find((a) => a.id === 'link')?.display).toBe(true);
    });

    it('should return project-dashboard actions when context is project-dashboard', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      const fab = component.fabricationGroupActions();
      const newActions = component.newGroupActions();
      const other = component.otherGroupActions();

      expect(fab.find((a) => a.id === 'link')?.display).toBe(true);
      expect(newActions.find((a) => a.id === 'link')?.display).toBe(true);
      expect(other.find((a) => a.id === 'menu')?.display).toBe(false);
    });

    it('should return project-viewer-3d actions when context is project-viewer-3d', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      const fab = component.fabricationGroupActions();
      const newActions = component.newGroupActions();
      const other = component.otherGroupActions();

      expect(fab.find((a) => a.id === 'link')?.display).toBe(false);
      expect(fab.find((a) => a.id === 'load')?.display).toBe(true);
      expect(newActions.find((a) => a.id === 'load')?.display).toBe(true);
      expect(other.find((a) => a.id === 'menu')?.display).toBe(true);
    });
  });

  describe('expandCollapseChange', () => {
    it('should auto-expand new accordion when new models arrive', () => {
      createComponent();

      newStore.models.set([createModel({ id: 'n1' })]);
      fixture.detectChanges();

      expect(component.activeGroup()).toBe('new');
    });

    it('should not change activeGroup when new models list is empty', () => {
      createComponent();

      newStore.models.set([]);
      fixture.detectChanges();

      expect(component.activeGroup()).toBe('fabrication');
    });

    it('should set activeGroup when expanded is true', () => {
      createComponent();

      component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: true } }));

      expect(component.activeGroup()).toBe('other');
    });

    it('should set activeGroup to new when expanded is true for new group', () => {
      createComponent();

      component.expandCollapseChange('new', new CustomEvent('modus-collapse', { detail: { expanded: true } }));

      expect(component.activeGroup()).toBe('new');
    });

    it('should clear activeGroup when expanded is false for the active group', () => {
      createComponent();

      component.expandCollapseChange('fabrication', new CustomEvent('modus-collapse', { detail: { expanded: false } }));

      expect(component.activeGroup()).toBeNull();
    });

    it('should keep activeGroup when expanded is false for a different group', () => {
      createComponent();

      component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: false } }));

      expect(component.activeGroup()).toBe('fabrication');
    });

    it('should show right-arrow icon for collapsed groups', () => {
      createComponent();

      const newIcon = fixture.debugElement.query(By.css('[data-testid="new-header-icon"]')).nativeElement;
      const otherIcon = fixture.debugElement.query(By.css('[data-testid="other-header-icon"]')).nativeElement;

      expect((newIcon as { name: string }).name).toBe('chevron_right');
      expect((otherIcon as { name: string }).name).toBe('chevron_right');
    });

    it('should show down-arrow icon for the expanded group', () => {
      createComponent();

      component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: true } }));
      fixture.detectChanges();

      const otherIcon = fixture.debugElement.query(By.css('[data-testid="other-header-icon"]')).nativeElement;
      const fabricationIcon = fixture.debugElement.query(
        By.css('[data-testid="fabrication-header-icon"]')
      ).nativeElement;

      expect((otherIcon as { name: string }).name).toBe('expand_more');
      expect((fabricationIcon as { name: string }).name).toBe('chevron_right');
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

    it('should clear the open more-actions menu when an action is triggered', () => {
      createComponent();
      component.onMoreActionsMenuVisibilityChange('model-x', true);

      component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'ingest' });

      expect((component as any).openMoreActionsModelId()).toBeNull();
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

    describe('ingest simulation', () => {
      beforeEach(() => {
        jest.useFakeTimers();
      });

      afterEach(() => {
        jest.runOnlyPendingTimers();
        jest.useRealTimers();
      });

      it('should set ingesting to true and initialize progress to 0 when ingest is clicked', () => {
        createComponent();

        component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'ingest' });

        expect((component as any).isIngesting('model-x')).toBe(true);
        expect((component as any).getIngestionPercent('model-x')).toBe(0);
      });

      it('should update ingestion progress over 20 seconds and reset ingesting when complete', () => {
        createComponent();

        component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'ingest' });

        jest.advanceTimersByTime(10000);
        const midwayProgress = (component as any).getIngestionPercent('model-x') as number;
        expect(midwayProgress).toBeGreaterThan(0);
        expect(midwayProgress).toBeLessThan(100);
        expect((component as any).isIngesting('model-x')).toBe(true);

        jest.advanceTimersByTime(10000);

        expect((component as any).isIngesting('model-x')).toBe(false);
        expect((component as any).getIngestionPercent('model-x')).toBe(0);
      });

      it('should support concurrent ingestion for multiple models', () => {
        createComponent();

        component.onModelAction({ model: createModel({ id: 'model-a' }), action: 'ingest' });
        component.onModelAction({ model: createModel({ id: 'model-b' }), action: 'ingest' });

        jest.advanceTimersByTime(6000);

        expect((component as any).isIngesting('model-a')).toBe(true);
        expect((component as any).isIngesting('model-b')).toBe(true);
        expect((component as any).getIngestionPercent('model-a')).toBeGreaterThan(0);
        expect((component as any).getIngestionPercent('model-b')).toBeGreaterThan(0);

        jest.advanceTimersByTime(14000);

        expect((component as any).isIngesting('model-a')).toBe(false);
        expect((component as any).isIngesting('model-b')).toBe(false);
      });

      it('should dispatch facade ingestModel when project and model identifiers are available', () => {
        createComponent();
        fixture.componentRef.setInput('projectId', 'project-123');
        fixture.detectChanges();

        component.onModelAction({
          model: createModel({ id: 'model-x', modelId: 'tc-model-x', versionId: 'version-1' }),
          action: 'ingest',
        });

        expect(projectModelsFacadeMock.ingestModel).toHaveBeenCalledWith({
          projectId: 'project-123',
          modelId: 'tc-model-x',
          versionId: 'version-1',
        });
      });

      it('should keep ingestion active when facade emits ingest success before 20 seconds', () => {
        createComponent();
        fixture.componentRef.setInput('projectId', 'project-123');
        fixture.detectChanges();

        component.onModelAction({
          model: createModel({ id: 'model-x', modelId: 'tc-model-x', versionId: 'version-1' }),
          action: 'ingest',
        });

        expect((component as any).isIngesting('model-x')).toBe(true);

        ingestModelSuccessSubject.next({
          response: {
            projectId: 'project-123',
            modelId: 'tc-model-x',
            versionId: 'version-1',
            addedCount: 1,
            updatedCount: 0,
            removedCount: 0,
          },
        });

        jest.advanceTimersByTime(1000);

        expect((component as any).isIngesting('model-x')).toBe(true);

        jest.advanceTimersByTime(19000);

        expect((component as any).isIngesting('model-x')).toBe(false);
      });

      it('should keep active ingestions visible when facade emits ingest failure before 20 seconds', () => {
        createComponent();
        fixture.componentRef.setInput('projectId', 'project-123');
        fixture.detectChanges();

        component.onModelAction({
          model: createModel({ id: 'model-a', modelId: 'tc-model-a', versionId: 'version-a' }),
          action: 'ingest',
        });
        component.onModelAction({
          model: createModel({ id: 'model-b', modelId: 'tc-model-b', versionId: 'version-b' }),
          action: 'ingest',
        });

        ingestModelFailureSubject.next();

        jest.advanceTimersByTime(1000);

        expect((component as any).isIngesting('model-a')).toBe(true);
        expect((component as any).isIngesting('model-b')).toBe(true);

        jest.advanceTimersByTime(19000);

        expect((component as any).isIngesting('model-a')).toBe(false);
        expect((component as any).isIngesting('model-b')).toBe(false);
      });

      it('should restart ingestion progress when ingest is triggered again for the same model', () => {
        createComponent();

        component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'ingest' });
        jest.advanceTimersByTime(8000);

        expect((component as any).getIngestionPercent('model-x')).toBeGreaterThan(0);

        component.onModelAction({ model: createModel({ id: 'model-x' }), action: 'ingest' });

        expect((component as any).getIngestionPercent('model-x')).toBe(0);
      });
    });
  });

  describe('onMoreActionsMenuVisibilityChange', () => {
    it('should track the model id when a menu becomes visible', () => {
      createComponent();

      component.onMoreActionsMenuVisibilityChange('model-a', true);

      expect((component as any).openMoreActionsModelId()).toBe('model-a');
    });

    it('should replace the tracked model id when a different menu becomes visible', () => {
      createComponent();
      component.onMoreActionsMenuVisibilityChange('model-a', true);

      component.onMoreActionsMenuVisibilityChange('model-b', true);

      expect((component as any).openMoreActionsModelId()).toBe('model-b');
    });

    it('should clear the tracked model id when the active menu becomes hidden', () => {
      createComponent();
      component.onMoreActionsMenuVisibilityChange('model-a', true);

      component.onMoreActionsMenuVisibilityChange('model-a', false);

      expect((component as any).openMoreActionsModelId()).toBeNull();
    });

    it('should keep the active tracked model id when a different menu reports hidden', () => {
      createComponent();
      component.onMoreActionsMenuVisibilityChange('model-a', true);

      component.onMoreActionsMenuVisibilityChange('model-b', false);

      expect((component as any).openMoreActionsModelId()).toBe('model-a');
    });

    it('should ignore visibility changes when model id is null', () => {
      createComponent();

      component.onMoreActionsMenuVisibilityChange(null, true);

      expect((component as any).openMoreActionsModelId()).toBeNull();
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
      newStore.models.set([createModel({ id: 'model-new', modelId: 'tc-3' })]);
      otherStore.models.set([createModel({ id: 'model-2', modelId: 'tc-2' })]);
      fixture.detectChanges();

      expect(loadSpy).toHaveBeenCalledWith('tc-1');
      expect(loadSpy).toHaveBeenCalledWith('tc-2');
      expect(loadSpy).toHaveBeenCalledWith('tc-3');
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

  describe('fabricationModelsWithUpdate and fabricationModelsWithoutUpdate', () => {
    it('should place models whose name starts with L into fabricationModelsWithUpdate', () => {
      fabricationStore.models.set([
        createModel({ id: 'fab-1', name: 'Level 1 Piping' }),
        createModel({ id: 'fab-2', name: 'Duct Branch' }),
        createModel({ id: 'fab-3', name: 'Lower Main' }),
      ]);
      createComponent();

      expect(component.fabricationModelsWithUpdate().map((m) => m.id)).toEqual(['fab-1', 'fab-3']);
    });

    it('should place models whose name does not start with L into fabricationModelsWithoutUpdate', () => {
      fabricationStore.models.set([
        createModel({ id: 'fab-1', name: 'Level 1 Piping' }),
        createModel({ id: 'fab-2', name: 'Duct Branch' }),
        createModel({ id: 'fab-3', name: 'Lower Main' }),
      ]);
      createComponent();

      expect(component.fabricationModelsWithoutUpdate().map((m) => m.id)).toEqual(['fab-2']);
    });

    it('should return empty array from fabricationModelsWithUpdate when no models start with L', () => {
      fabricationStore.models.set([
        createModel({ id: 'fab-1', name: 'Duct Branch' }),
        createModel({ id: 'fab-2', name: 'Pipe Main' }),
      ]);
      createComponent();

      expect(component.fabricationModelsWithUpdate()).toEqual([]);
    });

    it('should respect active search when partitioning models with/without update', () => {
      fabricationStore.models.set([
        createModel({ id: 'fab-1', name: 'Level Piping' }),
        createModel({ id: 'fab-2', name: 'Loop Return' }),
        createModel({ id: 'fab-3', name: 'Duct Branch' }),
      ]);
      createComponent();

      component.onSearchChange('loop');
      fixture.detectChanges();

      expect(component.fabricationModelsWithUpdate().map((m) => m.id)).toEqual(['fab-2']);
      expect(component.fabricationModelsWithoutUpdate()).toEqual([]);
    });

    it('should treat a null model name as not having a new version', () => {
      fabricationStore.models.set([createModel({ id: 'fab-1', name: null as unknown as string })]);
      createComponent();

      expect(component.fabricationModelsWithUpdate()).toEqual([]);
      expect(component.fabricationModelsWithoutUpdate().map((m) => m.id)).toEqual(['fab-1']);
    });
  });

  describe('fabricationGroupActionsWithUpdate', () => {
    it('should include all base fabrication actions plus an update action', () => {
      createComponent();

      const withUpdate = component.fabricationGroupActionsWithUpdate();
      const base = component.fabricationGroupActions();

      expect(withUpdate.length).toBe(base.length + 1);
      expect(withUpdate.find((a) => a.id === 'update')).toBeDefined();
    });

    it('should set update action display to true in project-viewer-3d context', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-viewer-3d');
      fixture.detectChanges();

      expect(component.fabricationGroupActionsWithUpdate().find((a) => a.id === 'update')?.display).toBe(true);
    });

    it('should set update action display to false in project-dashboard context', () => {
      createComponent();
      fixture.componentRef.setInput('context', 'project-dashboard');
      fixture.detectChanges();

      expect(component.fabricationGroupActionsWithUpdate().find((a) => a.id === 'update')?.display).toBe(false);
    });

    it('should preserve the base fabrication actions unchanged', () => {
      createComponent();

      const withUpdate = component.fabricationGroupActionsWithUpdate();
      const base = component.fabricationGroupActions();

      base.forEach((action) => {
        const inWithUpdate = withUpdate.find((a) => a.id === action.id);
        expect(inWithUpdate).toEqual(action);
      });
    });
  });
});
