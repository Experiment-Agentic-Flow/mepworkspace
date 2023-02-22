import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolbarComponent, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { cold } from 'jasmine-marbles';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { DrawingViewCanvasToolbarComponent } from './drawing-view-canvas-toolbar.component';

describe('DrawingViewCanvasToolbarComponent', () => {
  let component: DrawingViewCanvasToolbarComponent;
  let fixture: ComponentFixture<DrawingViewCanvasToolbarComponent>;
  let stateService: StateService;
  let toolsService: ToolsService;

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.enableDetachedWindowSelect$ = of(true);
    stateService.featureSaveOverlays$ = of(true);

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    (toolsService.getTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'takeoffToolId' } as CanvasCommand]);
    (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'nonTakeoffToolId' } as CanvasCommand]);
    (toolsService.getModeTools as jasmine.Spy).and.returnValue([{ id: 'modeToolId' } as CanvasCommand]);
    (toolsService.getShortcutTools as jasmine.Spy).and.returnValue([{ id: 'shortcutToolId' } as CanvasCommand]);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [DrawingViewCanvasToolbarComponent, MockComponent(ToolbarComponent)],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: ToolsService, useValue: toolsService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingViewCanvasToolbarComponent);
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

    [true, false].forEach((enableDetachedWindowSelect) => {
      it(`should have set enableDetachedWindowSelect$ = "${enableDetachedWindowSelect}" when stateService.enableDetachedWindowSelect$ = "${enableDetachedWindowSelect}"`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.enableDetachedWindowSelect$ = cold('a', { a: enableDetachedWindowSelect });

        fixture = TestBed.createComponent(DrawingViewCanvasToolbarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.enableDetachedWindowSelect$).toBeObservable(cold('b', { b: enableDetachedWindowSelect }));
      });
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
