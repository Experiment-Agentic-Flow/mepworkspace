import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { PrimaryDrawingWindowDetachedService } from '../../services/primary-drawing-window-detached.service';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { PrimaryDrawingButtonStateService } from '../../application-services/state.service';
import { DetachPrimaryDrawingButtonComponent } from './detach-primary-drawing-button.component';

describe('DetachPrimaryDrawingButtonComponent', () => {
  let component: DetachPrimaryDrawingButtonComponent;
  let fixture: ComponentFixture<DetachPrimaryDrawingButtonComponent>;
  let stateService: PrimaryDrawingButtonStateService;
  let router: Router;
  let primaryDrawingWindowDetachedService: PrimaryDrawingWindowDetachedService;

  beforeEach(() => {
    stateService = MockService(PrimaryDrawingButtonStateService, {
      isPrimaryDrawingWindowDetachable$: of(false),
    });

    router = MockService(Router);
    spyOnAllFunctions(router);

    primaryDrawingWindowDetachedService = MockService(PrimaryDrawingWindowDetachedService, {
      isPrimaryDrawingWindowDetached$: of(false),
    });
    spyOnAllFunctions(primaryDrawingWindowDetachedService);

    TestBed.configureTestingModule({
      declarations: [DetachPrimaryDrawingButtonComponent],
      providers: [
        { provide: PrimaryDrawingButtonStateService, useFactory: () => stateService },
        { provide: Router, useValue: router },
        { provide: PrimaryDrawingWindowDetachedService, useValue: primaryDrawingWindowDetachedService },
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
      fixture = TestBed.createComponent(DetachPrimaryDrawingButtonComponent);
      component = fixture.componentInstance;
      primaryDrawingWindowDetachedService.isPrimaryDrawingWindowDetached$ = of(true);
      fixture.detectChanges();

      component.activeDrawingId = 'activeDrawingId';
      const windowOpenSpy = spyOn(window, 'open');

      component.detachPrimaryDrawingWindow();

      expect(windowOpenSpy).not.toHaveBeenCalled();
    });

    [undefined, null].forEach((testData) => {
      it(`should exit function when activeDrawingId is null or undefined`, () => {
        initComponent();
        primaryDrawingWindowDetachedService.isPrimaryDrawingWindowDetached$ = of(false);
        fixture.detectChanges();
        component.activeDrawingId = testData;
        const windowOpenSpy = spyOn(window, 'open');

        component.detachPrimaryDrawingWindow();

        expect(primaryDrawingWindowDetachedService.setIsPrimaryDrawingWindowDetached).not.toHaveBeenCalled();
        expect(windowOpenSpy).not.toHaveBeenCalled();
      });
    });

    it('should detach primary drawing window', () => {
      initComponent();
      primaryDrawingWindowDetachedService.isPrimaryDrawingWindowDetached$ = of(false);
      fixture.detectChanges();
      component.activeDrawingId = 'activeDrawingId';
      const detachedWindow = {} as Window;
      const windowOpenSpy = spyOn(window, 'open').and.returnValue(detachedWindow);

      component.detachPrimaryDrawingWindow();

      expect(primaryDrawingWindowDetachedService.setIsPrimaryDrawingWindowDetached).toHaveBeenCalledWith(true);
      expect(windowOpenSpy).toHaveBeenCalledTimes(1);
      expect(detachedWindow['stateOptions']).toEqual({
        activeDrawingId: 'activeDrawingId',
        isPrimaryDrawingDetached: true,
      });
    });
  });

  describe('combinePrimaryDrawingWindow', () => {
    it('should emit primaryDrawingCombined and setIsPrimaryDrawingWindowDetached to false', () => {
      initComponent();
      let primaryDrawingCombinedSpy = spyOn(component.primaryDrawingCombined, 'emit');

      component.combinePrimaryDrawingWindow();

      expect(primaryDrawingWindowDetachedService.setIsPrimaryDrawingWindowDetached).toHaveBeenCalledWith(false);
      expect(primaryDrawingCombinedSpy).toHaveBeenCalled();
    });
  });
});
