import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { SplitPrimaryDrawingButtonComponent } from './split-primary-drawing-button.component';

describe('SplitPrimaryDrawingButtonComponent', () => {
  let component: SplitPrimaryDrawingButtonComponent;
  let fixture: ComponentFixture<SplitPrimaryDrawingButtonComponent>;
  let primaryDrawingStateService: PrimaryDrawingStateService;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let router: Router;

  beforeEach(() => {
    primaryDrawingStateService = MockService(PrimaryDrawingStateService, {
      isPrimaryDrawingDetachable$: new Subject<boolean>(),
      activeDrawingId$: new Subject<string>(),
    });

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade, {
      isPrimaryDrawingDetached$: new Subject<boolean>(),
    });
    spyOnAllFunctions(splitPrimaryDrawingFacade);

    router = MockService(Router);
    spyOnAllFunctions(router);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      declarations: [SplitPrimaryDrawingButtonComponent],
      providers: [
        { provide: PrimaryDrawingStateService, useFactory: () => primaryDrawingStateService },
        { provide: SplitPrimaryDrawingFacade, useFactory: () => splitPrimaryDrawingFacade },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();
    TestBed.runInInjectionContext(takeUntilDestroyed);
  });

  function initComponent() {
    fixture = TestBed.createComponent(SplitPrimaryDrawingButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should subscribe to primaryDrawingFacade isPrimaryDrawingDetachable$', () => {
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(true);

      initComponent();

      expect(component.isPrimaryDrawingDetached).toBeTrue();
    });

    it('should subscribe to stateService activeDrawingId$', () => {
      const expectedDrawingId = 'activeDrawingId';
      primaryDrawingStateService.activeDrawingId$ = of(expectedDrawingId);

      initComponent();

      expect(component.activeDrawingId).toEqual(expectedDrawingId);
    });
  });

  describe('splitPrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is already detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = true;
      component.activeDrawingId = 'activeDrawingId';
      const windowOpenSpy = spyOn(window, 'open');

      component.splitPrimaryDrawingWindow();

      expect(windowOpenSpy).not.toHaveBeenCalled();
    });

    [undefined, null].forEach((testData) => {
      it(`should exit function when activeDrawingId is null or undefined`, () => {
        initComponent();
        component.isPrimaryDrawingDetached = false;
        component.activeDrawingId = testData;
        const windowOpenSpy = spyOn(window, 'open');

        component.splitPrimaryDrawingWindow();

        expect(windowOpenSpy).not.toHaveBeenCalled();
        expect(splitPrimaryDrawingFacade.primaryDrawingDetached).not.toHaveBeenCalled();
      });
    });

    it('should split primary drawing window', () => {
      initComponent();
      component.isPrimaryDrawingDetached = false;
      component.activeDrawingId = 'activeDrawingId';
      const primaryDrawingWindow = {} as Window;
      const windowOpenSpy = spyOn(window, 'open').and.returnValue(primaryDrawingWindow);

      component.splitPrimaryDrawingWindow();

      expect(windowOpenSpy).toHaveBeenCalledTimes(1);
      expect(primaryDrawingWindow['stateOptions']).toEqual({
        activeDrawingId: 'activeDrawingId',
        isPrimaryDrawingDetached: true,
      });
      expect(splitPrimaryDrawingFacade.primaryDrawingDetached).toHaveBeenCalledTimes(1);
    });
  });

  describe('combinePrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is not detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = false;

      component.combinePrimaryDrawingWindow();

      expect(splitPrimaryDrawingFacade.primaryDrawingCombined).not.toHaveBeenCalled();
    });

    it('should emit primaryDrawingFacade.primaryDrawingCombined', () => {
      initComponent();
      component.isPrimaryDrawingDetached = true;

      component.combinePrimaryDrawingWindow();

      expect(splitPrimaryDrawingFacade.primaryDrawingCombined).toHaveBeenCalledTimes(1);
    });
  });
});
