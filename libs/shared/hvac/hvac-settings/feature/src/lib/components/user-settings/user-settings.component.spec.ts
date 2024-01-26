import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { StateService } from '../../application-services/state.service';
import { Router } from "@angular/router";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { MockService } from "ng-mocks";
import { UserSettingsComponent } from './user-settings.component';
import { of } from "rxjs";
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from "@angular/core";
import { MeasurementSystem } from "@hcworkspace/shared/estimating/estimates/model";

@Directive({
  selector: '[mepSpinner]',
  standalone: true
})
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

  const translocoServiceStub = MockService(TranslocoService, <any>{
    selectTranslate(key) {
      return of(key);
    },
    translate(key) {
      return key;
    },
    config: {
      availableLangs: ['en-en'],
      defaultLang: 'en-en',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  });

  beforeEach(async(() => {
    mockStateService = MockService(StateService, {
      saveUserSettings: function () { },
      userSettings$: of(null),
      region$: of(null)
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: StateService, useFactory: () => mockStateService },
      ],
      imports: [
        TranslocoLocaleModule, MepSpinnerDirectiveStub, UserSettingsComponent
      ],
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
      mockStateService.userSettings$ = of({ measurementUnit: unit });
      component.measurementUnit = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(component.measurementUnit).toBe(unit);
    });

    it('should set isSpinnerVisible to false', () => {
      component.isSpinnerVisible = true;

      component.ngOnInit();

      expect(component.isSpinnerVisible).toBeFalsy();
    });
  });

  describe('formComplete', () => {
    let routerStub;
    let routeSpy;

    beforeEach(() => {
      routerStub = <Router>TestBed.inject(Router);
      routeSpy = jest.spyOn(routerStub, 'navigateByUrl');
    });

    describe('onUserSettingsFormSubmit', () => {
      it('should navigate to root', () => {
        component.onUserSettingsFormSubmit(null);

        expect(routeSpy).toHaveBeenCalledWith('/home');
      });
    });

    describe('onUserSettingsFormCancel', () => {
      it('should navigate to root', () => {
        component.onUserSettingsFormCancel(null);

        expect(routeSpy).toHaveBeenCalledWith('/home');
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
