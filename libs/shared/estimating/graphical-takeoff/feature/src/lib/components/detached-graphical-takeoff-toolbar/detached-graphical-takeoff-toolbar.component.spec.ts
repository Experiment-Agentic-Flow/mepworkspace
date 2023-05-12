import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasToolbarComponent } from '../canvas-toolbar/canvas-toolbar.component';
import { DetachedGraphicalTakeoffToolbarComponent } from './detached-graphical-takeoff-toolbar.component';

describe('DetachedGraphicalTakeoffToolbarComponent', () => {
  let component: DetachedGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<DetachedGraphicalTakeoffToolbarComponent>;
  let stateService: StateService;
  let toolsService: ToolsService;

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.featureSaveOverlays$ = of(true);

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
        { provide: StateService, useValue: stateService },
        { provide: ToolsService, useValue: toolsService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetachedGraphicalTakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('init', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have detached takeoff tools', () => {
      expect(component.takeoffTools).toContain({ id: 'takeoffToolId' } as CanvasCommand);
      expect(toolsService.getTakeoffTools).toHaveBeenCalledWith(true);
    });

    it('should have detached non-takeoff tools', () => {
      expect(component.nonTakeoffTools).toContain({ id: 'nonTakeoffToolId' } as CanvasCommand);
      expect(toolsService.getNonTakeoffTools).toHaveBeenCalledWith(true);
    });

    it('should have detached mode tools', () => {
      expect(component.modeTools).toContain({ id: 'modeToolId' } as CanvasCommand);
      expect(toolsService.getModeTools).toHaveBeenCalledWith(true);
    });

    it('should have detached shortcut tools', () => {
      expect(component.shortcutTools).toContain({ id: 'shortcutToolId' } as CanvasCommand);
      expect(toolsService.getShortcutTools).toHaveBeenCalledWith(true);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observable collections', () => {
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('onToolSelected()', () => {
    it('should emit toolSelected', () => {
      const toolSelectedSpy = spyOn(component.toolSelected, 'emit');

      const canvasCommand: CanvasCommand = { id: 'canvasCommandId' } as CanvasCommand;

      component.onToolSelected(canvasCommand);

      expect(toolSelectedSpy).toHaveBeenCalledWith(canvasCommand);
    });
  });
});
