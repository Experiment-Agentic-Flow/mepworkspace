import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  LengthTakeoffProcessor,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { OutsideClickService } from '@hcworkspace/shared/utilities/outside-click';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';
import { MockService } from 'ng-mocks';
import { AutoBranchingRouteSelectorComponent } from './auto-branching-route-selector.component';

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
      annotations: [
        {
          groupType: AnnotationGroupType.pathway,
          type: AnnotationType.line,
          styleId: 'style-1',
          baseStroke: '#FF5733',
          opacity: 0.8,
        },
      ],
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
    lastPointAdder: undefined,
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
      highlightAnnotationGroupOnHover: jest.fn(),
      clearAnnotationGroupHighlight: jest.fn(),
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
        provideZoneChangeDetection(),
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
          annotations: [
            {
              groupType: AnnotationGroupType.pathway,
              styleId: 'style-1',
              baseStroke: '#FF5733',
              opacity: 0.8,
              type: AnnotationType.line,
            },
          ],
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

    it('should return translated text for direct type', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'direct',
      });
      createComponent();

      expect(component.routeType()).toBe('sharedGraphicalTakeoffFeature.autoBranchingRoutes.directRoutes');
    });

    it('should return pathway description for pathway type', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      expect(component.routeType()).toBe('Test Pathway');
    });
  });

  describe('routesInfo computed', () => {
    it('should return empty array when no routes info', () => {
      autoBranchingRoutesInfoSignal.set(null);
      createComponent();
      expect(component.routesInfo()).toEqual([]);
    });

    it('should return pathway route with correct properties including type field', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      scaleMultiplierSignal.set(2);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute).toEqual({
        id: 'pathway-1',
        type: 'pathway',
        description: 'Test Pathway',
        length: '100.00', // 50 * 2
        selected: true,
        color: 'rgba(255, 87, 51, 0.8)',
      });
    });

    it('should skip routes without pathwayId for pathway entries', () => {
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

      expect(component.routesInfo().filter((r) => r.type === 'pathway')).toEqual([]);
    });

    it('should not include length for pathway routes when multiple start points', () => {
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
      };
      autoBranchingRoutesInfoSignal.set(multipleRoutes);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute.length).toBeUndefined();
    });

    it('should always include a direct route', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const directRoute = component.routesInfo().find((r) => r.type === 'direct');

      expect(directRoute).toEqual(
        expect.objectContaining({ type: 'direct', id: undefined, length: undefined, color: undefined })
      );
    });

    it('should include orthogonal route when present in allRoutes', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      expect(component.routesInfo().some((r) => r.type === 'orthogonal')).toBe(true);
    });

    it('should include orthogonal route even when absent from allRoutes', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'pathway-1', length: 50, points: [] }]],
      });
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      expect(component.routesInfo().some((r) => r.type === 'orthogonal')).toBe(true);
    });

    it('should return empty array when exception occurs during route mapping', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [
          [{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'nonexistent-pathway', length: 50, points: [] }],
        ],
      });
      createComponent();

      expect(component.routesInfo()).toEqual([]);
    });

    it('should return route with undefined color when pathway has no line annotation', () => {
      const pathwayWithoutLine = [
        {
          id: 'pathway-2',
          annotations: [{ groupType: AnnotationGroupType.pathway, type: AnnotationType.circle }],
          customDescription: 'Circle Pathway',
        },
      ] as AnnotationGroup[];
      const routeInfo = {
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'orthogonal',
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'pathway-2', length: 50, points: [] }]],
      };
      annotationGroupsSignal.set(pathwayWithoutLine);
      autoBranchingRoutesInfoSignal.set(routeInfo);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute.color).toBeUndefined();
    });

    it('should return route with undefined color when line annotation has no baseStroke', () => {
      const pathwayWithoutStroke = [
        {
          id: 'pathway-3',
          annotations: [{ groupType: AnnotationGroupType.pathway, type: AnnotationType.line, opacity: 0.5 }],
          customDescription: 'No Stroke Pathway',
        },
      ] as AnnotationGroup[];
      const routeInfo = {
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'orthogonal',
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'pathway-3', length: 50, points: [] }]],
      };
      annotationGroupsSignal.set(pathwayWithoutStroke);
      autoBranchingRoutesInfoSignal.set(routeInfo);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute.color).toBeUndefined();
    });

    it('should return route with rgba color using default opacity when not specified', () => {
      const pathwayWithDefaultOpacity = [
        {
          id: 'pathway-4',
          annotations: [{ groupType: AnnotationGroupType.pathway, type: AnnotationType.line, baseStroke: '#00FF00' }],
          customDescription: 'Green Pathway',
        },
      ] as AnnotationGroup[];
      const routeInfo = {
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'orthogonal',
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'pathway-4', length: 50, points: [] }]],
      };
      annotationGroupsSignal.set(pathwayWithDefaultOpacity);
      autoBranchingRoutesInfoSignal.set(routeInfo);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute.color).toBe('rgba(0, 255, 0, 1)');
    });

    it('should return route with rgba color using custom opacity', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute.color).toBe('rgba(255, 87, 51, 0.8)');
    });

    it('should handle hex colors without # prefix', () => {
      const pathwayWithoutHash = [
        {
          id: 'pathway-5',
          annotations: [
            { groupType: AnnotationGroupType.pathway, type: AnnotationType.line, baseStroke: '0000FF', opacity: 0.5 },
          ],
          customDescription: 'Blue Pathway',
        },
      ] as AnnotationGroup[];
      const routeInfo = {
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'orthogonal',
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'pathway-5', length: 50, points: [] }]],
      };
      annotationGroupsSignal.set(pathwayWithoutHash);
      autoBranchingRoutesInfoSignal.set(routeInfo);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute.color).toBe('rgba(0, 0, 255, 0.5)');
    });

    it('should use the first line annotation when multiple line annotations exist', () => {
      const pathwayWithMultipleLines = [
        {
          id: 'pathway-6',
          annotations: [
            { groupType: AnnotationGroupType.pathway, type: AnnotationType.line, baseStroke: '#FF0000', opacity: 0.6 },
            { groupType: AnnotationGroupType.pathway, type: AnnotationType.line, baseStroke: '#00FF00', opacity: 0.4 },
          ],
          customDescription: 'Multi-line Pathway',
        },
      ] as AnnotationGroup[];
      const routeInfo = {
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'orthogonal',
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'pathway-6', length: 50, points: [] }]],
      };
      annotationGroupsSignal.set(pathwayWithMultipleLines);
      autoBranchingRoutesInfoSignal.set(routeInfo);
      createComponent();

      const pathwayRoute = component.routesInfo().find((r) => r.type === 'pathway');

      expect(pathwayRoute.color).toBe('rgba(255, 0, 0, 0.6)');
    });
  });

  describe('pathwayRoutesDataSource computed', () => {
    it('should return only pathway-type routes', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const result = component.pathwayRoutesDataSource();

      expect(result.every((r) => r.type === 'pathway')).toBe(true);
      expect(result).toHaveLength(1);
    });

    it('should return empty array when no pathway routes exist', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [[{ startPointCoords: { x: 0, y: 0 }, pathwayId: null, length: 0, points: [] }]],
      });
      createComponent();

      expect(component.pathwayRoutesDataSource()).toEqual([]);
    });
  });

  describe('noPathwayRoutesDataSource computed', () => {
    it('should return only non-pathway routes', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const result = component.noPathwayRoutesDataSource();

      expect(result.every((r) => r.type !== 'pathway')).toBe(true);
    });

    it('should contain orthogonal and direct routes when orthogonal exists in allRoutes', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const result = component.noPathwayRoutesDataSource();

      expect(result).toHaveLength(2);
      expect(result[0].type).toBe('orthogonal');
      expect(result[1].type).toBe('direct');
    });

    it('should contain orthogonal and direct routes when no orthogonal route in allRoutes', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: 'pathway-1', length: 50, points: [] }]],
      });
      annotationGroupsSignal.set(mockAnnotationGroups);
      createComponent();

      const result = component.noPathwayRoutesDataSource();

      expect(result).toHaveLength(2);
      expect(result[0].type).toBe('orthogonal');
      expect(result[1].type).toBe('direct');
    });
  });

  describe('uom computed', () => {
    it('should return unit of measurement abbreviation', () => {
      annotationGroupsSignal.set(mockAnnotationGroups);
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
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

    it('should pass element getter that returns the host element to outside click listener', () => {
      let capturedElementGetter: (() => HTMLElement) | undefined;
      outsideClickService.listenToOutsideClick = jest.fn((getElement, callback) => {
        capturedElementGetter = getElement;
        return { remove: jest.fn() };
      });

      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();

      const returnedElement = capturedElementGetter!();
      expect(returnedElement).toBeTruthy();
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

    it('should show no-pathways UI and register outside-click listener when routes info is set but no pathways present', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [[{ startPointCoords: { x: 0, y: 0 }, pathwayId: null, length: 0, points: [] }]],
      });
      createComponent();

      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).not.toHaveBeenCalledWith(undefined);
      expect(outsideClickService.listenToOutsideClick).toHaveBeenCalled();
    });

    it('should call drawOrthogonalRoute when orthogonal item is selected in no-pathways mode', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [
          [
            {
              startPointCoords: { x: 100, y: 200 },
              pathwayId: null,
              length: 50,
              points: [
                { x: 100, y: 200 },
                { x: 200, y: 200 },
              ],
            },
          ],
        ],
        defaultRouteType: 'orthogonal',
      });
      createComponent();

      const drawOrthogonalSpy = jest.spyOn(component, 'drawOrthogonalRoute');
      const orthogonalItem = component.noPathwayRoutesDataSource().find((r) => r.type === 'orthogonal');
      component.drawNoPathwayRoute(orthogonalItem);

      expect(drawOrthogonalSpy).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).not.toHaveBeenCalledWith(undefined);
    });

    it('should call drawDirectRoute when direct item is selected in no-pathways mode', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [
          [
            {
              startPointCoords: { x: 100, y: 200 },
              pathwayId: null,
              length: 50,
              points: [
                { x: 100, y: 200 },
                { x: 200, y: 200 },
              ],
            },
          ],
        ],
        defaultRouteType: 'orthogonal',
      });
      createComponent();

      const drawDirectSpy = jest.spyOn(component, 'drawDirectRoute');
      const directItem = component.noPathwayRoutesDataSource().find((r) => r.type === 'direct');
      component.drawNoPathwayRoute(directItem);

      expect(drawDirectSpy).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).not.toHaveBeenCalledWith(undefined);
    });

    it('should hide and save when outside click fires in no-pathways mode', () => {
      let outsideClickCallback: (() => void) | undefined;
      const removeFn = jest.fn();
      outsideClickService.listenToOutsideClick = jest.fn((getElement, callback) => {
        outsideClickCallback = callback;
        return { remove: removeFn };
      });

      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        allRoutes: [[{ startPointCoords: { x: 100, y: 200 }, pathwayId: null, length: 50, points: [] }]],
      });
      createComponent();

      outsideClickCallback!();

      expect(lengthTakeoffProcessor.saveAnyPendingGroups).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(undefined);
    });
  });

  describe('drawNoPathwayRoute', () => {
    it('should call drawOrthogonalRoute when type is orthogonal', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      createComponent();

      const drawOrthogonalSpy = jest.spyOn(component, 'drawOrthogonalRoute');
      component.drawNoPathwayRoute({ id: undefined, type: 'orthogonal' });

      expect(drawOrthogonalSpy).toHaveBeenCalled();
    });

    it('should call drawDirectRoute when type is direct', () => {
      autoBranchingRoutesInfoSignal.set(mockAutoBranchingRoutesInfo);
      createComponent();

      const drawDirectSpy = jest.spyOn(component, 'drawDirectRoute');
      component.drawNoPathwayRoute({ id: undefined, type: 'direct' });

      expect(drawDirectSpy).toHaveBeenCalled();
    });
  });

  describe('onPathwayHover', () => {
    it('should call sharedGraphicalTakeoffFacade.highlightAnnotationGroupOnHover', () => {
      createComponent().onPathwayHover('id');

      expect(sharedGraphicalTakeoffFacade.highlightAnnotationGroupOnHover).toHaveBeenCalledWith('id');
    });
  });

  describe('onPathwayLeave', () => {
    it('should call sharedGraphicalTakeoffFacade.clearAnnotationGroupHighlight', () => {
      createComponent().onPathwayLeave();

      expect(sharedGraphicalTakeoffFacade.clearAnnotationGroupHighlight).toHaveBeenCalled();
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
        { lastPointAdder: undefined }
      );
    });

    it('should update defaultRouteType to selected pathway', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawPathwayRoute('pathway-1');

      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(
        expect.objectContaining({ defaultRouteType: { pathwayId: 'pathway-1' } })
      );
    });

    it('should pass lastPointAdder value to createGroup when defined', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        firstPointCoords: { x: 100, y: 200 },
        lastPointAdder: 12,
      });
      createComponent();
      component.drawPathwayRoute('pathway-1');

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(
        [
          [
            { x: 100, y: 200 },
            { x: 150, y: 200 },
          ],
        ],
        { lastPointAdder: 12 }
      );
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
        { lastPointAdder: undefined }
      );
    });

    it('should update defaultRouteType to orthogonal', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawOrthogonalRoute();

      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(
        expect.objectContaining({ defaultRouteType: 'orthogonal' })
      );
    });

    it('should pass lastPointAdder value to createGroup when defined', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        firstPointCoords: { x: 100, y: 200 },
        lastPointAdder: 7.5,
      });
      createComponent();
      component.drawOrthogonalRoute();

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(
        [
          [
            { x: 100, y: 200 },
            { x: 100, y: 245 },
          ],
        ],
        { lastPointAdder: 7.5 }
      );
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
        { lastPointAdder: undefined }
      );
    });

    it('should update defaultRouteType to directRoute', () => {
      autoBranchingRoutesInfoSignal.set({ ...mockAutoBranchingRoutesInfo, firstPointCoords: { x: 100, y: 200 } });
      createComponent();
      component.drawDirectRoute();

      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).toHaveBeenCalledWith(
        expect.objectContaining({ defaultRouteType: 'direct' })
      );
    });

    it('should pass lastPointAdder value to createGroup when defined', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        firstPointCoords: { x: 100, y: 200 },
        lastPointAdder: 25,
      });
      createComponent();
      component.drawDirectRoute();

      expect(lengthTakeoffProcessor.createGroup).toHaveBeenCalledWith(
        [
          [
            { x: 100, y: 200 },
            { x: 300, y: 400 },
          ],
        ],
        { lastPointAdder: 25 }
      );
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

  describe('updateDefaultRouteType (private)', () => {
    it('should not call setAutoBranchingRoutesInfo when routes info is null', () => {
      autoBranchingRoutesInfoSignal.set(null);
      createComponent();
      jest.clearAllMocks(); // clear calls made by the constructor effect's hide()

      (component as any).updateDefaultRouteType('orthogonal');

      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).not.toHaveBeenCalled();
    });

    it('should not call setAutoBranchingRoutesInfo when routeType does not change', () => {
      autoBranchingRoutesInfoSignal.set({
        ...mockAutoBranchingRoutesInfo,
        defaultRouteType: 'orthogonal',
      });
      createComponent();
      jest.clearAllMocks();

      (component as any).updateDefaultRouteType('orthogonal');

      expect(sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo).not.toHaveBeenCalled();
    });
  });
});
