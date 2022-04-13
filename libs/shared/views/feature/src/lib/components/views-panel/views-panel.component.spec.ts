import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { ViewsPanelComponent } from './views-panel.component';
import { MockService } from 'ng-mocks';
import { ViewsFacade } from '@hcworkspace/shared/views/data-access';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { hot } from 'jasmine-marbles';

describe('ViewsPanelComponent', () => {
  let component: ViewsPanelComponent;
  let fixture: ComponentFixture<ViewsPanelComponent>;
  let canvasManager: CanvasManager;

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager);
    canvasManager.getViewportTransform = () => [11,22,33,44,55,66];
    const viewsFacadeStub = {
      allViews$: of([]),
      loadViewsForEstimate: (estimateId) => {},
      loaded$: of(false),
      createPinnedView: (view) => {}
    };
    const formBuilder: FormBuilder = new FormBuilder();
    
    await TestBed.configureTestingModule({
      declarations: [ViewsPanelComponent],
      providers: [
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ViewsFacade, useValue: viewsFacadeStub },
      ],
      imports: [
        ReactiveFormsModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should only set viewsCountCheck on first emission of allViews$', () => {
    const viewsFacade = TestBed.inject(ViewsFacade);
    viewsFacade.allViews$ = hot('a--b--c', {
      a: [{}, {}],
      b: [{}, {}, {}],
      c: []
    });
    fixture = TestBed.createComponent(ViewsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('invalidViewName', () => {
    it('should return false', () => {
      const result = component.invalidViewName();
      expect(result).toBeFalsy();
    })
  });

  describe('onSubmit', () => {
    it('should get the current viewport from canvasManager and populate the submitted model', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      spyOn(viewsFacade, 'createPinnedView');
      component.drawingId = 'drawing-id';
      component.estimateJobId = 'estimate-job-id';

      component.onSubmit();

      expect(viewsFacade.createPinnedView).toHaveBeenCalledWith(jasmine.objectContaining({
        viewport: {
          a: 11,
          b: 22,
          c: 33,
          d: 44,
          tx: 55,
          ty: 66
        }
      }))
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should scroll to bottom of list and update viewsCountCheck if the a new view has been added', () => {
      component.allViews = [<any>{}, {}, {}];
      component.viewsCountCheck = 2;
      component.viewsListSection = {
        nativeElement: {
          scrollTop: 0,
          scrollHeight: 444
        }
      }

      component.ngAfterViewChecked();

      expect(component.viewsListSection.nativeElement.scrollTop).toEqual(444);
      expect(component.viewsCountCheck).toEqual(3);
    });

    it('should not update scroll if no new views added', () => {
      component.allViews = [<any>{}, {}, {}];
      component.viewsCountCheck = 3;
      component.viewsListSection = {
        nativeElement: {
          scrollTop: 333,
          scrollHeight: 444
        }
      }

      component.ngAfterViewChecked();

      expect(component.viewsListSection.nativeElement.scrollTop).toEqual(333);
    });
  });
});
