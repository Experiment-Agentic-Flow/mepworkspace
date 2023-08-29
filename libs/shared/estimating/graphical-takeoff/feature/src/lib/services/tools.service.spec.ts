import { inject, TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationGroupType,
  AnnotationType,
  LengthTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ToolsProvider } from './tools.provider';
import { ToolsService } from './tools.service';

describe('ToolsService', () => {
  let stateService: StateService;
  let toolsProvider: ToolsProvider;
  let translocoService: TranslocoService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      enableAreaTool$: of(true),
      enableManualCountTool$: of(true),
      enableLengthTool$: of(true),
      enableAutoCountTool$: of(true),
      enableAutomateTakeoffTool$: of(true),
      enableAddersElevation$: of(true),
      canvasSettings$: EMPTY,
      enableLegend$: of(false),
      enableDebugTool$: EMPTY,
      selectedDrawing$: EMPTY,
      featureMeasurementSummary$: EMPTY,
    });

    translocoService = {
      translate: (key) => `[${key}]`,
    } as TranslocoService;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ToolsService,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: StateService, useValue: stateService },
      ],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));

  it('ngOnDestroy() should set alive to false', () => {
    const subject = TestBed.inject(ToolsService);
    expect(subject.alive).toBe(true);

    subject.ngOnDestroy();
    expect(subject.alive).toBe(false);
  });

  describe('getNavigationTools()', () => {
    it('should return all navigation tools', () => {
      const tools = TestBed.inject(ToolsService).getNavigationTools();

      expect(tools).toEqual([
        toolsProvider.select,
        toolsProvider.pan,
        toolsProvider.zoomIn,
        toolsProvider.zoomOut,
        toolsProvider.actualSize,
        toolsProvider.fitToWindow,
      ]);
    });
  });

  describe('getNonTakeoffTools()', () => {
    it('should return all non takeoff tools', () => {
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();

      expect(tools).toEqual([
        toolsProvider.polygonAnnotation,
        toolsProvider.rectangleAnnotation,
        toolsProvider.circleAnnotation,
        toolsProvider.noteAnnotation,
        toolsProvider.arrowAnnotation,
        toolsProvider.lineHighlighterAnnotation,
        toolsProvider.freehandHighlighterAnnotation,
        toolsProvider.dimensionAnnotation,
        toolsProvider.linkedViewAnnotation,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools(true);

      expect(tools).toEqual([
        toolsProvider.polygonAnnotation,
        toolsProvider.rectangleAnnotation,
        toolsProvider.circleAnnotation,
        toolsProvider.noteAnnotation,
        toolsProvider.arrowAnnotation,
        toolsProvider.lineHighlighterAnnotation,
        toolsProvider.freehandHighlighterAnnotation,
      ]);
    });

    it('should not include dimension and linkedView tools for detached window', () => {
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools(true);

      expect(tools).not.toContain(toolsProvider.dimensionAnnotation);
      expect(tools).not.toContain(toolsProvider.linkedViewAnnotation);
    });
  });

  describe('getWorkspaceTools()', () => {
    it('should return all workspace tools', () => {
      const tools = TestBed.inject(ToolsService).getWorkspaceTools();

      expect(tools).toEqual([toolsProvider.rectangularWorkspaceAnnotation, toolsProvider.polygonWorkspaceAnnotation]);
    });
  });

  describe('getTakeoffTools()', () => {
    it('should return all takeoff tools if all features are enabled', () => {
      stateService.enableManualCountTool$ = of(true);
      stateService.enableLengthTool$ = of(true);
      stateService.enableAutoCountTool$ = of(true);
      stateService.enableAutomateTakeoffTool$ = of(true);
      stateService.enableAreaTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getTakeoffTools();

      expect(tools).toEqual([
        toolsProvider.areaTakeoffAnnotation,
        toolsProvider.lengthTakeoffAnnotation,
        toolsProvider.manualCountTakeoffAnnotation,
        toolsProvider.autoCount,
        toolsProvider.automateTakeoff,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableManualCountTool$ = of(true);
      stateService.enableLengthTool$ = of(true);
      stateService.enableAutoCountTool$ = of(true);
      stateService.enableAutomateTakeoffTool$ = of(true);
      stateService.enableAreaTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getTakeoffTools(true);

      expect(tools).toEqual([
        toolsProvider.areaTakeoffAnnotation,
        toolsProvider.lengthTakeoffAnnotation,
        toolsProvider.manualCountTakeoffAnnotation,
      ]);
    });

    it('should not include manual count if not enabled', () => {
      stateService.enableManualCountTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.manualCountTakeoffAnnotation);
    });

    it('should not include length if not enabled', () => {
      stateService.enableLengthTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.lengthTakeoffAnnotation);
    });

    it('should not include auto count if not enabled', () => {
      stateService.enableAutoCountTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.autoCount);
    });

    it('should not include automate takeoff if not enabled', () => {
      stateService.enableAutomateTakeoffTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.automateTakeoff);
    });

    it('should not include area if not enabled', () => {
      stateService.enableAreaTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.areaTakeoffAnnotation);
    });
  });

  describe('getAdditionTool()', () => {
    it('should return length takeoff tool if enabled', () => {
      stateService.enableLengthTool$ = of(true);

      const tool = TestBed.inject(ToolsService).getAdditionTool({
        groupType: AnnotationGroupType.lengthTakeoff,
        groupId: 'gid',
        fill: 'fill',
        baseFill: 'base-fill',
        stroke: 'stroke',
        baseStroke: 'base-stroke',
        strokeWidth: 2,
        linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
        circleStyle: 'circle',
        radius: 2,
        pointText: 'point-text',
        layerId: 'default',
        styleId: 'default',
        opacity: 0,
      });

      expect(tool).toEqual({
        ...toolsProvider.lengthTakeoffAnnotation,
        tool: {
          ...toolsProvider.lengthTakeoffAnnotation.tool,
          isAddition: true,
          groupId: 'gid',
        },
      });
    });

    it('should return manual count takeoff tool if enabled', () => {
      stateService.enableManualCountTool$ = of(true);

      const tool = TestBed.inject(ToolsService).getAdditionTool({
        groupType: AnnotationGroupType.manualCountTakeoff,
        groupId: 'gid',
        fill: 'fill',
        baseFill: 'base-fill',
        stroke: 'stroke',
        baseStroke: 'base-stroke',
        strokeWidth: 2,
        linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
        circleStyle: 'circle',
        radius: 2,
        pointText: 'point-text',
        layerId: 'default',
        styleId: 'default',
        opacity: 0,
      });

      expect(tool).toEqual({
        ...toolsProvider.manualCountTakeoffAnnotation,
        tool: {
          ...toolsProvider.manualCountTakeoffAnnotation.tool,
          isAddition: true,
          groupId: 'gid',
        },
      });
    });

    it(
      'should return searchResults tool if the object has the groupType ="' +
        AnnotationsConstants.GROUP_TYPE.searchResults +
        '"',
      () => {
        const tool = TestBed.inject(ToolsService).getAdditionTool({
          groupType: AnnotationGroupType.autoCountTakeoff,
          groupId: 'gid',
          fill: 'fill',
          baseFill: 'base-fill',
          stroke: 'stroke',
          baseStroke: 'base-stroke',
          strokeWidth: 2,
          linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
          circleStyle: 'circle',
          radius: 2,
          pointText: 'point-text',
          layerId: 'default',
          styleId: 'default',
          opacity: 0,
        });

        expect(tool).toEqual({
          ...toolsProvider.autoCountTakeoffAnnotation,
          tool: {
            ...toolsProvider.autoCountTakeoffAnnotation.tool,
            isAddition: true,
            groupId: 'gid',
          },
        });
      }
    );
  });

  describe('getAdditionFromPointTool()', () => {
    it('should return undefined if addition tool is not defined', () => {
      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getAdditionTool').and.returnValue(undefined);

      const result = toolsService.getAdditionFromPointTool({} as Annotation);

      expect(result).toBe(undefined);
    });

    it('should return tool with additionStartId if given annotation is a length takeoff circle', () => {
      const result = TestBed.inject(ToolsService).getAdditionFromPointTool({
        id: 'test-circle-id',
        groupId: 'gid',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
      } as LengthTakeoffCircleAnnotation);

      expect(result).toEqual({
        ...toolsProvider.lengthTakeoffAnnotation,
        tool: {
          ...toolsProvider.lengthTakeoffAnnotation.tool,
          isAddition: true,
          groupId: 'gid',
          additionStartId: 'test-circle-id',
        },
      });
    });

    it('should return tool WITHOUT additionStartId if given annotation is a length takeoff line (because branching from a line is not supported at the moment)', () => {
      const result = TestBed.inject(ToolsService).getAdditionFromPointTool({
        id: 'test-line-id',
        groupId: 'gid',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.line,
      } as LengthTakeoffLineAnnotation);

      expect(result).toEqual({
        ...toolsProvider.lengthTakeoffAnnotation,
        tool: {
          ...toolsProvider.lengthTakeoffAnnotation.tool,
          isAddition: true,
          groupId: 'gid',
        },
      });
    });
  });

  describe('getModeTools()', () => {
    it('should return all mode tools if all features are enabled', () => {
      stateService.enableLegend$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).toEqual([
        toolsProvider.legend,
        toolsProvider.toggleAnnotations,
        toolsProvider.pointText,
        toolsProvider.crosshair,
        toolsProvider.polar,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableLegend$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getModeTools(true);

      expect(tools).toEqual([
        toolsProvider.toggleAnnotations,
        toolsProvider.pointText,
        toolsProvider.crosshair,
        toolsProvider.polar,
      ]);
    });

    it('should not include legend if not enabled', () => {
      stateService.enableLegend$ = of(false);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).not.toContain(toolsProvider.legend);
    });

    it('should not include toggle Adders/Elevations if not enabled', () => {
      stateService.enableAddersElevation$ = of(false);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).not.toContain(toolsProvider.toggleAddersAndElevations);
    });
  });

  describe('getShortcutTools()', () => {
    it('should return all mode tools if all features are enabled', () => {
      stateService.enableLegend$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getShortcutTools();

      expect(tools).toEqual([
        toolsProvider.cancelRun,
        toolsProvider.copy,
        toolsProvider.paste,
        toolsProvider.undo,
        toolsProvider.disconnect,
        toolsProvider.uncount,
        toolsProvider.combineTools([toolsProvider.uncount, toolsProvider.disconnect]),
        toolsProvider.togglePolarOverride,
        toolsProvider.combineTools([toolsProvider.togglePolarOverride, toolsProvider.uncount]),
        toolsProvider.autoCountSearch,
        toolsProvider.addToRun,
        toolsProvider.nextDrawing,
        toolsProvider.previousDrawing,
        toolsProvider.previouslySelectedDrawing,
        toolsProvider.nextSelectedDrawing,
        toolsProvider.openLayerSelector,
        toolsProvider.openStyleSelector,
        toolsProvider.toggleAddersAndElevations,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableLegend$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getShortcutTools(true);

      expect(tools).toEqual([
        toolsProvider.cancelRun,
        toolsProvider.copy,
        toolsProvider.paste,
        toolsProvider.undo,
        toolsProvider.disconnect,
        toolsProvider.uncount,
        toolsProvider.combineTools([toolsProvider.uncount, toolsProvider.disconnect]),
        toolsProvider.togglePolarOverride,
        toolsProvider.combineTools([toolsProvider.togglePolarOverride, toolsProvider.uncount]),
        toolsProvider.addToRun,
      ]);
    });

    it('should not include legend if not enabled', () => {
      stateService.enableLegend$ = of(false);

      const tools = TestBed.inject(ToolsService).getShortcutTools();

      expect(tools).not.toContain(toolsProvider.legend);
    });

    it('should not include toggle Adders/Elevations if not enabled', () => {
      stateService.enableAddersElevation$ = of(false);

      const tools = TestBed.inject(ToolsService).getShortcutTools();

      expect(tools).not.toContain(toolsProvider.toggleAddersAndElevations);
    });
  });

  describe('getDrawingTools()', () => {
    it('should include drawing compare tool', () => {
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.drawingCompare);
    });

    it('should include rename drawing tool', () => {
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.renameCurrentDrawing);
    });

    it('should include measurement summary tool if featureMeasurementSummary is true', () => {
      stateService.featureMeasurementSummary$ = of(true);
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.measurementSummary);
    });

    it('should not include measurement summary tool if featureMeasurementSummary is false', () => {
      stateService.featureMeasurementSummary$ = of(false);
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).not.toContain(toolsProvider.measurementSummary);
    });

    it('should include drawing compare tool', () => {
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.downloadActiveDrawing);
    });
  });

  describe('getDebugTools()', () => {
    it('should include debug tool', () => {
      stateService.enableDebugTool$ = of(true);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).toContain(toolsProvider.debugTool);
    });

    it('should not include debug tool', () => {
      stateService.enableDebugTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).not.toContain(toolsProvider.debugTool);
    });
  });
});
