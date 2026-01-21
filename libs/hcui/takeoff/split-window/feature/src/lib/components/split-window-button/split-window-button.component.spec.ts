import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { SplitWindowButtonComponent } from './split-window-button.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('SplitWindowButtonComponent', () => {
  let component: SplitWindowButtonComponent;
  let fixture: ComponentFixture<SplitWindowButtonComponent>;
  let primaryDrawingStateService: PrimaryDrawingStateService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(() => {
    primaryDrawingStateService = MockService(PrimaryDrawingStateService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade, {
      isWindowDrawingDetached$: new Subject<boolean>(),
    });
    spyOnAllFunctions(splitWindowDrawingFacade);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      declarations: [SplitWindowButtonComponent],
      providers: [
        { provide: PrimaryDrawingStateService, useFactory: () => primaryDrawingStateService },
        { provide: SplitWindowDrawingFacade, useFactory: () => splitWindowDrawingFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
    TestBed.runInInjectionContext(takeUntilDestroyed);
  });

  function initComponent() {
    fixture = TestBed.createComponent(SplitWindowButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should subscribe to windowDrawingFacade isWindowDrawingDetached$', () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(true);

      initComponent();

      expect(component.isPrimaryDrawingDetached).toEqual(true);
    });
  });

  describe('splitPrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is already detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = true;

      component.splitPrimaryDrawingWindow();

      expect(splitWindowDrawingFacade.splitWindowDrawing).not.toHaveBeenCalled();
    });

    it('should emit windowDrawingFacade.splitWindowDrawing when primary drawing window is not detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = false;

      component.splitPrimaryDrawingWindow();

      expect(splitWindowDrawingFacade.splitWindowDrawing).toHaveBeenCalledTimes(1);
    });
  });

  describe('combinePrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is not detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = false;

      component.combinePrimaryDrawingWindow();

      expect(splitWindowDrawingFacade.combineWindowDrawing).not.toHaveBeenCalled();
    });

    it('should emit windowDrawingFacade.primaryDrawingCombined when primary drawing window is detached', () => {
      initComponent();
      component.isPrimaryDrawingDetached = true;

      component.combinePrimaryDrawingWindow();

      expect(splitWindowDrawingFacade.combineWindowDrawing).toHaveBeenCalledTimes(1);
    });
  });
});
