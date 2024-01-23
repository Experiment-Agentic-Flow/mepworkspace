import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacDimensionsTabComponent } from './hvac-dimensions-tab.component';
import { MockComponent, MockService } from 'ng-mocks';
import { HvacTakeoffDimensionsRowComponent } from '../hvac-takeoff-dimensions-row/hvac-takeoff-dimensions-row.component';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';
import { MepDynamicFormComponent } from '@hcworkspace/shared/user-interface/mep-dynamic-form';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { FormBuilder, FormControlStatus, FormGroup } from '@angular/forms';
import { FieldsService } from '../../services/fields.service';


describe('HvacTakeoffDimensionsComponent', () => {
  const stateServiceStub = MockService(TakeoffHvacFeatureStateServiceInterface, {
    featureHvacDynamicForms$: EMPTY
  });

  const fieldsServiceStub = {
    getFields() {
      return [
        {
          fieldGroupClassName: 'field-group',
          fieldGroup: [
            {
              key: 'w1',
              type: 'customNumberInput', //custom input type uses the custom wrapper, this is configured in the SharedUserInterfaceMepDynamicFormModule
              defaultValue: 10,
              props: {
                required: true,
                id: 'w1',
                label: 'W1',
                min: 1,
                max: 10000,
                maxIntegerDigits: 5,
                numberFormat: '#,##0.##',
              },
            },
            {
              key: 'h1',
              type: 'customNumberInput',
              defaultValue: 20,
              props: {
                required: true,
                id: 'h1',
                label: 'H1',
                min: 1,
                max: 10000,
                maxIntegerDigits: 5,
                numberFormat: '#,##0.##',
              },
            },
          ],
        }
      ]
    }
  };


  const formBuilder = new FormBuilder();

  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        HvacDimensionsTabComponent,
        MockComponent(HvacTakeoffDimensionsRowComponent),
        MockComponent(MepDynamicFormComponent)
      ],
      providers: [
        { provide: TakeoffHvacFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: FieldsService, useFactory: () => fieldsServiceStub },
      ],
    }).compileComponents();
  }));
  

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('isDynamicFormsEnabled$', () => {
    it('should show the dynamic forms component and not show the static form if true', () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(true);
      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      fixture.componentInstance.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      const dynamicForm = fixture.debugElement.query(By.css('#hvacDynamicForm'));
      const staticForm = fixture.debugElement.query(By.css('#hvacDimensions'));

      expect(dynamicForm).toBeTruthy();
      expect(staticForm).toBeFalsy();
    });

    it('should show the static form and not show the dymanic form component if false', () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(false);
      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      fixture.componentInstance.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      const dynamicForm = fixture.debugElement.query(By.css('#hvacDynamicForm'));
      const staticForm = fixture.debugElement.query(By.css('#hvacDimensions'));

      expect(dynamicForm).toBeFalsy();
      expect(staticForm).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should create the dimensions Form ', () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(false);
      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();     

      expect(component.dimensionsForm.controls.row1.value).toEqual(0);
      expect(component.dimensionsForm.controls.row2.value).toEqual(0);
      expect(component.dimensionsForm.controls.row3.value).toEqual(0);
      expect(component.dimensionsForm.controls.row4.value).toEqual(0);
    });

    it('should add the dimensions form to the takeoff form ', () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(false);
      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      spyOn(component.takeoffForm,"setControl");
      fixture.detectChanges();     

      expect(component.takeoffForm.setControl).toHaveBeenCalledWith('dimensions', component.dimensionsForm);
    });

    it('should set dynamic forms fields from the field service ', () => {
      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();     

      expect(component.dynamicFormfields.length).toEqual(4);
    });
  });

  describe('Error List', () => {
    it(`should show the list of errors when the form status becomes INVALID`, () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(false);
      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();     
      fixture.componentInstance.dimensionsForm.setErrors(null);
      fixture.detectChanges();     
      
      fixture.componentInstance.dimensionsForm.controls.row1.setErrors({test: "error test"});
      fixture.detectChanges();     
      let errorList = fixture.debugElement.query(By.css('#errorList'));
   
      expect(errorList.children[0].nativeElement.textContent.trim()).toEqual('error test');
    });

    it(`should not show the error list when the form status becomes Valid`, () => {
      const stateService: TakeoffHvacFeatureStateServiceInterface = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      stateService.featureHvacDynamicForms$ = of(false);
      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();     
      fixture.componentInstance.dimensionsForm.setErrors({});
      fixture.detectChanges();     
      
      fixture.componentInstance.dimensionsForm.setErrors(null);
      fixture.detectChanges();     
      let errorList = fixture.debugElement.query(By.css('#errorList'));

      expect(errorList).toBeNull();

    });
    it(`should NOT show the error list if the form status is PENDING`, () => {
      const statusChangeSubject = new BehaviorSubject<FormControlStatus>('VALID');
      const formBuilder = TestBed.inject(FormBuilder);
      const formGroup = MockService(FormGroup, { statusChanges: statusChangeSubject });
      spyOn(formBuilder, 'group').and.returnValue(formGroup);

      const fixture = TestBed.createComponent(HvacDimensionsTabComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      // Act
      statusChangeSubject.next('PENDING');
      fixture.detectChanges();
      let errorList = fixture.debugElement.query(By.css('#errorList'));

      expect(errorList).toBeNull();
    });
  });

});
