import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { LocalizationUtilities } from '../core/localization-utilities';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import { ArrowAnnotationToolHandler } from './arrow-annotation.tool-handler';
import { AutoCountTakeoffAnnotationToolHandler } from './auto-count-takeoff-annotation.tool-handler';
import { AutocountMissedSymbolsToolHandler } from './autocount-missed-symbols.tool-handler';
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
import { PatternSearchToolHandler } from './pattern-search.tool-handler';
import { PolygonAnnotationToolHandler } from './polygon-annotation.tool-handler';
import { PolygonWorkspaceAnnotationToolHandler } from './polygon-workspace-annotation.tool-handler';
import { RectangleAnnotationToolHandler } from './rectangle-annotation.tool-handler';
import { RectangularWorkspaceAnnotationToolHandler } from './rectangular-workspace-annotation.tool-handler';
import { ScaleCalibrationToolHandler } from './scale-calibration.tool-handler';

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
        { provide: DimensionAnnotationToolHandler, useValue: MockService(DimensionAnnotationToolHandler) },
        { provide: LinkedViewAnnotationToolHandler, useValue: MockService(LinkedViewAnnotationToolHandler) },
        { provide: PatternSearchToolHandler, useValue: MockService(PatternSearchToolHandler) },
        { provide: AutocountMissedSymbolsToolHandler, useValue: MockService(AutocountMissedSymbolsToolHandler) },
        { provide: ManualDrawingAlignToolHandler, useValue: MockService(ManualDrawingAlignToolHandler) },
        { provide: ScaleCalibrationToolHandler, useValue: MockService(ScaleCalibrationToolHandler) },
      ],
    }).inject(CanvasToolHandlersProvider);
  });

  it('should be created', () => {
    expect(provider).toBeTruthy();
  });

  it('should return foreground canvas tools', () => {
    const tools = provider.getForegroundCanvasToolHandlers();
    expect(tools.length).toBe(17);

    expect(tools[0]).toEqual(jasmine.any(RectangularWorkspaceAnnotationToolHandler));
    expect(tools[1]).toEqual(jasmine.any(PolygonWorkspaceAnnotationToolHandler));

    expect(tools[2]).toEqual(jasmine.any(ManualCountTakeoffAnnotationToolHandler));
    expect(tools[3]).toEqual(jasmine.any(LengthTakeoffAnnotationToolHandler));
    expect(tools[4]).toEqual(jasmine.any(AutoCountTakeoffAnnotationToolHandler));

    expect(tools[5]).toEqual(jasmine.any(PolygonAnnotationToolHandler));
    expect(tools[6]).toEqual(jasmine.any(RectangleAnnotationToolHandler));
    expect(tools[7]).toEqual(jasmine.any(CircleAnnotationToolHandler));
    expect(tools[8]).toEqual(jasmine.any(NoteAnnotationToolHandler));
    expect(tools[9]).toEqual(jasmine.any(ArrowAnnotationToolHandler));
    expect(tools[10]).toEqual(jasmine.any(LineHighlighterAnnotationToolHandler));
    expect(tools[11]).toEqual(jasmine.any(FreehandHighlighterAnnotationToolHandler));
    expect(tools[12]).toEqual(jasmine.any(DimensionAnnotationToolHandler));
    expect(tools[13]).toEqual(jasmine.any(LinkedViewAnnotationToolHandler));

    expect(tools[14]).toEqual(jasmine.any(PatternSearchToolHandler));
    expect(tools[15]).toEqual(jasmine.any(AutocountMissedSymbolsToolHandler));
    expect(tools[16]).toEqual(jasmine.any(ManualDrawingAlignToolHandler));
  });

  it('should return active canvas tools', () => {
    const tools = provider.getMainCanvasToolHandlers();
    expect(tools.length).toBe(1);

    expect(tools[0]).toEqual(jasmine.any(ScaleCalibrationToolHandler));
  });
});
