import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupUser,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AnnotationFiltersPanelComponent } from './annotation-filters-panel.component';

describe('AnnotationFiltersPanelComponent', () => {
  let component: AnnotationFiltersPanelComponent;
  let fixture: ComponentFixture<AnnotationFiltersPanelComponent>;
  let annotationsFacade: AnnotationsFacade;
  let annotationLayersApi: AnnotationLayersApi;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      anyFilterTakeoffIds$: EMPTY,
      isEstimatingFilteringEnabled$: EMPTY,
      baseFilters$: EMPTY,
      get baseFilters() {
        return signal<AnnotationFilterState>(null);
      },
      annotationGroups$: EMPTY,
    });

    annotationLayersApi = MockService(AnnotationLayersApi, {
      layers$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        TranslocoLocaleModule,
      ],
      declarations: [AnnotationFiltersPanelComponent, MockComponent(ToggleButtonComponent)],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationFiltersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  describe('anyFilterTakeoffIds$', () => {
    [true, false].forEach((value) => {
      it('should have the value of anyFilterTakeoffIds$ from annotationsFacade', (done) => {
        const userId = 'userId';
        const layerId = 'layerId';
        const baseFilters = {
          users: {
            userId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          layers: {
            layerId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
        annotationsFacade.annotationGroups$ = of([
          {
            user: { id: userId, name: 'user-name' } as AnnotationGroupUser,
          } as AnnotationGroup,
        ] as AnnotationGroup[]);
        const layer = { id: layerId, nodeName: 'layer-name' } as LayerNode;
        annotationLayersApi.layers$ = of([layer]);
        annotationsFacade.anyFilterTakeoffIds$ = of(value);

        createComponent();

        component.anyFilterTakeoffIds$.subscribe((anyFilterTakeoffIds) => {
          expect(anyFilterTakeoffIds).toEqual(value);
          done();
        });
      });
    });
  });

  describe('isEstimatingFilteringEnabled$', () => {
    [true, false].forEach((value) => {
      it('should have the value of isEstimatingFilteringEnabled$ from annotationsFacade', (done) => {
        const userId = 'userId';
        const layerId = 'layerId';
        const baseFilters = {
          users: {
            userId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          layers: {
            layerId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
        annotationsFacade.annotationGroups$ = of([
          {
            user: { id: userId, name: 'user-name' } as AnnotationGroupUser,
          } as AnnotationGroup,
        ] as AnnotationGroup[]);
        const layer = { id: layerId, nodeName: 'layer-name' } as LayerNode;
        annotationLayersApi.layers$ = of([layer]);
        annotationsFacade.isEstimatingFilteringEnabled$ = of(value);

        createComponent();

        component.isEstimatingFilteringEnabled$.subscribe((isEstimatingFilteringEnabled) => {
          expect(isEstimatingFilteringEnabled).toEqual(value);
          done();
        });
      });
    });
  });

  describe('areBaseFiltersDisabled$', () => {
    [
      { anyFilterTakeoffIds: true, isEstimatingFilteringEnabled: true, value: true },
      { anyFilterTakeoffIds: false, isEstimatingFilteringEnabled: true, value: false },
      { anyFilterTakeoffIds: true, isEstimatingFilteringEnabled: false, value: false },
      { anyFilterTakeoffIds: false, isEstimatingFilteringEnabled: false, value: false },
    ].forEach(({ anyFilterTakeoffIds, isEstimatingFilteringEnabled, value }) => {
      it('should disable base filters when filters from desktop application are enabled', (done) => {
        const userId = 'userId';
        const layerId = 'layerId';
        const baseFilters = {
          users: {
            userId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          layers: {
            layerId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
        annotationsFacade.annotationGroups$ = of([
          {
            user: { id: userId, name: 'user-name' } as AnnotationGroupUser,
          } as AnnotationGroup,
        ] as AnnotationGroup[]);
        const layer = { id: layerId, nodeName: 'layer-name' } as LayerNode;
        annotationLayersApi.layers$ = of([layer]);
        annotationsFacade.anyFilterTakeoffIds$ = of(anyFilterTakeoffIds);
        annotationsFacade.isEstimatingFilteringEnabled$ = of(isEstimatingFilteringEnabled);

        createComponent();

        component.areBaseFiltersDisabled$.subscribe((areBaseFiltersDisabled) => {
          expect(areBaseFiltersDisabled).toEqual(value);
          done();
        });
      });
    });
  });

  describe('hasVisibleWorkspaces', () => {
    it('should return true when workspaces exist', () => {
      const baseFilters = {
        users: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {
          workspace1: { checked: true, isVisible: true },
          workspace2: { checked: false, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(() => baseFilters);
      annotationsFacade.annotationGroups$ = of([]);
      annotationLayersApi.layers$ = of([]);

      createComponent();

      expect(component.hasVisibleWorkspaces()).toBe(true);
    });

    it('should return false when workspaces object is empty', () => {
      const baseFilters = {
        users: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(() => baseFilters);
      annotationsFacade.annotationGroups$ = of([]);
      annotationLayersApi.layers$ = of([]);

      createComponent();

      expect(component.hasVisibleWorkspaces()).toBe(false);
    });
  });

  describe('hasVisiblePathways', () => {
    it('should return true when pathways exist', () => {
      const baseFilters = {
        users: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {
          pathway1: { checked: true, isVisible: true },
          pathway2: { checked: false, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
      annotationsFacade.annotationGroups$ = of([]);
      annotationLayersApi.layers$ = of([]);

      createComponent();

      expect(component.hasVisiblePathways()).toBe(true);
    });

    it('should return false when pathways object is empty', () => {
      const baseFilters = {
        users: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
      annotationsFacade.annotationGroups$ = of([]);
      annotationLayersApi.layers$ = of([]);

      createComponent();

      expect(component.hasVisiblePathways()).toBe(false);
    });
  });

  describe('hasVisibleAvoidanceAreas', () => {
    it('should return true when pathways exist', () => {
      const baseFilters = {
        users: {} as AnnotationFilterState['users'],
        layers: {} as AnnotationFilterState['layers'],
        workspaces: {} as AnnotationFilterState['workspaces'],
        pathways: {} as AnnotationFilterState['pathways'],
        avoidanceAreas: {
          area1: { checked: true, isVisible: true },
          area2: { checked: false, isVisible: false },
        } as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
      annotationsFacade.annotationGroups$ = of([]);
      annotationLayersApi.layers$ = of([]);

      createComponent();

      expect(component.hasVisibleAvoidanceAreas()).toBe(true);
    });

    it('should return false when pathways object is empty', () => {
      const baseFilters = {
        users: {} as AnnotationFilterState['users'],
        layers: {} as AnnotationFilterState['layers'],
        workspaces: {} as AnnotationFilterState['workspaces'],
        pathways: {} as AnnotationFilterState['pathways'],
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
      annotationsFacade.annotationGroups$ = of([]);
      annotationLayersApi.layers$ = of([]);

      createComponent();

      expect(component.hasVisibleAvoidanceAreas()).toBe(false);
    });
  });

  describe('layers filters state', () => {
    describe('isVisibleLayersFilter', () => {
      it('should return true when at least one layer is visible', () => {
        const baseFilters = {
          users: {} as AnnotationFilterState['users'],
          layers: {
            layerId1: { checked: false, isVisible: false, name: 'layer-1' },
            layerId2: { checked: true, isVisible: true, name: 'layer-2' },
          } as AnnotationFilterState['layers'],
          workspaces: {} as AnnotationFilterState['workspaces'],
          pathways: {} as AnnotationFilterState['pathways'],
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
        annotationsFacade.annotationGroups$ = of([]);
        annotationLayersApi.layers$ = of([]);

        createComponent();

        expect(component.isVisibleLayersFilter()).toBe(true);
      });

      it('should return false when all layers are hidden', () => {
        const baseFilters = {
          users: {} as AnnotationFilterState['users'],
          layers: {
            layerId1: { checked: false, isVisible: false, name: 'layer-1' },
            layerId2: { checked: true, isVisible: false, name: 'layer-2' },
          } as AnnotationFilterState['layers'],
          workspaces: {} as AnnotationFilterState['workspaces'],
          pathways: {} as AnnotationFilterState['pathways'],
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
        annotationsFacade.annotationGroups$ = of([]);
        annotationLayersApi.layers$ = of([]);

        createComponent();

        expect(component.isVisibleLayersFilter()).toBe(false);
      });
    });

    describe('areAllLayersChecked', () => {
      it('should return true when all visible layers are checked', () => {
        const baseFilters = {
          users: {} as AnnotationFilterState['users'],
          layers: {
            layerId1: { checked: true, isVisible: true, name: 'layer-1' },
            layerId2: { checked: true, isVisible: true, name: 'layer-2' },
            layerId3: { checked: true, isVisible: false, name: 'layer-3' },
          } as AnnotationFilterState['layers'],
          workspaces: {} as AnnotationFilterState['workspaces'],
          pathways: {} as AnnotationFilterState['pathways'],
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
        annotationsFacade.annotationGroups$ = of([]);
        annotationLayersApi.layers$ = of([]);

        createComponent();

        expect(component.areAllLayersChecked()).toBe(true);
      });

      it('should return false when a visible layer is unchecked', () => {
        const baseFilters = {
          users: {} as AnnotationFilterState['users'],
          layers: {
            layerId1: { checked: true, isVisible: true, name: 'layer-1' },
            layerId2: { checked: false, isVisible: true, name: 'layer-2' },
          } as AnnotationFilterState['layers'],
          workspaces: {} as AnnotationFilterState['workspaces'],
          pathways: {} as AnnotationFilterState['pathways'],
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
        annotationsFacade.annotationGroups$ = of([]);
        annotationLayersApi.layers$ = of([]);

        createComponent();

        expect(component.areAllLayersChecked()).toBe(false);
      });
    });

    describe('areLayersPartiallyChecked', () => {
      it('should return true when visible layers are mixed', () => {
        const baseFilters = {
          users: {} as AnnotationFilterState['users'],
          layers: {
            layerId1: { checked: true, isVisible: true, name: 'layer-1' },
            layerId2: { checked: false, isVisible: true, name: 'layer-2' },
            layerId3: { checked: true, isVisible: false, name: 'layer-3' },
          } as AnnotationFilterState['layers'],
          workspaces: {} as AnnotationFilterState['workspaces'],
          pathways: {} as AnnotationFilterState['pathways'],
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
        annotationsFacade.annotationGroups$ = of([]);
        annotationLayersApi.layers$ = of([]);

        createComponent();

        expect(component.areLayersPartiallyChecked()).toBe(true);
      });

      it('should return false when all visible layers are checked', () => {
        const baseFilters = {
          users: {} as AnnotationFilterState['users'],
          layers: {
            layerId1: { checked: true, isVisible: true, name: 'layer-1' },
            layerId2: { checked: true, isVisible: true, name: 'layer-2' },
          } as AnnotationFilterState['layers'],
          workspaces: {} as AnnotationFilterState['workspaces'],
          pathways: {} as AnnotationFilterState['pathways'],
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters) as any);
        annotationsFacade.annotationGroups$ = of([]);
        annotationLayersApi.layers$ = of([]);

        createComponent();

        expect(component.areLayersPartiallyChecked()).toBe(false);
      });
    });
  });

  describe('keyValueLayerNamesComparator', () => {
    it('should compare layer names', () => {
      const baseFilters = {
        users: {
          userId1: { checked: true, isVisible: true },
          userId2: { checked: true, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId1: { checked: true, isVisible: true },
          layerId2: { checked: true, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
      annotationsFacade.annotationGroups$ = of([
        {
          user: { id: 'userId1', name: 'user-name-1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        {
          user: { id: 'userId2', name: 'user-name-2' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      annotationLayersApi.layers$ = of([
        { id: 'layerId1', nodeName: 'layer-name-1' } as LayerNode,
        { id: 'layerId2', nodeName: 'layer-name-2' } as LayerNode,
      ]);

      const localeCompare = createComponent().keyValueLayerNamesComparator(
        { key: 'layerId1', value: { checked: true, isVisible: true, name: 'layer-name-1' } },
        { key: 'layerId2', value: { checked: true, isVisible: true, name: 'layer-name-2' } }
      );

      expect(localeCompare).toBeLessThan(0);
    });
  });

  describe('ngOnInit', () => {
    it('should set baseFilters from component', () => {
      const baseFilters = {
        users: {
          userId1: { checked: true, isVisible: true },
          userId2: { checked: true, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId1: { checked: true, isVisible: true },
          layerId2: { checked: true, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
      annotationsFacade.annotationGroups$ = of([
        {
          user: { id: 'userId1', name: 'user-name-1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        {
          user: { id: 'userId2', name: 'user-name-2' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      annotationLayersApi.layers$ = of([
        { id: 'layerId1', nodeName: 'layer-name-1' } as LayerNode,
        { id: 'layerId2', nodeName: 'layer-name-2' } as LayerNode,
      ]);

      createComponent();

      expect(component.baseFilters).toEqual({
        ...baseFilters,
        layers: {
          layerId1: { checked: true, isVisible: true, name: 'layer-name-1' },
          layerId2: { checked: true, isVisible: false, name: undefined },
        } as Record<string, { checked: boolean; isVisible: boolean; name: string }>,
      } as AnnotationFilterState);
      expect(component.userNames).toStrictEqual({ userId1: 'user-name-1' } as Record<string, string>);
    });
  });

  describe('onTakeoffCheckboxChange', () => {
    it('should call updateAnnotationBaseFilters and set isUnlinkedChecked and isLinkedChecked to true', () => {
      const userId = 'userId';
      const layerId = 'layerId';
      const baseFilters = {
        users: {
          userId: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: false,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
      annotationsFacade.annotationGroups$ = of([
        {
          user: { id: userId, name: 'user-name' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      const layer = { id: layerId, nodeName: 'layer-name' } as LayerNode;
      annotationLayersApi.layers$ = of([layer]);
      jest.spyOn(annotationsFacade, 'updateAnnotationBaseFilters');

      createComponent();
      component.onTakeoffCheckboxChange();

      expect(annotationsFacade.updateAnnotationBaseFilters).toHaveBeenCalledWith({
        ...baseFilters,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      });
    });

    it('should call updateAnnotationBaseFilters and set isUnlinkedChecked and isLinkedChecked to false', () => {
      const userId = 'userId';
      const layerId = 'layerId';
      const baseFilters = {
        users: {
          userId: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
      annotationsFacade.annotationGroups$ = of([
        {
          user: { id: userId, name: 'user-name' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      const layer = { id: layerId, nodeName: 'layer-name' } as LayerNode;
      annotationLayersApi.layers$ = of([layer]);
      jest.spyOn(annotationsFacade, 'updateAnnotationBaseFilters');

      createComponent().onTakeoffCheckboxChange();

      expect(annotationsFacade.updateAnnotationBaseFilters).toHaveBeenCalledWith({
        ...baseFilters,
        isLinkedChecked: false,
        isUnlinkedChecked: false,
      });
    });
  });

  describe('onCheckboxChange', () => {
    it('should call updateAnnotationBaseFilters', () => {
      const userId = 'userId';
      const layerId = 'layerId';
      const baseFilters = {
        users: {
          userId: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
        avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
        isNonTakeoffChecked: true,
        isLinkedChecked: true,
        isUnlinkedChecked: true,
      } as AnnotationFilterState;
      annotationsFacade.baseFilters$ = of(baseFilters);
      jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
      annotationsFacade.annotationGroups$ = of([
        {
          user: { id: userId, name: 'user-name' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      const layer = { id: layerId, nodeName: 'layer-name' } as LayerNode;
      annotationLayersApi.layers$ = of([layer]);
      jest.spyOn(annotationsFacade, 'updateAnnotationBaseFilters');

      createComponent().onCheckboxChange();

      expect(annotationsFacade.updateAnnotationBaseFilters).toHaveBeenCalledWith({
        ...baseFilters,
        layers: {
          layerId: { checked: true, isVisible: true, name: 'layer-name' },
        } as Record<string, { checked: boolean; isVisible: boolean; name: string }>,
      } as AnnotationFilterState);
    });
  });

  describe('onSelectAllLayersCheckboxChange', () => {
    [true, false].forEach((isChecked) => {
      it('should call updateAnnotationBaseFilters when select-all layers checkbox changes', () => {
        const baseFilters = {
          users: {} as AnnotationFilterState['users'],
          layers: {
            layerId1: { checked: false, isVisible: true, name: 'layer-1' },
            layerId2: { checked: true, isVisible: true, name: 'layer-2' },
          } as AnnotationFilterState['layers'],
          workspaces: {} as AnnotationFilterState['workspaces'],
          pathways: {} as AnnotationFilterState['pathways'],
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
        annotationsFacade.annotationGroups$ = of([]);
        annotationLayersApi.layers$ = of([]);
        jest.spyOn(annotationsFacade, 'updateAnnotationBaseFilters');

        createComponent().onSelectAllLayersCheckboxChange(isChecked);

        expect(annotationsFacade.updateAnnotationBaseFilters).toHaveBeenCalledWith({
          ...baseFilters,
          layers: {
            layerId1: { checked: isChecked, isVisible: true, name: 'layer-1' },
            layerId2: { checked: isChecked, isVisible: true, name: 'layer-2' },
          },
        });
      });
    });
  });

  describe('toggleEstimationFilters', () => {
    [true, false].forEach((toggleValue) =>
      it('should call toggleEstimatingFilters', () => {
        const userId = 'userId';
        const layerId = 'layerId';
        const baseFilters = {
          users: {
            userId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          layers: {
            layerId: { checked: true, isVisible: true },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          workspaces: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          pathways: {} as Record<string, { checked: boolean; isVisible: boolean }>,
          avoidanceAreas: {} as AnnotationFilterState['avoidanceAreas'],
          isNonTakeoffChecked: true,
          isLinkedChecked: true,
          isUnlinkedChecked: true,
        } as AnnotationFilterState;
        annotationsFacade.baseFilters$ = of(baseFilters);
        jest.spyOn(annotationsFacade, 'baseFilters').mockImplementation(signal(baseFilters));
        annotationsFacade.annotationGroups$ = of([
          {
            user: { id: userId, name: 'user-name' } as AnnotationGroupUser,
          } as AnnotationGroup,
        ] as AnnotationGroup[]);
        const layer = { id: layerId, nodeName: 'layer-name' } as LayerNode;
        annotationLayersApi.layers$ = of([layer]);
        jest.spyOn(annotationsFacade, 'toggleEstimatingFilters');

        createComponent().toggleEstimationFilters({ value: toggleValue });

        expect(annotationsFacade.toggleEstimatingFilters).toHaveBeenCalledTimes(1);
        expect(annotationsFacade.toggleEstimatingFilters).toHaveBeenCalledWith(toggleValue);
      })
    );
  });
});
