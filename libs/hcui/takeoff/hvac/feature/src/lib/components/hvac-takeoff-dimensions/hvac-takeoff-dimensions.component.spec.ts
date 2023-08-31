import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacTakeoffDimensionsComponent } from './hvac-takeoff-dimensions.component';
import { MockComponent, MockService } from 'ng-mocks';
import { HvacTakeoffDimensionsRowComponent } from '../hvac-takeoff-dimensions-row/hvac-takeoff-dimensions-row.component';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { MepDynamicFormComponent } from '@hcworkspace/shared/user-interface/mep-dynamic-form';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';


describe('HvacTakeoffDimensionsComponent', () => {
  const stateServiceStub = MockService(TakeoffHvacFeatureStateServiceInterface, {
    featureHvacDynamicForms$: EMPTY
  });


  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        HvacTakeoffDimensionsComponent,
        MockComponent(HvacTakeoffDimensionsRowComponent),
        MockComponent(MepDynamicFormComponent)
      ],
      providers: [
        { provide: TakeoffHvacFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffDimensionsComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('isDynamicFormsEnabled$', () => {
    it('should show the dynamic forms component and not show the static form if true', () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(true);
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsComponent);
      fixture.detectChanges();

      const dynamicForm = fixture.debugElement.query(By.css('#hvacDynamicForm'));
      const staticForm = fixture.debugElement.query(By.css('#hvacDimensions'));

      expect(dynamicForm).toBeTruthy();
      expect(staticForm).toBeFalsy();
    });

    it('should show the static form and not show the dymanic form component if false', () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(false);
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsComponent);
      fixture.detectChanges();

      const dynamicForm = fixture.debugElement.query(By.css('#hvacDynamicForm'));
      const staticForm = fixture.debugElement.query(By.css('#hvacDimensions'));

      expect(dynamicForm).toBeFalsy();
      expect(staticForm).toBeTruthy();
    });
  });

});
