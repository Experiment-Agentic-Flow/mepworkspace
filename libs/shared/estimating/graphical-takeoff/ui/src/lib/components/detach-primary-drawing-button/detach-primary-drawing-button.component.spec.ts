import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/utilities/detach-window';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { PrimaryDrawingButtonStateService } from '../../application-services/state.service';
import { DetachPrimaryDrawingButtonComponent } from './detach-primary-drawing-button.component';

describe('DetachPrimaryDrawingButtonComponent', () => {
  let component: DetachPrimaryDrawingButtonComponent;
  let fixture: ComponentFixture<DetachPrimaryDrawingButtonComponent>;
  let stateService: PrimaryDrawingButtonStateService;
  let router: Router;
  let detachedWindowService: DetachedWindowService;

  beforeEach(() => {
    stateService = MockService(PrimaryDrawingButtonStateService, {
      isPrimaryDrawingWindowDetachable$: of(false),
    });

    router = MockService(Router);
    spyOnAllFunctions(router);

    detachedWindowService = MockService(DetachedWindowService);
    spyOnAllFunctions(detachedWindowService);

    TestBed.configureTestingModule({
      declarations: [DetachPrimaryDrawingButtonComponent],
      providers: [
        { provide: PrimaryDrawingButtonStateService, useFactory: () => stateService },
        { provide: Router, useValue: router },
        { provide: DetachedWindowService, useValue: detachedWindowService },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(DetachPrimaryDrawingButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('detachPrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is already detached', () => {
      initComponent();
      component.isPrimaryDrawingWindowDetached = true;
      const windowOpenSpy = spyOn(window, 'open');

      component.detachPrimaryDrawingWindow();

      expect(windowOpenSpy).not.toHaveBeenCalled();
    });

    [undefined, {}].forEach((testData) => {
      it(`should exit function when activeDrawing or it's Id are not set`, () => {
        initComponent();
        component.isPrimaryDrawingWindowDetached = false;
        component.activeDrawing = testData as Drawing;
        const windowOpenSpy = spyOn(window, 'open');

        component.detachPrimaryDrawingWindow();

        expect(component.isPrimaryDrawingWindowDetached).toBeTrue();
        expect(windowOpenSpy).not.toHaveBeenCalled();
      });
    });

    it('should detach primary drawing window', () => {
      initComponent();
      component.isPrimaryDrawingWindowDetached = false;
      component.activeDrawing = {
        id: 'activeDrawingId',
      } as Drawing;
      const detachedWindow = {} as Window;
      const windowOpenSpy = spyOn(window, 'open').and.returnValue(detachedWindow);

      component.detachPrimaryDrawingWindow();

      expect(windowOpenSpy).toHaveBeenCalledTimes(1);
      expect(detachedWindow['stateOptions']).toEqual({
        activeDrawingId: 'activeDrawingId',
        isPrimaryDrawingDetached: true,
      });
    });
  });
});
