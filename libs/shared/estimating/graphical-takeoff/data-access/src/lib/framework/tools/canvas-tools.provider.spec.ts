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
import { ArrowAnnotationTool } from './arrow-annotation.tool';
import { AutoCountTakeoffAnnotationTool } from './auto-count-takeoff-annotation.tool';
import { AutocountMissedSymbolsTool } from './autocount-missed-symbols.tool';
import { CanvasToolsProvider } from './canvas-tools.provider';
import { CircleAnnotationTool } from './circle-annotation.tool';
import { DimensionAnnotationTool } from './dimension-annotation.tool';
import { FreehandHighlighterAnnotationTool } from './freehand-highlighter-annotation.tool';
import { LengthTakeoffAnnotationTool } from './length-takeoff-annotation.tool';
import { LineHighlighterAnnotationTool } from './line-highlighter-annotation.tool';
import { LinkedViewAnnotationTool } from './linked-view-annotation.tool';
import { ManualCountTakeoffAnnotationTool } from './manual-count-takeoff-annotation.tool';
import { ManualDrawingAlignTool } from './manual-drawing-align.tool';
import { NoteAnnotationTool } from './note-annotation.tool';
import { PatternSearchTool } from './pattern-search.tool';
import { PolygonAnnotationTool } from './polygon-annotation.tool';
import { PolygonWorkspaceAnnotationTool } from './polygon-workspace-annotation.tool';
import { RectangleAnnotationTool } from './rectangle-annotation.tool';
import { RectangularWorkspaceAnnotationTool } from './rectangular-workspace-annotation.tool';
import { ScaleCalibrationTool } from './scale-calibration.tool';

describe('CanvasToolsProvider', () => {
  let provider: CanvasToolsProvider;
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
        CanvasToolsProvider,
        { provide: AutocountApi, useValue: {} },
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(CanvasToolsProvider);
  });

  it('should be created', () => {
    expect(provider).toBeTruthy();
  });

  it('should return foreground canvas tools', () => {
    const tools = provider.getForegroundCanvasTools();
    expect(tools.length).toBe(17);

    expect(tools[0]).toEqual(jasmine.any(RectangularWorkspaceAnnotationTool));
    expect(tools[1]).toEqual(jasmine.any(PolygonWorkspaceAnnotationTool));

    expect(tools[2]).toEqual(jasmine.any(ManualCountTakeoffAnnotationTool));
    expect(tools[3]).toEqual(jasmine.any(LengthTakeoffAnnotationTool));
    expect(tools[4]).toEqual(jasmine.any(AutoCountTakeoffAnnotationTool));

    expect(tools[5]).toEqual(jasmine.any(PolygonAnnotationTool));
    expect(tools[6]).toEqual(jasmine.any(RectangleAnnotationTool));
    expect(tools[7]).toEqual(jasmine.any(CircleAnnotationTool));
    expect(tools[8]).toEqual(jasmine.any(NoteAnnotationTool));
    expect(tools[9]).toEqual(jasmine.any(ArrowAnnotationTool));
    expect(tools[10]).toEqual(jasmine.any(LineHighlighterAnnotationTool));
    expect(tools[11]).toEqual(jasmine.any(FreehandHighlighterAnnotationTool));
    expect(tools[12]).toEqual(jasmine.any(DimensionAnnotationTool));
    expect(tools[13]).toEqual(jasmine.any(LinkedViewAnnotationTool));

    expect(tools[14]).toEqual(jasmine.any(PatternSearchTool));
    expect(tools[15]).toEqual(jasmine.any(AutocountMissedSymbolsTool));
    expect(tools[16]).toEqual(jasmine.any(ManualDrawingAlignTool));
  });

  it('should return active canvas tools', () => {
    const tools = provider.getMainCanvasTools();
    expect(tools.length).toBe(1);

    expect(tools[0]).toEqual(jasmine.any(ScaleCalibrationTool));
  });
});
