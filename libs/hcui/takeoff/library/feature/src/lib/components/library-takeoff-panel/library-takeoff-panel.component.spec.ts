import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';

import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { MockComponent, MockDirective, MockRender, MockService, ngMocks } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { LibraryTakeoffDetailComponent } from '../library-takeoff-detail/library-takeoff-detail.component';
import { LibraryTakeoffPanelComponent } from './library-takeoff-panel.component';

describe('LibraryTakeoffPanelComponent', () => {
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { isTakeoffLoaded$: of(false) });
    const libraryTakeoffFacade = MockService(LibraryTakeoffFacade, { takeoffComitted() {} });
    const stateService = MockService(HcuiTakeoffLibraryFeatureStateService, {
      currency$: of('CHF'),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        LibraryTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(LibraryTakeoffDetailComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffAutoFittingsToggleComponent),
      ],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateService },
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set the current estimates currency as a string', () => {
    const stateService = TestBed.inject(HcuiTakeoffLibraryFeatureStateService);
    stateService.currency$ = of('GBP');
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;

    let result;
    fixture.detectChanges();

    component.ngOnInit();
    component.currency$.subscribe((currency) => (result = currency));

    expect(result).toEqual('GBP');
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.sharedTakeoffFeature.takeoffPanel.takeoffItem');
  });

  it('should busy the panel until details have been loaded', () => {
    const loadedSubject = new BehaviorSubject<boolean>(false);
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.isTakeoffLoaded$ = loadedSubject.asObservable();
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.showBusy).toBeTruthy();

    loadedSubject.next(true);
    fixture.detectChanges();

    panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.showBusy).toBeFalsy();
  });

  describe('Takeoff Details', () => {
    it('should provide the takeoff form to the library details', () => {
      const expectedForm = new FormGroup({});

      const fixture = MockRender(LibraryTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let detailsComponent = fixture.debugElement
        .query(By.directive(LibraryTakeoffDetailComponent))
        .injector.get(LibraryTakeoffDetailComponent);
      expect(detailsComponent.takeoffForm).toBe(expectedForm);
    });
  });

  describe('Automatic Fittings', () => {
    it('should show auto fittings when enabled', () => {
      const fixture = MockRender(LibraryTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, {});

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).not.toBeNull();
    });

    it('should hide auto fittings when disabled', () => {
      const fixture = MockRender(LibraryTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = false;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective);

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).toBeNull();
    });
  });

  describe('onTakeoffCommitted()', () => {
    it('should call takeoffComitted()', () => {
      const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const libraryFacade = TestBed.inject(LibraryTakeoffFacade);
      const takeoffCommittedSpy = spyOn(libraryFacade, 'takeoffComitted');
      component.onTakeoffCommitted();

      expect(takeoffCommittedSpy).toHaveBeenCalled();
    });
  });
});
