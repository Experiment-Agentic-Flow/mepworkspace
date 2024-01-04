import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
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
  });

  describe('splitPrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is already detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = true;
      //const windowOpenSpy = spyOn(window, 'open');

      component.splitPrimaryDrawingWindow();

      expect(splitPrimaryDrawingFacade.splitPrimaryDrawing).not.toHaveBeenCalled();
    });

    it('should split primary drawing window', () => {
      initComponent();
      component.isPrimaryDrawingDetached = false;
      const primaryDrawingWindow = {} as Window;
      const windowOpenSpy = spyOn(window, 'open').and.returnValue(primaryDrawingWindow);

      component.splitPrimaryDrawingWindow();

      expect(windowOpenSpy).toHaveBeenCalledTimes(1);
      expect(primaryDrawingWindow['stateOptions']).toEqual({
        isPrimaryDrawingDetached: true,
      });
      expect(splitPrimaryDrawingFacade.splitPrimaryDrawing).toHaveBeenCalledTimes(1);
      expect(window.name).toEqual(PRIMARY_APPLICATION_WINDOW_NAME);
    });
  });

  describe('combinePrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is not detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = false;

      component.combinePrimaryDrawingWindow();

      expect(splitPrimaryDrawingFacade.combinePrimaryDrawing).not.toHaveBeenCalled();
    });

    it('should emit primaryDrawingFacade.primaryDrawingCombined', () => {
      initComponent();
      component.isPrimaryDrawingDetached = true;

      component.combinePrimaryDrawingWindow();

      expect(splitPrimaryDrawingFacade.combinePrimaryDrawing).toHaveBeenCalledTimes(1);
    });
  });
});
