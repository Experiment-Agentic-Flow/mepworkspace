import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScalesService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolsService } from '../../services/tools.service';
import { CanvasToolbarComponent } from '../canvas-toolbar/canvas-toolbar.component';
import { DetachedGraphicalTakeoffToolbarComponent } from './detached-graphical-takeoff-toolbar.component';

describe('DetachedGraphicalTakeoffToolbarComponent', () => {
  let component: DetachedGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<DetachedGraphicalTakeoffToolbarComponent>;
  let stateService: StateService;
  let toolsService: ToolsService;
  let scalesService: ScalesService;

  beforeEach(async () => {
    scalesService = MockService(ScalesService, {
      selectedScale$: EMPTY,
    });
    stateService = MockService(StateService, {
      featureSaveOverlays$: of(true),
    });

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    (toolsService.getTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'takeoffToolId' } as CanvasCommand]);
    (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'nonTakeoffToolId' } as CanvasCommand]);
    (toolsService.getModeTools as jasmine.Spy).and.returnValue([{ id: 'modeToolId' } as CanvasCommand]);
    (toolsService.getShortcutTools as jasmine.Spy).and.returnValue([{ id: 'shortcutToolId' } as CanvasCommand]);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [DetachedGraphicalTakeoffToolbarComponent, MockComponent(CanvasToolbarComponent)],
      providers: [
        { provide: ScalesService, useValue: scalesService },
        { provide: StateService, useValue: stateService },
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
      expect(component.takeoffTools).toContain({ id: 'takeoffToolId' } as CanvasCommand);
      expect(toolsService.getTakeoffTools).toHaveBeenCalledWith(true);
    });

    it('should have detached non-takeoff tools', () => {
      createComponent();
      expect(component.nonTakeoffTools).toContain({ id: 'nonTakeoffToolId' } as CanvasCommand);
      expect(toolsService.getNonTakeoffTools).toHaveBeenCalledWith(true);
    });

    it('should have detached mode tools', () => {
      createComponent();
      expect(component.modeTools).toContain({ id: 'modeToolId' } as CanvasCommand);
      expect(toolsService.getModeTools).toHaveBeenCalledWith(true);
    });

    it('should have detached shortcut tools', () => {
      createComponent();
      expect(component.shortcutTools).toContain({ id: 'shortcutToolId' } as CanvasCommand);
      expect(toolsService.getShortcutTools).toHaveBeenCalledWith(true);
    });

    it('should disable dimension tool when scale is not set', () => {
      scalesService.selectedScale$ = of(undefined);

      (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([
        { id: 'nonTakeoffToolId', tool: { name: AnnotationGroupType.dimension } } as CanvasCommand,
      ]);

      createComponent();

      expect(
        component.nonTakeoffTools.find((tool) => tool.tool.name === AnnotationGroupType.dimension).enabled
      ).toBeFalse();
    });

    it('should disable dimension tool when scale is iso', () => {
      scalesService.selectedScale$ = of({ scaleType: ScaleType.NoScale } as Scale);

      (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([
        { id: 'nonTakeoffToolId', tool: { name: AnnotationGroupType.dimension } } as CanvasCommand,
      ]);

      createComponent();

      expect(
        component.nonTakeoffTools.find((tool) => tool.tool.name === AnnotationGroupType.dimension).enabled
      ).toBeFalse();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observable collections', () => {
      createComponent();
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('onToolSelected()', () => {
    it('should emit toolSelected', () => {
      createComponent();

      const toolSelectedSpy = spyOn(component.toolSelected, 'emit');

      const canvasCommand: CanvasCommand = { id: 'canvasCommandId' } as CanvasCommand;

      component.onToolSelected(canvasCommand);

      expect(toolSelectedSpy).toHaveBeenCalledWith(canvasCommand);
    });
  });
});
