import { TestBed, fakeAsync, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType, ItemMeasureType, Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { AssemblyTakeoffService } from 'libs/hcui/takeoff/assemblies/data-access/src/lib/services/assembly-takeoff.service';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { ActiveTakeoff, ContentCatalog } from '@hcworkspace/hcui/takeoff/shared/model';

describe('AssemblyTakeoffDetailComponent', () => {
  const assemblyTypeSubject = new Subject<AssemblyType>();
  const assemblyCatalogSubject = new Subject<string>();
  
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { takeoffStarted$: of({} as ActiveTakeoff) });
    const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade, {
      assemblyType$: assemblyTypeSubject,
      assemblyCatalog$: assemblyCatalogSubject,
    });
    const stateServiceSpy = {
      selectedEstimateId$: EMPTY,
    };
    const assemblyTakeoffServiceSpy = {
      assemblyItemExists() {
        return EMPTY;
      },
    };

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
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffServiceSpy },
        { provide: TakeoffAssembliesFeatureStateServiceInterface, useValue: stateServiceSpy },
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
    const fixture = setupFixture();
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(fixture.componentInstance.takeoffForm);
  });

  describe('ngOnInit', () => {
    it('should skip first emit of assemblyType after initialise', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'measureTypeChanged');

      const fixture = setupFixture();
      fixture.detectChanges();
      assemblyTypeSubject.next(AssemblyType.Length);

      expect(sharedTakeoffFacade.measureTypeChanged).not.toHaveBeenCalled();
    });
  });

  describe('Description', () => {
    it('should only populate description when takeoff is started', () => {
      const startedSubject = new Subject<ActiveTakeoff>();
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.takeoffStarted$ = startedSubject.asObservable();
      const fixture = setupFixture();
      const setValueSpy = spyOn(fixture.componentInstance.takeoffForm.controls.description, 'setValue');

      startedSubject.next({ description: 'item-description A'} as ActiveTakeoff);
      startedSubject.next({ description: 'item-description B'} as ActiveTakeoff);

      expect(setValueSpy).toHaveBeenCalledTimes(2);
      expect(setValueSpy.calls.argsFor(0)).toEqual(['item-description A', { emitEvent: false}]);
      expect(setValueSpy.calls.argsFor(1)).toEqual(['item-description B', { emitEvent: false}]);
    });

    it('should configure the description to be multiline', () => {
      const fixture = setupFixture();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isMultiLine).toBeTrue();
    });

    it('should configure the description as required', () => {
      const fixture = setupFixture();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isRequired).toBeTrue();
    });

    it('should configure the description as editable', () => {
      const fixture = setupFixture();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isEditable).toBeTrue();
    });

    describe('Assembly Unique Validation', () => {
      it('should PASS when the description is first loaded but not edited', () => {
        const fixture = setupFixture();
        spyOnProperty(fixture.componentInstance.takeoffForm.controls.description, 'dirty').and.returnValue(false);
        
        // Act
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
        
        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual(null);
      });

      it('should PASS when the description is unique', () => {
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        spyOn(validationServiceStub, 'assemblyItemExists').and.returnValue(of(false));

        const fixture = setupFixture();
        spyOnProperty(fixture.componentInstance.takeoffForm.controls.description, 'dirty').and.returnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual(null);
      });

      it('should FAIL when the description is not unique', () => {
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        spyOn(validationServiceStub, 'assemblyItemExists').and.returnValue(of(true));

        const fixture = setupFixture();
        spyOnProperty(fixture.componentInstance.takeoffForm.controls.description, 'dirty').and.returnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescription: true,
        });
      });

      it('should validate when the assembly is customized regardless of the description having been edited', () => {
        const catalogSubject = new BehaviorSubject(Catalog.Assemblies);
        const assemblyFacade = TestBed.inject(AssemblyTakeoffFacade);
        assemblyFacade.assemblyCatalog$ = catalogSubject.asObservable();

        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const itemExistsSpy = spyOn(validationServiceStub, 'assemblyItemExists').and.returnValue(of(true));

        const fixture = setupFixture();
        spyOnProperty(fixture.componentInstance.takeoffForm.controls.description, 'dirty').and.returnValue(false);

        // Act
        catalogSubject.next(Catalog.Custom);

        expect(itemExistsSpy).toHaveBeenCalled();
      });
      
      it('should validate using the current estimateId and description', () => {
        const stateServiceStub = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
        const estimateId = '123estimateId';
        stateServiceStub.selectedEstimateId$ = of(estimateId);

        const assemblyDescription = 'description edit';
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const assemblyExistsSpy = spyOn(validationServiceStub, 'assemblyItemExists').and.returnValue(of(false));

        const fixture = setupFixture();
        spyOnProperty(fixture.componentInstance.takeoffForm.controls.description, 'dirty').and.returnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.setValue(assemblyDescription);

        expect(assemblyExistsSpy).toHaveBeenCalledWith(estimateId, assemblyDescription);
      });

      describe('Error Message', () => {
        it('should display an error message when the description is not unique ', () => {
          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
          spyOn(validationServiceStub, 'assemblyItemExists').and.returnValue(of(true));
  
          const fixture = setupFixture();
          spyOnProperty(fixture.componentInstance.takeoffForm.controls.description, 'dirty').and.returnValue(true);
          
          // Act
          fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
          fixture.detectChanges();
  
          const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescription']`))
            .nativeElement as HTMLDivElement;
          expect(errorElement.innerText).toEqual('en.assembliesTakeoffFeature.takeoffPanel.assemblyDescriptionNotUnique');
        });
  
        it('shoould NOT display an error message when the description is unique ', () => {
          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
          spyOn(validationServiceStub, 'assemblyItemExists').and.returnValue(of(false));
  
          const fixture = setupFixture();
          spyOnProperty(fixture.componentInstance.takeoffForm.controls.description, 'dirty').and.returnValue(true);
  
           // Act
           fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
           fixture.detectChanges();
  
          const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescription']`));
          expect(errorElement).toBeNull();
        });
      });
    });
  });

  describe('takeoff measure', () => {
    it('should be configured with the components takeoff form', () => {
      const fixture = setupFixture();

      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.takeoffForm).toEqual(fixture.componentInstance.takeoffForm);
    });

    it('should be configure to have a minimum cout value of 1', () => {
      const fixture = setupFixture();

      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.minCountValue).toBe(1);
    });

    it('should be configure to have a minimum length value of 0.01', () => {
      const fixture = setupFixture();

      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.minLengthValue).toBe(0.01);
    });

    it('should be configure to hide the measure type selector', () => {
      const fixture = setupFixture();

      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isMeasureTypeVisible).toBeFalse();
    });

    it('should disable the length input when assembly type is count', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.Count);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isLengthDisabled).toBeTrue();
      expect(takeoffMeasureComponent.isCountDisabled).toBeFalse();
    });

    it('should disable the count input when assembly type is length', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.Length);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isCountDisabled).toBeTrue();
      expect(takeoffMeasureComponent.isLengthDisabled).toBeFalse();
    });

    it('should enable both length and count inputs when assembly type is length and count', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.LengthAndCount);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isCountDisabled).toBeFalse();
      expect(takeoffMeasureComponent.isLengthDisabled).toBeFalse();
    });

    it('should call measureTypeChanged with a measure type of length on the sharedTakeoffFacade if the assembly type changes and the type is length', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'measureTypeChanged');

      setupFixture();

      //will skip first time it emits
      assemblyTypeSubject.next(AssemblyType.Count);
      assemblyTypeSubject.next(AssemblyType.Length);

      expect(sharedTakeoffFacade.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length);
      expect(sharedTakeoffFacade.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should call measureTypeChanged with a measure type of length on the sharedTakeoffFacade if the assembly type changes and the type is Length and count', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'measureTypeChanged');

      setupFixture();

      //will skip first time it emits
      assemblyTypeSubject.next(AssemblyType.Count);
      assemblyTypeSubject.next(AssemblyType.LengthAndCount);

      expect(sharedTakeoffFacade.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length);
      expect(sharedTakeoffFacade.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should call measureTypeChanged with a measure type of count on the sharedTakeoffFacade if the assembly type changes and the type is count', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'measureTypeChanged');

      setupFixture();
      //will skip first time it emits
      assemblyTypeSubject.next(AssemblyType.Length);
      assemblyTypeSubject.next(AssemblyType.Count);

      expect(sharedTakeoffFacade.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Count);
      expect(sharedTakeoffFacade.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should not call measureTypeChanged if the assembly type changes and the type is undefined', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade,"measureTypeChanged");     

      setupFixture();
      //will skip first time it emits
      assemblyTypeSubject.next(AssemblyType.Length)
      assemblyTypeSubject.next(undefined)

      expect(sharedTakeoffFacade.measureTypeChanged).not.toHaveBeenCalled()
    });
  });

  describe('countChanged', () => {
    it('should emit count changed to assemblyTakeoffFacade and update count', () => {
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      spyOn(assemblyTakeoffFacade, 'countChanged');

      const fixture = setupFixture();
      const component = fixture.componentInstance;

      component.countChanged(4);

      expect(assemblyTakeoffFacade.countChanged).toHaveBeenCalledWith(4);
    });
  });

  describe('lengthChanged', () => {
    it('should emit length changed to assemblyTakeoffFacade and update length', () => {
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      spyOn(assemblyTakeoffFacade, 'lengthChanged');

      const fixture = setupFixture();
      const component = fixture.componentInstance;

      component.lengthChanged(7.77);

      expect(assemblyTakeoffFacade.lengthChanged).toHaveBeenCalledWith(7.77);
    });
  });

  describe('Component destroyed', () => {
    it('should unsubcribe takeoff data subscription', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const takeoffSubject = new Subject<any>();
      sharedTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();
  
      const fixture = setupFixture();
      fixture.destroy();
  
      expect(takeoffSubject.observers.length).toEqual(0);
    });

    it('should remove description control from the takeoff form', () => {
      const fixture = setupFixture();
      spyOn(fixture.componentInstance.takeoffForm, 'removeControl')
      fixture.destroy();
  
      expect(fixture.componentInstance.takeoffForm.removeControl).toHaveBeenCalledWith('description');
    });
  });
});
