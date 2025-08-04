import { TestBed } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { signal } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('AssemblyTakeoffDetailComponent', () => {
  const assemblyTypeSubject = new Subject<AssemblyType>();
  const assemblyCatalogSubject = new Subject<string>();

  beforeEach(async () => {
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, { activeTakeoff$: of({} as ActiveTakeoff) });
    const assemblyFacade = MockService(AssemblyFacade, {
      assemblyType$: assemblyTypeSubject,
      assemblyCatalog$: assemblyCatalogSubject,
      isAllAbsoluteAssembly$: of(false),
    });

    const estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(null);
      },
    });
    const assemblyTakeoffServiceSpy = {
      assemblyItemExists() {
        return EMPTY;
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [
        AssemblyTakeoffDetailComponent,
        MockComponent(ItemDescriptionComponent),
        MockComponent(TakeoffMeasureComponent),
      ],
      providers: [
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffServiceSpy },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    }).compileComponents();
    TestBed.overrideProvider(AssemblyFacade, { useFactory: () => assemblyFacade });
  });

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

  describe('Description', () => {
    it('should only load description once for each new takeoff', () => {      
      const takeoffSubject = new Subject<ActiveTakeoff>();
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();
      const fixture = setupFixture();
      const setValueSpy = jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'setValue');

      takeoffSubject.next({ id: '1', description: 'item-description A' } as ActiveTakeoff);
      takeoffSubject.next({ id: '1', description: 'item-description A', count: 100 } as ActiveTakeoff);
      takeoffSubject.next({ id: '2', description: 'item-description B' } as ActiveTakeoff);

      expect(setValueSpy).toHaveBeenCalledTimes(2);
      expect(setValueSpy.mock.calls[0]).toEqual(['item-description A', { emitEvent: false }]);
      expect(setValueSpy.mock.calls[1]).toEqual(['item-description B', { emitEvent: false }]);
    });

    it('should only load description which is not empty', () => {
      const takeoffSubject = new Subject<ActiveTakeoff>();
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();
      const fixture = setupFixture();
      const setValueSpy = jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'setValue');

      takeoffSubject.next(undefined);
      takeoffSubject.next({ id: '1', description: 'item-description A', count: 100 } as ActiveTakeoff);

      expect(setValueSpy).toHaveBeenCalledTimes(1);
      expect(setValueSpy.mock.calls[0]).toEqual(['item-description A', { emitEvent: false }]);
    });

    it('should configure the description to be multiline', () => {
      const fixture = setupFixture();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isMultiLine).toBe(true);
    });

    it('should configure the description as required', () => {
      const fixture = setupFixture();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isRequired).toBe(true);
    });

    it('should configure the description as editable', () => {
      const fixture = setupFixture();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isEditable).toBe(true);
    });

    describe('Assembly Unique Validation', () => {
      it('should PASS when the description is first loaded but not edited', () => {
        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockImplementation(()=>false);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual(null);
      });

      it('should PASS when the description is unique', () => {
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', "get").mockReturnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual(null);
      });

      it('should FAIL when the description is not unique', () => {
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescription: true,
        });
      });

      it('should return notUniqueDescription when the Assemblies catalog changes to EstimateAssembly but the description is same', () => {
        const catalogSubject = new BehaviorSubject(Catalog.Assemblies);
        const assemblyFacade = TestBed.inject(AssemblyFacade);

        assemblyFacade.assemblyCatalog$ = catalogSubject.asObservable();

        const fixture = setupFixture();

        fixture.componentInstance.initialDescription = 'orig descrip';
        fixture.componentInstance.takeoffForm.controls.description.setValue(
          fixture.componentInstance.initialDescription,
          { emitEvent: false }
        );

        // Act
        catalogSubject.next(Catalog.EstimateAssembly);

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescription: true,
        });
      });

      it('should return notUniqueDescription when the AssemblyLibrary catalog changes to EstimateAssembly but the description is same', () => {
        const catalogSubject = new BehaviorSubject(Catalog.AssemblyLibrary);
        const assemblyFacade = TestBed.inject(AssemblyFacade);

        assemblyFacade.assemblyCatalog$ = catalogSubject.asObservable();

        const fixture = setupFixture();

        fixture.componentInstance.initialDescription = 'orig descrip';
        fixture.componentInstance.takeoffForm.controls.description.setValue(
          fixture.componentInstance.initialDescription,
          { emitEvent: false }
        );

        // Act
        catalogSubject.next(Catalog.EstimateAssembly);

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescription: true,
        });
      });

      it('should validate when the assembly is customized regardless of the description having been edited', () => {
        const catalogSubject = new BehaviorSubject(Catalog.Assemblies);
        const assemblyFacade = TestBed.inject(AssemblyFacade);
        assemblyFacade.assemblyCatalog$ = catalogSubject.asObservable();

        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const itemExistsSpy = jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(false);

        // Act
        catalogSubject.next(Catalog.Custom);

        expect(itemExistsSpy).toHaveBeenCalled();
      });

      it('should validate when the assembly is an Estimate Assembly regardless of the description having been edited', () => {
        const catalogSubject = new BehaviorSubject(Catalog.Assemblies);
        const assemblyFacade = TestBed.inject(AssemblyFacade);
        assemblyFacade.assemblyCatalog$ = catalogSubject.asObservable();

        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const itemExistsSpy = jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(false);

        // Act
        catalogSubject.next(Catalog.EstimateAssembly);

        expect(itemExistsSpy).toHaveBeenCalled();
      });

      it('should not validate when the assembly is a Trimble assembly', () => {
        const catalogSubject = new BehaviorSubject(Catalog.Assemblies);
        const assemblyFacade = TestBed.inject(AssemblyFacade);
        assemblyFacade.assemblyCatalog$ = catalogSubject.asObservable();

        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const itemExistsSpy = jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(false);

        // Act
        catalogSubject.next(Catalog.Assemblies);

        expect(itemExistsSpy).not.toHaveBeenCalled();
      });

      it('should validate using the current estimateId, description, and originalItemId', () => {
        const estimatesApi = TestBed.inject(EstimatesApi);
        const coreTakeoffFacadeStub = TestBed.inject(CoreTakeoffFacade);
        const estimateId = '123estimateId';
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(estimateId));
        const itemId = 'originalItemId';
        coreTakeoffFacadeStub.activeTakeoff$ = of({
          itemId: itemId,
          catalog: Catalog.EstimateAssembly,
        } as ActiveTakeoff);

        const assemblyDescription = 'description edit';
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const assemblyExistsSpy = jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.setValue(assemblyDescription);

        expect(assemblyExistsSpy).toHaveBeenCalledWith(estimateId, assemblyDescription, 'originalItemId');
      });

      describe('Error Message', () => {
        it('should display an error message when the description is not unique ', () => {
          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
          jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

          const fixture = setupFixture();
          jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

          // Act
          fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
          fixture.detectChanges();

          const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescription']`))
            .nativeElement as HTMLDivElement;
          expect(errorElement.innerHTML).toEqual(' assembliesTakeoffFeature.takeoffPanel.assemblyDescriptionNotUnique ');
        });

        it('shoould NOT display an error message when the description is unique ', () => {
          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

          const fixture = setupFixture();
          jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty','get').mockReturnValue(true);

          // Act
          fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
          fixture.detectChanges();

          const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescription']`));
          expect(errorElement).toBeNull();
        });
      });
    });
  });

  describe('isAllAbsoluteAssembly$', () => {
    [
      { isAllAbsoluteAssembly: true },
      { isAllAbsoluteAssembly: false },
    ].forEach((testCase) => {
      it('should set the value from the isAllAbsoluteAssembly$ observable', () => {
        const isAllAbsoluteAssemblySubject = new BehaviorSubject(testCase.isAllAbsoluteAssembly);    
        const assemblyFacade = TestBed.inject(AssemblyFacade);
        assemblyFacade.isAllAbsoluteAssembly$ = isAllAbsoluteAssemblySubject.asObservable();

        const fixture = setupFixture();
        const setValueSpy = jest.spyOn(fixture.componentInstance.takeoffForm.controls.allAbsolute, 'setValue');

        isAllAbsoluteAssemblySubject.next(testCase.isAllAbsoluteAssembly);

        expect(setValueSpy).toHaveBeenCalledTimes(1);
        expect(setValueSpy.mock.calls[0]).toEqual([testCase.isAllAbsoluteAssembly, { emitEvent: true }]);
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

    it('should be configure to hide the measure type selector', () => {
      const fixture = setupFixture();

      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isMeasureTypeVisible).toBe(false);
    });

    it('should disable the length input when assembly type is count', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.Count);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isLengthDisabled).toBe(true);
      expect(takeoffMeasureComponent.isCountDisabled).toBe(false);
    });

    it('should disable the count input when assembly type is length', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.Length);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isCountDisabled).toBe(true);
      expect(takeoffMeasureComponent.isLengthDisabled).toBe(false);
    });

    it('should enable both length and count inputs when assembly type is length and count', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.LengthAndCount);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isCountDisabled).toBe(false);
      expect(takeoffMeasureComponent.isLengthDisabled).toBe(false);
    });

    it('should call measureTypeChanged with a measure type of length on the coreTakeoffFacade if the assembly type changes and the type is length', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      jest.spyOn(coreTakeoffFacade, 'measureTypeChanged').mockImplementation();
      setupFixture();

      assemblyTypeSubject.next(AssemblyType.Length);

      expect(coreTakeoffFacade.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length);
      expect(coreTakeoffFacade.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should call measureTypeChanged with a measure type of length on the coreTakeoffFacade if the assembly type changes and the type is Length and count', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      jest.spyOn(coreTakeoffFacade, 'measureTypeChanged').mockImplementation();
      setupFixture();

      assemblyTypeSubject.next(AssemblyType.LengthAndCount);

      expect(coreTakeoffFacade.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length, true);
      expect(coreTakeoffFacade.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should allow count values to be specified when the assembly type changes to Length and Count', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      jest.spyOn(coreTakeoffFacade, 'measureTypeChanged').mockImplementation();
      setupFixture();

      assemblyTypeSubject.next(AssemblyType.LengthAndCount);

      expect(coreTakeoffFacade.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length, true);
    });

    it('should call measureTypeChanged with a measure type of count on the coreTakeoffFacade if the assembly type changes and the type is count', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      jest.spyOn(coreTakeoffFacade, 'measureTypeChanged').mockImplementation();
      setupFixture();

      assemblyTypeSubject.next(AssemblyType.Count);

      expect(coreTakeoffFacade.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Count);
      expect(coreTakeoffFacade.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should not call measureTypeChanged if the assembly type changes and the type is undefined', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      jest.spyOn(coreTakeoffFacade, 'measureTypeChanged').mockImplementation();
      setupFixture();

      assemblyTypeSubject.next(undefined);

      expect(coreTakeoffFacade.measureTypeChanged).not.toHaveBeenCalled();
    });

    it('should set isFocused on true for takeoff measure component', () => {
      const fixture = setupFixture();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isFocused).toBe(true);
    });
  });

  describe('activeTakeoff$ countChanged', () => {
    it('should emit count changed to AssemblyFacade', () => {
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'countChanged').mockImplementation();

      const takeoffSubject = new Subject<ActiveTakeoff>();
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();

      setupFixture();

      takeoffSubject.next({ count: null } as ActiveTakeoff);
      takeoffSubject.next({ count: 100 } as ActiveTakeoff);

      expect(assemblyFacade.countChanged).toHaveBeenCalledWith(100);
    });
  });

  describe('activeTakeoff$ lengthChanged', () => {
    it('should emit length changed to AssemblyFacade', () => {
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'lengthChanged').mockImplementation();

      const takeoffSubject = new Subject<ActiveTakeoff>();
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();

      setupFixture();

      takeoffSubject.next({ length: undefined } as ActiveTakeoff);
      takeoffSubject.next({ length: 200 } as ActiveTakeoff);

      expect(assemblyFacade.lengthChanged).toHaveBeenCalledWith(200);
    });
  });

  describe('Component destroyed', () => {
    it('should unsubcribe takeoff data subscription', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const takeoffSubject = new Subject<any>();
      coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();

      const fixture = setupFixture();
      fixture.destroy();

      expect(takeoffSubject.observers.length).toEqual(0);
    });

    it('should remove description and allAbsolute controls from the takeoff form', () => {
      const fixture = setupFixture();
      jest.spyOn(fixture.componentInstance.takeoffForm, 'removeControl').mockImplementation();
      fixture.destroy();

      expect(fixture.componentInstance.takeoffForm.removeControl).toHaveBeenCalledWith('description');
      expect(fixture.componentInstance.takeoffForm.removeControl).toHaveBeenCalledWith('allAbsolute');
    });
  });
});
