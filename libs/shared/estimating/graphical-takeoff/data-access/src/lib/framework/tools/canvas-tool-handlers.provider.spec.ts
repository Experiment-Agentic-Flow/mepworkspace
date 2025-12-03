import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { LocalizationUtilities } from '../core/localization-utilities';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import { ArrowAnnotationToolHandler } from './arrow-annotation.tool-handler';
import { AutoCountTakeoffAnnotationToolHandler } from './auto-count-takeoff-annotation.tool-handler';
import { AutocountMissedSymbolsToolHandler } from './autocount-missed-symbols.tool-handler';
import { AvoidanceAreaAnnotationToolHandler } from './avoidance-area-annotation.tool-handler';
import { CanvasToolHandlersProvider } from './canvas-tool-handlers.provider';
import { CircleAnnotationToolHandler } from './circle-annotation.tool-handler';
import { DimensionAnnotationToolHandler } from './dimension-annotation.tool-handler';
import { FreehandHighlighterAnnotationToolHandler } from './freehand-highlighter-annotation.tool-handler';
import { LengthTakeoffAnnotationToolHandler } from './length-takeoff-annotation.tool-handler';
import { LineHighlighterAnnotationToolHandler } from './line-highlighter-annotation.tool-handler';
import { LinkedViewAnnotationToolHandler } from './linked-view-annotation.tool-handler';
import { ManualCountTakeoffAnnotationToolHandler } from './manual-count-takeoff-annotation.tool-handler';
import { ManualDrawingAlignToolHandler } from './manual-drawing-align.tool-handler';
import { NoteAnnotationToolHandler } from './note-annotation.tool-handler';
import { PathwayAnnotationToolHandler } from './pathway-annotation.tool-handler';
import { PatternSearchToolHandler } from './pattern-search.tool-handler';
import { PenToolHandler } from './pen-annotation.tool-handler';
import { PolygonAnnotationToolHandler } from './polygon-annotation.tool-handler';
import { PolygonWorkspaceAnnotationToolHandler } from './polygon-workspace-annotation.tool-handler';
import { RectangleAnnotationToolHandler } from './rectangle-annotation.tool-handler';
import { RectangularWorkspaceAnnotationToolHandler } from './rectangular-workspace-annotation.tool-handler';
import { ScaleCalibrationToolHandler } from './scale-calibration.tool-handler';
import { SelectionRectangleToolHandler } from './selection-rectangle.tool-handler';

