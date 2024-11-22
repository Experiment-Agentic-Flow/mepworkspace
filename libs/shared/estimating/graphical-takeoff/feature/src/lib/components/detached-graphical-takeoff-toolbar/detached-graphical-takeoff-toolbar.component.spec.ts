import { signal, SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCommand, CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { ToolsService } from '../../services/tools.service';
import { CanvasToolbarComponent } from '../canvas-toolbar/canvas-toolbar.component';
import { DetachedGraphicalTakeoffToolbarComponent } from './detached-graphical-takeoff-toolbar.component';

describe('DetachedGraphicalTakeoffToolbarComponent', () => {
  let component: DetachedGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<DetachedGraphicalTakeoffToolbarComponent>;
  let drawingCompareApi: DrawingCompareApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let toolsService: ToolsService;

  beforeEach(async () => {
    drawingCompareApi = MockService(DrawingCompareApi, {
      get drawingCompareMode() {
        return signal(false);
      },
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool$() {
        return EMPTY;
      },
      get polarMode() {
        return signal(false);
      },
      get isCrossHairEnabled() {
        return signal(false);
      },
      get pointText() {
        return signal(false);
      },
      get areAnnotationsHidden() {
        return signal(false);
      },
      get canvasTool() {
        return signal({} as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    (toolsService.getTakeoffTools as jest.Mock).mockReturnValue([{ id: 'takeoffToolId' } as CanvasCommand]);
    (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([{ id: 'nonTakeoffToolId' } as CanvasCommand]);
    (toolsService.getModeTools as jest.Mock).mockReturnValue([{ id: 'modeToolId' } as CanvasCommand]);
    (toolsService.getDrawingTools as jest.Mock).mockReturnValue([{ id: 'drawingToolId' } as CanvasCommand]);
    (toolsService.getDebugTools as jest.Mock).mockReturnValue([{ id: 'debug-tool' } as CanvasCommand]);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: false,
          },
        }),
      ],
      declarations: [DetachedGraphicalTakeoffToolbarComponent, MockComponent(CanvasToolbarComponent)],
      providers: [
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: ToolsService, useValue: toolsService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DetachedGraphicalTakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('init', () => {
    it('should create', () => {
      expect(createComponent()).toBeTruthy();
    });

    it('should have detached takeoff tools', () => {
      createComponent();
      expect(component.takeoffTools).toContainEqual({ id: 'takeoffToolId' } as CanvasCommand);
      expect(toolsService.getTakeoffTools).toHaveBeenCalledWith(true);
    });

    it('should have detached non-takeoff tools', () => {
      createComponent();
      expect(component.nonTakeoffTools).toContainEqual({ id: 'nonTakeoffToolId' } as CanvasCommand);
      expect(toolsService.getNonTakeoffTools).toHaveBeenCalledWith(true);
    });

    it('should have detached mode tools', () => {
      createComponent();
      expect(component.modeTools).toContainEqual({ id: 'modeToolId' } as CanvasCommand);
      expect(toolsService.getModeTools).toHaveBeenCalledWith(true);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observable collections', () => {
      createComponent();
      const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should enable dimension tools when scale is not isometric', () => {
      (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([
        { id: 'nonTakeoffToolId', tool: { name: AnnotationGroupType.dimension } } as CanvasCommand,
      ]);
      const drawing: Drawing = {
        scale: {
          scaleType: ScaleType.Imperial,
        } as Scale,
      } as Drawing;

      const changes: SimpleChanges = {
        selectedDrawing: new SimpleChange(null, drawing, false),
      };

      createComponent().ngOnChanges(changes);

      expect(
        component.nonTakeoffTools.find((tool) => tool.tool.name === AnnotationGroupType.dimension).enabled
      ).toBeTrue();
    });

    it('should disable dimension tool when scale is isometric', () => {
      (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([
        { id: 'nonTakeoffToolId', tool: { name: AnnotationGroupType.dimension } } as CanvasCommand,
      ]);

      const drawing: Drawing = {
        scale: {
          scaleType: ScaleType.NoScale,
        } as Scale,
      } as Drawing;

      const changes: SimpleChanges = {
        selectedDrawing: new SimpleChange(null, drawing, false),
      };

      createComponent().ngOnChanges(changes);

      expect(
        component.nonTakeoffTools.find((tool) => tool.tool.name === AnnotationGroupType.dimension).enabled
      ).toBeFalse();
    });

    it('should disable dimension tool when scale is not set', () => {
      (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([
        { id: 'nonTakeoffToolId', tool: { name: AnnotationGroupType.dimension } } as CanvasCommand,
      ]);

      const drawing: Drawing = {} as Drawing;
      const changes: SimpleChanges = {
        selectedDrawing: new SimpleChange(null, drawing, false),
      };

      createComponent().ngOnChanges(changes);

      expect(
        component.nonTakeoffTools.find((tool) => tool.tool.name === AnnotationGroupType.dimension).enabled
      ).toBeFalse();
    });
  });

  describe('onToolSelected()', () => {
    it('should emit toolSelected', () => {
      createComponent();

      const toolSelectedSpy = jest.spyOn(component.toolSelected, 'emit');

      const canvasCommand: CanvasCommand = { id: 'canvasCommandId' } as CanvasCommand;

      component.onToolSelected(canvasCommand);

      expect(toolSelectedSpy).toHaveBeenCalledWith(canvasCommand);
    });
  });
});
