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
import { MeasurementSystem } from "@hcworkspace/shared/estimating/estimates/model";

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
  //   abstract userSettings$: Observable<any>;
  //   abstract region$: Observable<Region>;
  //   abstract saveUserSettings(settings);
    mockStateService = MockService(StateService, {
      saveUserSettings: function (){},
      userSettings$: of(null),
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

    it('should set the measurementUnit from the userSettings', () => {
      const unit = MeasurementSystem.UsScale;
      mockStateService.userSettings$ = of({measurementUnit: unit});
      component.measurementUnit = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(component.measurementUnit).toBe(unit);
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


  describe('onMeasurementUnitChanged', () => {
    it('should set the measurementUnit to the event value', () => {
      const system = MeasurementSystem.UsScale;
      component.measurementUnit = MeasurementSystem.MetricScale;
      const event = { target: { value: system } };

      component.onMeasurementUnitChanged(event);

      expect(component.measurementUnit).toBe(system);
    });
  });

});
