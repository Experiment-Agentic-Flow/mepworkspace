import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';

describe('AssemblyTakeoffDetailComponent', () => {
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { activeTakeoff$: of({} as any) });
    const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade, { assemblyType$: of(undefined) });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        AssemblyTakeoffDetailComponent,
        MockComponent(ItemDescriptionComponent),
        MockComponent(TakeoffMeasureComponent),
      ],
      providers: [
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  const setupFixture = () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should set the detail formGroup to the inputted takeoff form', () => {
    const expectedForm = new FormGroup([]);
    const fixture = setupFixture();
    fixture.componentInstance.takeoffForm = expectedForm;
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(expectedForm);
  });

  describe('description', () =>{
    it('should populate the description when takeoff exists', () => {
      const expectedDescription = 'item-description';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ description: expectedDescription } as any);
  
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(ItemDescriptionComponent));
  
      expect(descriptionComponent.attributes['formControlName']).toEqual('description');
      expect(fixture.componentInstance.takeoffForm.controls.description.value).toBe(expectedDescription);
    });

    it('should configure the description to be multiline', () => {
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(ItemDescriptionComponent)).injector.get(ItemDescriptionComponent);
  
      expect(descriptionComponent.isMultiLine).toBeTrue();
    });

    it('should configure the description as required', () => {
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(ItemDescriptionComponent)).injector.get(ItemDescriptionComponent);
  
      expect(descriptionComponent.isRequired).toBeTrue();
    });

    it('should configure the description as editable', () => {
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(ItemDescriptionComponent)).injector.get(ItemDescriptionComponent);
  
      expect(descriptionComponent.isEditable).toBeTrue();
    });
  })

  describe('takeoff measure', () => {
    it('should be configured with the components takeoff form', () => {
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(descriptionComponent.takeoffForm).toEqual(fixture.componentInstance.takeoffForm);
    });

    it('should be configure to have a minimum cout value of 1', () => {
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(descriptionComponent.minCountValue).toBe(1);
    });

    it('should be configure to have a minimum length value of 0.01', () => {
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(descriptionComponent.minLengthValue).toBe(0.01);
    });

    it('should be configure to hide the measure type selector', () => {
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(descriptionComponent.isMeasureTypeVisible).toBeFalse();
    });

    it('should disable the length input when assembly type is count', () => {
      const assemblyFacade = TestBed.inject(AssemblyTakeoffFacade);
      assemblyFacade.assemblyType$ = of(AssemblyType.Count);
      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(descriptionComponent.isLengthDisabled).toBeTrue();
    });

    it('should disable the count input when assembly type is length', () => {
      const assemblyFacade = TestBed.inject(AssemblyTakeoffFacade);
      assemblyFacade.assemblyType$ = of(AssemblyType.Length);

      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(descriptionComponent.isCountDisabled).toBeTrue();
    });

    it('should enable both count and length when when assembly type is lnc', () => {
      const assemblyFacade = TestBed.inject(AssemblyTakeoffFacade);
      assemblyFacade.assemblyType$ = of(AssemblyType.LengthAndCount);

      const fixture = setupFixture();
  
      const descriptionComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(descriptionComponent.isCountDisabled).toBeFalse();
      expect(descriptionComponent.isLengthDisabled).toBeFalse();
    });
  });
  
  it('should unsubcribe takeoff data subscription', () => {
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    const takeoffSubject = new Subject<any>();
    sharedTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();

    const fixture = setupFixture();
    fixture.destroy();

    expect(takeoffSubject.observers.length).toEqual(0);
  });

  describe('countChanged', () => {
    it('should emit count changed to assemblyTakeoffFacade and update count', () => {
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      spyOn(assemblyTakeoffFacade, 'quantityChanged');
  
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;

      component.length = 42.42;
      component.countChanged(4);
  
      expect(assemblyTakeoffFacade.quantityChanged).toHaveBeenCalledWith(4, 42.42);
    });
  });

  describe('lengthChanged', () => {
    it('should emit length changed to assemblyTakeoffFacade and update length', () => {
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      spyOn(assemblyTakeoffFacade, 'quantityChanged');
  
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;

      component.count = 42;
      component.lengthChanged(7);
  
      expect(assemblyTakeoffFacade.quantityChanged).toHaveBeenCalledWith(42, 7);
    });
  });
});
