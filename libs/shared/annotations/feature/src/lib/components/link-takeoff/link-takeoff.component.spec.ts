import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LinkTakeoffComponent } from './link-takeoff.component';

describe('LinkTakeoffComponent', () => {
  let component: LinkTakeoffComponent;
  let fixture: ComponentFixture<LinkTakeoffComponent>;

  let activeCanvasService: ActiveCanvasService;
  let canvasManager: CanvasManager;

  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService);
    activeCanvasService.nextTakeoff$ = of(null);
    spyOnAllFunctions(activeCanvasService);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: CanvasManager, useValue: canvasManager },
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
    it('should cancel canvas run', () => {
      component.cancel();
      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });
  });
});