describe('CanvasToolHandlersProvider', () => {
  let provider: CanvasToolHandlersProvider;
  let localizationUtilities: LocalizationUtilities;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get loadedDrawingId() {
        return signal('test-drawing-id');
      },
      get isIsometric() {
        return signal(true);
      },
    });

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    provider = TestBed.configureTestingModule({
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
        CanvasToolHandlersProvider,
        { provide: AutocountApi, useValue: {} },
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },

        {
          provide: RectangularWorkspaceAnnotationToolHandler,
          useValue: MockService(RectangularWorkspaceAnnotationToolHandler),
        },
        {
          provide: PolygonWorkspaceAnnotationToolHandler,
          useValue: MockService(PolygonWorkspaceAnnotationToolHandler),
        },
        {
          provide: ManualCountTakeoffAnnotationToolHandler,
          useValue: MockService(ManualCountTakeoffAnnotationToolHandler),
        },
        { provide: LengthTakeoffAnnotationToolHandler, useValue: MockService(LengthTakeoffAnnotationToolHandler) },
        {
          provide: AutoCountTakeoffAnnotationToolHandler,
          useValue: MockService(AutoCountTakeoffAnnotationToolHandler),
        },
        { provide: PolygonAnnotationToolHandler, useValue: MockService(PolygonAnnotationToolHandler) },
        { provide: RectangleAnnotationToolHandler, useValue: MockService(RectangleAnnotationToolHandler) },
        { provide: CircleAnnotationToolHandler, useValue: MockService(CircleAnnotationToolHandler) },
        { provide: NoteAnnotationToolHandler, useValue: MockService(NoteAnnotationToolHandler) },
        { provide: ArrowAnnotationToolHandler, useValue: MockService(ArrowAnnotationToolHandler) },
        { provide: LineHighlighterAnnotationToolHandler, useValue: MockService(LineHighlighterAnnotationToolHandler) },
        {
          provide: FreehandHighlighterAnnotationToolHandler,
          useValue: MockService(FreehandHighlighterAnnotationToolHandler),
        },
        { provide: PenToolHandler, useValue: MockService(PenToolHandler) },
        { provide: DimensionAnnotationToolHandler, useValue: MockService(DimensionAnnotationToolHandler) },
        { provide: LinkedViewAnnotationToolHandler, useValue: MockService(LinkedViewAnnotationToolHandler) },
        { provide: PatternSearchToolHandler, useValue: MockService(PatternSearchToolHandler) },
        { provide: AutocountMissedSymbolsToolHandler, useValue: MockService(AutocountMissedSymbolsToolHandler) },
        { provide: ManualDrawingAlignToolHandler, useValue: MockService(ManualDrawingAlignToolHandler) },
        { provide: ScaleCalibrationToolHandler, useValue: MockService(ScaleCalibrationToolHandler) },
        { provide: SelectionRectangleToolHandler, useValue: MockService(SelectionRectangleToolHandler) },
        { provide: PathwayAnnotationToolHandler, useValue: MockService(PathwayAnnotationToolHandler) },
        { provide: AvoidanceAreaAnnotationToolHandler, useValue: MockService(AvoidanceAreaAnnotationToolHandler) },
      ],
    }).inject(CanvasToolHandlersProvider);
  });

  it('should be created', () => {
    expect(provider).toBeTruthy();
  });

  it('should return foreground canvas tools', () => {
    const tools = provider.getForegroundCanvasToolHandlers();
    expect(tools.length).toBe(21);

    // workspace annotations
    expect(tools[0]).toEqual(expect.any(RectangularWorkspaceAnnotationToolHandler));
    expect(tools[1]).toEqual(expect.any(PolygonWorkspaceAnnotationToolHandler));

    // takeoff annotations
    expect(tools[2]).toEqual(expect.any(ManualCountTakeoffAnnotationToolHandler));
    expect(tools[3]).toEqual(expect.any(LengthTakeoffAnnotationToolHandler));
    expect(tools[4]).toEqual(expect.any(AutoCountTakeoffAnnotationToolHandler));

    // not takeoff annotations
    expect(tools[5]).toEqual(expect.any(PolygonAnnotationToolHandler));
    expect(tools[6]).toEqual(expect.any(RectangleAnnotationToolHandler));
    expect(tools[7]).toEqual(expect.any(CircleAnnotationToolHandler));
    expect(tools[8]).toEqual(expect.any(NoteAnnotationToolHandler));
    expect(tools[9]).toEqual(expect.any(ArrowAnnotationToolHandler));
    expect(tools[10]).toEqual(expect.any(LineHighlighterAnnotationToolHandler));
    expect(tools[11]).toEqual(expect.any(FreehandHighlighterAnnotationToolHandler));
    expect(tools[12]).toEqual(expect.any(PenToolHandler));
    expect(tools[13]).toEqual(expect.any(DimensionAnnotationToolHandler));
    expect(tools[14]).toEqual(expect.any(LinkedViewAnnotationToolHandler));
    expect(tools[15]).toEqual(expect.any(PathwayAnnotationToolHandler));
    expect(tools[16]).toEqual(expect.any(AvoidanceAreaAnnotationToolHandler));

    // not annotations
    expect(tools[17]).toEqual(expect.any(PatternSearchToolHandler));
    expect(tools[18]).toEqual(expect.any(AutocountMissedSymbolsToolHandler));
    expect(tools[19]).toEqual(expect.any(ManualDrawingAlignToolHandler));
    expect(tools[20]).toEqual(expect.any(SelectionRectangleToolHandler));
  });

  it('should return active canvas tools', () => {
    const tools = provider.getMainCanvasToolHandlers();
    expect(tools.length).toBe(1);

    expect(tools[0]).toEqual(expect.any(ScaleCalibrationToolHandler));
  });
});
