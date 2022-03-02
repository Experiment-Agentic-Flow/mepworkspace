import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import Utilities from 'libs/shared/canvas-framework/util/src/lib/core/utilities';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LinkTakeoffComponent } from './link-takeoff.component';

describe('LinkTakeoffComponent', () => {
  let component: LinkTakeoffComponent;
  let fixture: ComponentFixture<LinkTakeoffComponent>;

  let activeCanvasService: ActiveCanvasService;
  let canvasManager: CanvasManager;
  let toolsProvider: ToolsProvider;
  let utilities: Utilities;
  let GROUP_TYPE = AnnotationsConstants.GROUP_TYPE;

  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService);
    activeCanvasService.nextTakeoff$ = of(null);
    spyOnAllFunctions(activeCanvasService);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    toolsProvider = MockService(ToolsProvider);
    spyOnAllFunctions(toolsProvider);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    spyOn(Utilities, 'resetActiveTool');

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ToolsProvider, useValue: toolsProvider },
        { provide: Utilities, useValue: utilities },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('nextTakeoff$ should be activeCanvasService.nextTakeoff$', () => {
    // must be defined for use in template
    expect(component.nextTakeoff$).toBe(activeCanvasService.nextTakeoff$);
  });

  describe('cancel()', () => {
    it('should cancel canvas run if is not isLinkToEstimatingStep', () => {
      activeCanvasService.nextTakeoff$ = of({
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
        toolName: AnnotationsConstants.GROUP_TYPE.connectedLine,
      });
      component.cancel();
      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });

    [GROUP_TYPE.connectedLine, GROUP_TYPE.pointGroup].forEach((groupType) => {
      it(`should go to LinkExistingTakeoffAnnotation step for GROUP_TYPE= "${groupType}"`, () => {
        const nextTakeoff = {
          isLinkToEstimatingStep: true,
          takeoffId: 'test-takeoffId',
          toolName: groupType,
        };

        spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
        activeCanvasService.nextTakeoff$ = of(nextTakeoff);

        component.cancel();

        expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({ ...nextTakeoff });
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(toolsProvider.connectedLine, nextTakeoff.takeoffId);
        expect(canvasManager.cancelRun).not.toHaveBeenCalled();
      });
    });

    it(`should throw exception if the tool is not ${GROUP_TYPE.connectedLine} or ${GROUP_TYPE.pointGroup}`, () => {
      const nextTakeoff = {
        isLinkToEstimatingStep: true,
        takeoffId: 'test-takeoffId',
        toolName: AnnotationsConstants.GROUP_TYPE.arrow,
      };

      spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
      activeCanvasService.nextTakeoff$ = of(nextTakeoff);

      expect(() => component.cancel()).toThrow();
    });
  });

  describe('goToLinkToEstimatingStep()', () => {
    it('should go to LinkToEstimating step', () => {
      const nextTakeoff = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
        toolName: AnnotationsConstants.GROUP_TYPE.connectedLine,
      };

      spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
      activeCanvasService.nextTakeoff$ = of(nextTakeoff);

      component.goToLinkToEstimatingStep();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
      expect(Utilities.resetActiveTool).toHaveBeenCalled();
      expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({ ...nextTakeoff, isLinkToEstimatingStep: true });
    });
  });
});
