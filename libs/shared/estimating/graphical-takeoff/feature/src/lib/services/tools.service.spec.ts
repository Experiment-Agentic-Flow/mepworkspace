import { TestBed } from '@angular/core/testing';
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
      enableAutoCountTool$: of(true),
      enableAddersElevation$: of(true),
      enableTrimbleConnectProjects$: EMPTY,
      canvasSettings$: EMPTY,
      enableDebugTool$: EMPTY,
      selectedDrawing$: EMPTY,
    });

    translocoService = {
      translate: (key) => `[${key}]`,
    } as TranslocoService;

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
        ToolsService,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: StateService, useValue: stateService },
      ],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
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
        toolsProvider.dimensionAnnotation,
      ]);
    });

    it('should not include linkedView tools for detached window', () => {
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools(true);

      expect(tools).not.toContain(toolsProvider.linkedViewAnnotation);
    });

    it('should include add image tool if user has access to Projects Feature', () => {
      stateService.enableTrimbleConnectProjects$ = of(true);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();
      expect(tools).toContain(toolsProvider.addImage);
    });

    it('should not include add image tool if user has not access to Projects Feature', () => {
      stateService.enableTrimbleConnectProjects$ = of(false);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();
      expect(tools).not.toContain(toolsProvider.addImage);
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
      stateService.enableAutoCountTool$ = of(true);
      stateService.enableAreaTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getTakeoffTools();

      expect(tools).toEqual([
        toolsProvider.areaTakeoffAnnotation,
        toolsProvider.lengthTakeoffAnnotation,
        toolsProvider.manualCountTakeoffAnnotation,
        toolsProvider.autoCount,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableAutoCountTool$ = of(true);
      stateService.enableAreaTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getTakeoffTools(true);

      expect(tools).toEqual([
        toolsProvider.areaTakeoffAnnotation,
        toolsProvider.lengthTakeoffAnnotation,
        toolsProvider.manualCountTakeoffAnnotation,
      ]);
    });

    it('should not include auto count if not enabled', () => {
      stateService.enableAutoCountTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.autoCount);
    });

    it('should not include area if not enabled', () => {
      stateService.enableAreaTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.areaTakeoffAnnotation);
    });
  });

  describe('getModeTools()', () => {
    it('should return all mode tools if all features are enabled', () => {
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
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getModeTools(true);

      expect(tools).toEqual([
        toolsProvider.toggleAnnotations,
        toolsProvider.pointText,
        toolsProvider.crosshair,
        toolsProvider.polar,
      ]);
    });

    it('should not include toggle Adders/Elevations if not enabled', () => {
      stateService.enableAddersElevation$ = of(false);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).not.toContain(toolsProvider.toggleAddersAndElevations);
    });
  });

  describe('getShortcutTools()', () => {
    it('should return all mode tools if all features are enabled', () => {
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
        toolsProvider.toggleAddersAndElevations,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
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
      ]);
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

    it('should include rename drawing tool', () => {
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.manualRenameCurrentDrawing);
    });

    it('should include download active drawing tool', () => {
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
