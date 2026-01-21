import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CanvasManager,
  LengthTakeoffProcessor,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { OutsideClickService } from '@hcworkspace/shared/utilities/outside-click';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { AutoBranchingRouteSelectorComponent } from './auto-branching-route-selector.component';
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';

describe('AutoBranchingRouteSelectorComponent', () => {
  let component: AutoBranchingRouteSelectorComponent;
  let fixture: ComponentFixture<AutoBranchingRouteSelectorComponent>;
  let annotationsApi: AnnotationsApi;
  let lengthTakeoffProcessor: LengthTakeoffProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let outsideClickService: OutsideClickService;

  const mockAnnotationGroups = [
    {
      id: 'pathway-1',
      drawingId: 'drawing-1',
      estimateLineItemId: 'item-1',
      annotations: [{ groupType: AnnotationGroupType.pathway, styleId: 'style-1' }],
      customDescription: 'Test Pathway',
    },
    { id: 'circle-1', annotations: [{ groupType: AnnotationGroupType.circle }] },
  ] as AnnotationGroup[];

  const mockAutoBranchingRoutesInfo = {
    allRoutes: [
      [
        {
          startPointCoords: { x: 100, y: 200 },
          pathwayId: 'pathway-1',
          length: 50,
          points: [
            { x: 100, y: 200 },
            { x: 150, y: 200 },
          ],
        },
        {
          startPointCoords: { x: 100, y: 200 },
          pathwayId: null,
          length: 45,
          points: [
            { x: 100, y: 200 },
            { x: 100, y: 245 },
          ],
        },
      ],
    ],
    endpointCoords: { x: 300, y: 400 },
    defaultRouteType: { pathwayId: 'pathway-1' },
    pointer: { x: 100, y: 200 },
  };

  const mockDrawing = {
    id: 'drawing-1',
    scale: {
      drawingUoM: { abbreviation: 'ft' },
    },
  } as Drawing;

  let autoBranchingRoutesInfoSignal = signal(null);
  let scaleMultiplierSignal = signal(1);
  let annotationGroupsSignal = signal([]);
  let loadedDrawingSignal = signal(mockDrawing);

  beforeEach(async () => {
    annotationsApi = MockService(AnnotationsApi, {
      annotationGroups: annotationGroupsSignal,
    });

    lengthTakeoffProcessor = MockService(LengthTakeoffProcessor, {
      createGroup: jest.fn(),
      saveAnyPendingGroups: jest.fn(),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      autoBranchingRoutesInfo: autoBranchingRoutesInfoSignal,
      loadedDrawingScaleMultiplier: scaleMultiplierSignal,
      loadedDrawing: loadedDrawingSignal,
      setAutoBranchingRoutesInfo: jest.fn(),
    });

    outsideClickService = MockService(OutsideClickService, {
      listenToOutsideClick: jest.fn().mockReturnValue({ remove: jest.fn() }),
    });

    await TestBed.configureTestingModule({
      imports: [
        AutoBranchingRouteSelectorComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: LengthTakeoffProcessor, useValue: lengthTakeoffProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: OutsideClickService, useValue: outsideClickService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutoBranchingRouteSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('coords computed', () => {
    it('should return undefined when no routes available', () => {
      createComponent();
      expect(component.coords()).toBeUndefined();
    });

    it('should return pointer coords when routes info is set', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      createComponent();

      const coords = component.coords();
      expect(coords).toEqual({ x: 100, y: 200 });
    });
  });

  describe('pathways computed', () => {
    it('should filter annotation groups by pathway type', () => {
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();
      const pathways = component.pathways();

      expect(pathways).toEqual([
        {
          id: 'pathway-1',
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-1',
          annotations: [{ groupType: AnnotationGroupType.pathway, styleId: 'style-1' }],
          customDescription: 'Test Pathway',
        },
      ]);
    });
  });

  describe('routeType computed', () => {
    it('should return translated text for mix type', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'mix',
      });
      createComponent();

      expect(component.routeType()).toBe('sharedGraphicalTakeoffFeature.autoBranchingRoutes.multipleRoutes');
    });

    it('should return translated text for orthogonal type', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'orthogonal',
      });
      createComponent();

      expect(component.routeType()).toBe('sharedGraphicalTakeoffFeature.autoBranchingRoutes.orthogonalRoutes');
    });

    it('should return pathway description for pathway type', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      expect(component.routeType()).toBe('Test Pathway');
    });
  });

  describe('pathwaysInfo computed', () => {
    it('should return empty array when no routes', () => {
      annotationGroupsSignal.set([]);
      createComponent();
      expect(component.pathwaysInfo()).toEqual([]);
    });

    it('should map routes to pathway info with scaled length', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      scaleMultiplierSignal.set(2);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const pathwaysInfo = component.pathwaysInfo();

      expect(pathwaysInfo).toEqual([
        {
          id: 'pathway-1',
          description: 'Test Pathway',
          length: '100.00', // 50 * 2
          selected: true,
        },
      ]);
    });

    it('should skip routes without pathwayId', () => {
      const routesWithNoPathway = {
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [
          [
            {
              startPointCoords: { x: 100, y: 200 },
              pathwayId: null,
              length: 50,
              points: [],
            },
          ],
        ],
      };
      autoBranchingRoutesInfoSignal.set(routesWithNoPathway);
      createComponent();

      const pathwaysInfo = component.pathwaysInfo();

      expect(pathwaysInfo).toEqual([]);
    });

    it('should not include length for multiple routes', () => {
      const multipleRoutes = {
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [
          [
            {
              startPointCoords: { x: 100, y: 200 },
              pathwayId: 'pathway-1',
              length: 50,
              points: [],
            },
          ],
          [
            {
              startPointCoords: { x: 150, y: 250 },
              pathwayId: 'pathway-1',
              length: 60,
              points: [],
            },
          ],
        ],
        firstPointCoords: { x: 100, y: 200 },
      };
      autoBranchingRoutesInfoSignal.set(multipleRoutes);
      createComponent();

      const pathwaysInfo = component.pathwaysInfo();

      expect(pathwaysInfo[0].length).toBeUndefined();
    });
  });

  describe('uom computed', () => {
    it('should return unit of measurement abbreviation', () => {
      createComponent();
      expect(component.uom()).toBe('ft');
    });
  });

  describe('constructor effect', () => {
    it('should setup outside click listener when pathways info is available', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();

      expect(outsideClickService.listenToOutsideClick).toHaveBeenCalled();
    });

    it('should hide on outside click', () => {
      let outsideClickCallback: (() => void) | undefined;
      const removeFn = jest.fn();

      outsideClickService.listenToOutsideClick = jest.fn((getElement, callback) => {
        outsideClickCallback = callback;
        return { remove: removeFn };
      });

      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();

      outsideClickCallback!();

      expect(lengthTakeoffProcessor.saveAnyPendingGroups).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(undefined);
    });

    it('should hide component when no pathways available', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [[{ startPointCoords: { x: 0, y: 0 }, pathwayId: null, length: 0, points: [] }]],
      });
      createComponent();

      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(undefined);
    });
  });

  describe('drawPathwayRoute', () => {
    it('should create groups for pathway routes', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawPathwayRoute('pathway-1');

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(
        [
          [
            { x: 100, y: 200 },
            { x: 150, y: 200 },
          ],
        ],
        'commit'
      );
    });

    it('should hide the component after drawing', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawPathwayRoute('pathway-1');

      expect(lengthTakeoffProcessor.saveAnyPendingGroups).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(undefined);
    });
  });

  describe('drawOrthogonalRoute', () => {
    it('should create groups for orthogonal routes', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawOrthogonalRoute();

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(
        [
          [
            { x: 100, y: 200 },
            { x: 100, y: 245 },
          ],
        ],
        'commit'
      );
    });

    it('should hide the component after drawing', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawOrthogonalRoute();

      expect(lengthTakeoffProcessor.saveAnyPendingGroups).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(undefined);
    });
  });

  describe('drawDirectRoute', () => {
    it('should create groups for direct routes from start to endpoint', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawDirectRoute();

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(
        [
          [
            { x: 100, y: 200 },
            { x: 300, y: 400 },
          ],
        ],
        'commit'
      );
    });

    it('should hide the component after drawing', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawDirectRoute();

      expect(lengthTakeoffProcessor.saveAnyPendingGroups).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(undefined);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call hide to clean up', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      const hideSpy = jest.spyOn(component as any, 'hide');

      component.ngOnDestroy();

      expect(hideSpy).toHaveBeenCalled();
    });
  });
});
