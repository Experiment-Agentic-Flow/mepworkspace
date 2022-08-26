import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DrawingViewCanvasToolbarComponent } from './drawing-view-canvas-toolbar.component';
import { StateService } from '../../application-services/state.service';
import { ToolbarComponent, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { cold } from 'jasmine-marbles';

describe('DrawingViewCanvasToolbarComponent', () => {
  let component: DrawingViewCanvasToolbarComponent;
  let fixture: ComponentFixture<DrawingViewCanvasToolbarComponent>;
  let stateService: StateService;
  let toolsService: ToolsService;

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.enableDetachedWindowSelect$ = of(true);

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'commandId' } as CanvasCommand]);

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

    it('should have not takeoff tools', () => {
      expect(component.nonTakeoffTools).toContain({ id: 'commandId' } as CanvasCommand);
      expect(toolsService.getNonTakeoffTools).toHaveBeenCalledWith(true);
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
      const unsubscribeSpy = spyOn(component.unsubscribe, 'next');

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
