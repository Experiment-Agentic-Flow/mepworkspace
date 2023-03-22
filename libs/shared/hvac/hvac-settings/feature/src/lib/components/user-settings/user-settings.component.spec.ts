import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { StateService } from '../../application-services/state.service';
import { Router } from "@angular/router";
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { MockService } from "ng-mocks";
import { UserSettingsComponent } from './user-settings.component';
import { Customer } from "@hcworkspace/shared/platform/mep-license/model";
import { of } from "rxjs";
import { Discriminator } from "@hcworkspace/data-models/estimate-models";
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from "@angular/core";

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('UserSettingsComponent', () => {
  let mockStateService: StateService;
  const routerStub: Router = <any>{
    navigateByUrl() { },
  };

  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;

  beforeEach(async(() => {

    mockStateService = MockService(StateService, {
      featureShowSiteUnderConstruction$: of(true),
      customer$: of(<Customer>{
        accountName: 'DummyCustomerAccountNameInit'
      }),
      applicationSettings$: null,
      region$: of(null)
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: StateService, useFactory: () => mockStateService },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule,],
      declarations: [UserSettingsComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    [
      { region: Discriminator.US, unit: 'UsScale' },
      { region: Discriminator.UK, unit: 'MetricScale' },
      { region: Discriminator.CA, unit: 'MetricScale' },
      { region: Discriminator.CH, unit: 'MetricScale' },
    ].forEach((testCase) => {
      it(`should set measurementUnit to '${testCase.unit}' if region is ${testCase.region}`, () => {
        mockStateService.region$ = of(testCase.region);
        component.ngOnInit();
        expect(component.measurementUnit).toEqual(testCase.unit);
      });
    });

    it('should set showBusy to false', () => {
      component.showBusy = true;

      component.ngOnInit();

      expect(component.showBusy).toBeFalse();
    });
  });

  describe('formComplete', () => {
    let routerStub;
    let routeSpy;

    beforeEach(() => {
      routerStub = <Router>TestBed.inject(Router);
      routeSpy = spyOn(routerStub, 'navigateByUrl');
    });

    describe('onUserSettingsFormSubmit', () => {
      it('should navigate to root', () => {
        component.onUserSettingsFormSubmit(null);

        expect(routeSpy).toHaveBeenCalledWith('/');
      });
    });

    describe('onUserSettingsFormCancel', () => {
      it('should navigate to root', () => {
        component.onUserSettingsFormCancel(null);

        expect(routeSpy).toHaveBeenCalledWith('/');
      });
    });
  });


  xdescribe('ngOnDestroy', () => {

  });

});
