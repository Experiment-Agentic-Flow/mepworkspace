import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { HcuiTakeoffCoreFeatureModule, TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import {
  ItemDescriptionComponent,
  SharedEstimatingUserInterfaceContentModule,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

describe('AssemblyTakeoffDetailComponent', () => {
  const assemblyTypeSubject = new Subject<AssemblyType>();
  let assemblyParallelRunsSignal;

  beforeEach(async () => {
    assemblyParallelRunsSignal = signal<number>(null);

    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      activeTakeoff$: of({ description: 'assembly', catalog: Catalog.Assemblies } as ActiveTakeoff),
    });
    const assemblyFacade = MockService(AssemblyFacade, {
      assemblyType$: assemblyTypeSubject,
      get assemblyCatalog() {
        return signal(Catalog.Assemblies);
      },
      isAllAbsoluteAssembly$: of(false),
      isAssemblyDefinitionChanged$: of(false),
      assemblyCount$: of(null),
      assemblyLength$: of(null),
      assemblyParallelRuns: assemblyParallelRunsSignal,
      parallelRunsChanged: jest.fn(),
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

    TestBed.configureTestingModule({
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
        AssemblyTakeoffDetailComponent,
      ],
      providers: [
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffServiceSpy },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).overrideComponent(AssemblyTakeoffDetailComponent, {
      remove: {
        imports: [HcuiTakeoffCoreFeatureModule, SharedEstimatingUserInterfaceContentModule],
      },
      add: {
        imports: [MockModule(HcuiTakeoffCoreFeatureModule), MockModule(SharedEstimatingUserInterfaceContentModule)],
      },
    });
    TestBed.overrideProvider(AssemblyFacade, { useFactory: () => assemblyFacade });
    await TestBed.compileComponents();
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

  describe('showDescription', () => {
    it('should default showDescription to true and add the description control', () => {
      const fixture = setupFixture();

      expect(fixture.componentInstance.showDescription).toBe(true);
      expect(fixture.componentInstance.takeoffForm.contains('description')).toBe(true);
    });

    it('should not add the description control when showDescription is false', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.showDescription = false;
      fixture.detectChanges();

      expect(component.takeoffForm.contains('description')).toBe(false);
      expect(component.takeoffForm.contains('allAbsolute')).toBe(true);
    });

    it('should not update description when showDescription is false', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      jest.spyOn(coreTakeoffFacade, 'descriptionUpdated').mockImplementation();

      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.showDescription = false;
      fixture.detectChanges();

      expect(coreTakeoffFacade.descriptionUpdated).not.toHaveBeenCalled();
    });

    it('should not remove the description control on destroy when showDescription is false', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.showDescription = false;
      fixture.detectChanges();

      jest.spyOn(component.takeoffForm, 'removeControl').mockImplementation();
      fixture.destroy();

      expect(component.takeoffForm.removeControl).not.toHaveBeenCalledWith('description');
      expect(component.takeoffForm.removeControl).toHaveBeenCalledWith('allAbsolute');
    });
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
      it('should PASS when the description is first loaded and not edited', () => {
        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockImplementation(()=>false);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual(null);
      });

      it('should PASS when the description is changed and unique', () => {
         const assemblyFacade = TestBed.inject(AssemblyFacade);
        jest.spyOn(assemblyFacade, 'assemblyCatalog').mockReturnValue(Catalog.EstimateAssembly);

        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', "get").mockReturnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.setValue('unique description');
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual(null);
      });

      it('should FAIL when the description is not unique', fakeAsync(() => {
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

        const fixture = setupFixture();
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

        // Act
        fixture.componentInstance.takeoffForm.controls.description.setValue('non-unique description');
        fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
        tick();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescription: true,
        });
      }));

      it('should FAIL when a catalog assembly is customized and the name has not changed', fakeAsync(() => {
        const definitionChangedSubject = new BehaviorSubject(false);
        const assemblyFacade = TestBed.inject(AssemblyFacade);
        assemblyFacade.isAssemblyDefinitionChanged$ = definitionChangedSubject.asObservable();
        jest.spyOn(assemblyFacade, 'assemblyCatalog').mockReturnValue(Catalog.Assemblies); // Initially a catalog assembly
        const fixture = setupFixture();

        // Act
        definitionChangedSubject.next(true); // Assemby change made that affects the definition i.e. it becomes an estimate assembly
        tick();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescription: true,
        });
      }));

      it('should FAIL when  estimate assembly is customized and the name is reported as not unqiue', fakeAsync(() => {
        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

        const definitionChangedSubject = new BehaviorSubject(false);
        const assemblyFacade = TestBed.inject(AssemblyFacade);
        assemblyFacade.isAssemblyDefinitionChanged$ = definitionChangedSubject.asObservable();
        jest.spyOn(assemblyFacade, 'assemblyCatalog').mockReturnValue(Catalog.EstimateAssembly); // Initially an estimate assembly
        const fixture = setupFixture();

        // Act
        definitionChangedSubject.next(true); // Assemby change made that affects the definition i.e. it becomes an estimate assembly
        tick();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescription: true,
        });
      }));

      it('should validate using the current estimateId, description, and originalItemId', () => {
        const estimatesApi = TestBed.inject(EstimatesApi);
        const coreTakeoffFacadeStub = TestBed.inject(CoreTakeoffFacade);
        const estimateId = '123estimateId';
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(estimateId));
        const itemId = 'originalItemId';
        coreTakeoffFacadeStub.activeTakeoff$ = of({
          description: 'original description',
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
        it('should display an error message when the description is not unique ', fakeAsync(() => {
          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
          jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(true));

          const fixture = setupFixture();
          jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

          // Act
          fixture.componentInstance.takeoffForm.controls.description.setValue('non-unique description');
          fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
          tick();
          fixture.detectChanges();

          const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescription']`))
            .nativeElement as HTMLDivElement;
          expect(errorElement.innerHTML).toEqual(' assembliesTakeoffFeature.takeoffPanel.assemblyDescriptionNotUnique ');
        }));

        it('shoould NOT display an error message when the description is unique ', () => {
          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

          const fixture = setupFixture();
          jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty','get').mockReturnValue(true);

          // Act
          fixture.componentInstance.takeoffForm.controls.description.setValue('unique description');
          fixture.componentInstance.takeoffForm.controls.description.updateValueAndValidity();
          fixture.detectChanges();

          const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescription']`));
          expect(errorElement).toBeNull();
        });
      });

      describe('Catalog Change', () => {
        it('should update initialCatalog when catalog changes via activeTakeoff$', () => {
          const takeoffSubject = new Subject<ActiveTakeoff>();
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();

          const fixture = setupFixture();

          takeoffSubject.next({ catalog: Catalog.Assemblies, description: 'test' } as ActiveTakeoff);

          takeoffSubject.next({ catalog: Catalog.EstimateAssembly, description: 'test' } as ActiveTakeoff);

          expect(fixture.componentInstance['initialCatalog']).toBe(Catalog.EstimateAssembly);
        });

        it('should not trigger validator when catalog changes', () => {
          const takeoffSubject = new Subject<ActiveTakeoff>();
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();

          const fixture = setupFixture();
          const updateValueAndValiditySpy = jest.spyOn(
            fixture.componentInstance.takeoffForm.controls.description,
            'updateValueAndValidity'
          );

          takeoffSubject.next({ catalog: Catalog.Assemblies, description: 'test' } as ActiveTakeoff);

          updateValueAndValiditySpy.mockClear();

          takeoffSubject.next({ catalog: Catalog.EstimateAssembly, description: 'test' } as ActiveTakeoff);

          expect(updateValueAndValiditySpy).not.toHaveBeenCalled();
        });

        it('should not re-validate description when catalog changes from Assemblies to EstimateAssembly', () => {
          const takeoffSubject = new Subject<ActiveTakeoff>();
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();

          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
          jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

          const fixture = setupFixture();
          jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

          takeoffSubject.next({ catalog: Catalog.Assemblies, description: 'catalog description' } as ActiveTakeoff);
          fixture.componentInstance.takeoffForm.controls.description.setValue('catalog description');

          takeoffSubject.next({ catalog: Catalog.EstimateAssembly, description: 'catalog description' } as ActiveTakeoff);

          expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
            notUniqueDescription: true,
          });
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

  describe('parallelRuns', () => {
    it('should add the parallelRuns control for specialized assemblies', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.assemblyCategory = AssemblyCategory.Specialized;
      fixture.detectChanges();

      expect(fixture.componentInstance.takeoffForm.contains('parallelRuns')).toBe(true);
    });

    it('should sync parallelRuns from signal to form control', fakeAsync(() => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.assemblyCategory = AssemblyCategory.Specialized;
      fixture.detectChanges();

      assemblyParallelRunsSignal.set(5);
      fixture.detectChanges();
      tick();

      expect(fixture.componentInstance.takeoffForm.controls.parallelRuns.value).toBe(5);
    }));

    it('should emit parallelRunsChanged when parallelRuns control changes to a valid value', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.assemblyCategory = AssemblyCategory.Specialized;
      fixture.detectChanges();
      const assemblyFacade = TestBed.inject(AssemblyFacade);

      fixture.componentInstance.takeoffForm.controls.parallelRuns.setValue(3);

      expect(assemblyFacade.parallelRunsChanged).toHaveBeenCalledWith(3);
    });

    it('should remove parallelRuns control on destroy when present', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.assemblyCategory = AssemblyCategory.Specialized;
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.takeoffForm, 'removeControl').mockImplementation();

      fixture.destroy();

      expect(fixture.componentInstance.takeoffForm.removeControl).toHaveBeenCalledWith('parallelRuns');
    });

    it('should not add the parallelRuns control for non-specialized assemblies', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();

      expect(component.takeoffForm.contains('parallelRuns')).toBe(false);
    });

    it('should not dispatch parallelRunsChanged for non-specialized assemblies', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();
      const assemblyFacade = TestBed.inject(AssemblyFacade);

      expect(component.takeoffForm.contains('parallelRuns')).toBe(false);
      expect(assemblyFacade.parallelRunsChanged).not.toHaveBeenCalled();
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
