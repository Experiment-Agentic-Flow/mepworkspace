import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade, TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';

describe('AssemblyTakeoffDetailComponent', () => {
  const assemblyTypeSubject = new Subject<AssemblyType>();
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { activeTakeoff$: of({} as any) });
    const takeoffMeasureFacade = {
      measureTypeSelected(){}
    }
    
   
    const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade, { assemblyType$: assemblyTypeSubject });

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
        { provide: TakeoffMeasureFacade, useFactory: () => takeoffMeasureFacade },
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

  describe('ngOnInit', () =>{
    it('should skip first emit after initialise', () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade,"measureTypeSelected");     

      const fixture = setupFixture();
      fixture.detectChanges();
      assemblyTypeSubject.next(AssemblyType.Length)
      

      expect(takeoffMeasureFacade.measureTypeSelected).not.toHaveBeenCalled()
    });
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
  
      const takeoffMeasureComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(takeoffMeasureComponent.takeoffForm).toEqual(fixture.componentInstance.takeoffForm);
    });

    it('should be configure to have a minimum cout value of 1', () => {
      const fixture = setupFixture();
  
      const takeoffMeasureComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(takeoffMeasureComponent.minCountValue).toBe(1);
    });

    it('should be configure to have a minimum length value of 0.01', () => {
      const fixture = setupFixture();
  
      const takeoffMeasureComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(takeoffMeasureComponent.minLengthValue).toBe(0.01);
    });

    it('should be configure to hide the measure type selector', () => {
      const fixture = setupFixture();
  
      const takeoffMeasureComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(takeoffMeasureComponent.isMeasureTypeVisible).toBeFalse();
    });

    it('should disable the length input when assembly type is count', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.Count);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(takeoffMeasureComponent.isLengthDisabled).toBeTrue();
      expect(takeoffMeasureComponent.isCountDisabled).toBeFalse();
    });

    it('should disable the count input when assembly type is length', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.Length);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(takeoffMeasureComponent.isCountDisabled).toBeTrue();
      expect(takeoffMeasureComponent.isLengthDisabled).toBeFalse();
    });

    it('should enable both length and count inputs when assembly type is length and count', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.LengthAndCount);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);
  
      expect(takeoffMeasureComponent.isCountDisabled).toBeFalse();
      expect(takeoffMeasureComponent.isLengthDisabled).toBeFalse();
    });


    it('should call measureTypeSelected with a measure type of length on the takeoffMeasureFacade if the assembly type changes and the type is length', () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade,"measureTypeSelected");     

      setupFixture();

      //will skip first time it emits
      assemblyTypeSubject.next(AssemblyType.Count)
      assemblyTypeSubject.next(AssemblyType.Length)

      expect(takeoffMeasureFacade.measureTypeSelected).toHaveBeenCalledWith(ItemMeasureType.Length);
      expect(takeoffMeasureFacade.measureTypeSelected).toHaveBeenCalledTimes(1);
    });

    it('should call measureTypeSelected with a measure type of length on the takeoffMeasureFacade if the assembly type changes and the type is Length and count', () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade,"measureTypeSelected");     

      setupFixture();

      //will skip first time it emits
      assemblyTypeSubject.next(AssemblyType.Count)
      assemblyTypeSubject.next(AssemblyType.LengthAndCount)

      expect(takeoffMeasureFacade.measureTypeSelected).toHaveBeenCalledWith(ItemMeasureType.Length);
      expect(takeoffMeasureFacade.measureTypeSelected).toHaveBeenCalledTimes(1);
    });

    it('should call measureTypeSelected with a measure type of count on the takeoffMeasureFacade if the assembly type changes and the type is count', () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade,"measureTypeSelected");     

      setupFixture();
      //will skip first time it emits
      assemblyTypeSubject.next(AssemblyType.Length)
      assemblyTypeSubject.next(AssemblyType.Count)

      expect(takeoffMeasureFacade.measureTypeSelected).toHaveBeenCalledWith(ItemMeasureType.Count);
      expect(takeoffMeasureFacade.measureTypeSelected).toHaveBeenCalledTimes(1);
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
      spyOn(assemblyTakeoffFacade, 'countChanged');
  
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;

      component.countChanged(4);
  
      expect(assemblyTakeoffFacade.countChanged).toHaveBeenCalledWith(4);
    });
  });

  describe('lengthChanged', () => {
    it('should emit length changed to assemblyTakeoffFacade and update length', () => {
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      spyOn(assemblyTakeoffFacade, 'lengthChanged');
  
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;  

      component.lengthChanged(7.77);
  
      expect(assemblyTakeoffFacade.lengthChanged).toHaveBeenCalledWith(7.77);
    });
  });
});
