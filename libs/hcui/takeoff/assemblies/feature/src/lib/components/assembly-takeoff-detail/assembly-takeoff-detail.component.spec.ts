import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { HcuiTakeoffCoreFeatureModule, TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import {
  ItemDescriptionComponent,
  SharedEstimatingUserInterfaceContentModule,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('AssemblyTakeoffDetailComponent', () => {
  const assemblyTypeSubject = new Subject<AssemblyType>();
  let coreTakeoffApi: CoreTakeoffApi;
  let takeoffEditingDisabled = signal(false);

  beforeEach(async () => {
    takeoffEditingDisabled = signal(false);
    coreTakeoffApi = MockService(CoreTakeoffApi, {
      activeTakeoff$: of({ description: 'assembly', catalog: Catalog.Assemblies } as ActiveTakeoff),
      descriptionUpdated: jest.fn(),
      generateNewItemId: jest.fn(),
      measureTypeChanged: jest.fn(),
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
    });
    const sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      takeoffInProgress$: of(undefined),
      takeoffEditingDisabled,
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
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffServiceSpy },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        provideZoneChangeDetection(),
      ],
    }).overrideComponent(AssemblyTakeoffDetailComponent, {
      remove: {
        imports: [HcuiTakeoffCoreFeatureModule, SharedEstimatingUserInterfaceContentModule, ItemDescriptionComponent],
      },
      add: {
        imports: [
          MockModule(HcuiTakeoffCoreFeatureModule),
          MockModule(SharedEstimatingUserInterfaceContentModule),
          MockComponent(ItemDescriptionComponent),
        ],
      },
    });
    TestBed.overrideProvider(AssemblyFacade, { useFactory: () => assemblyFacade });
    TestBed.overrideProvider(CoreTakeoffApi, { useFactory: () => coreTakeoffApi });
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
      jest.spyOn(coreTakeoffApi, 'descriptionUpdated').mockImplementation();

      fixture.detectChanges();

      expect(component.takeoffForm.contains('description')).toBe(false);
      expect(component.takeoffForm.contains('allAbsolute')).toBe(true);
    });

    it('should not update description when showDescription is false', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
      const component = fixture.componentInstance;

      const descriptionUpdatedSpy = jest.spyOn(coreTakeoffApi, 'descriptionUpdated').mockImplementation();
      component.takeoffForm = new FormGroup([]);
      component.showDescription = false;
      fixture.detectChanges();

      expect(descriptionUpdatedSpy).not.toHaveBeenCalled();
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
      coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();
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
      coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();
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
        jest
          .spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get')
          .mockImplementation(() => false);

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
        jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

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
        const estimateId = '123estimateId';
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(estimateId));
        const itemId = 'originalItemId';
        coreTakeoffApi.activeTakeoff$ = of({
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

      it('should validate using latest generated itemId when not in edit mode', fakeAsync(() => {
        // Arrange
        const estimatesApi = TestBed.inject(EstimatesApi);
        const estimateId = '123estimateId';
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(estimateId));

        const assemblyFacade = TestBed.inject(AssemblyFacade);
        jest.spyOn(assemblyFacade, 'assemblyCatalog').mockReturnValue(Catalog.EstimateAssembly);

        const takeoffSubject = new BehaviorSubject<ActiveTakeoff>({
          description: 'original description',
          itemId: 'originalItemId',
          catalog: Catalog.EstimateAssembly,
        } as ActiveTakeoff);
        coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();

        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const assemblyExistsSpy = jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

        const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup([]);
        component.isEditMode = false;
        fixture.detectChanges();

        jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

        // Act
        component.takeoffForm.controls.description.setValue('new description');
        takeoffSubject.next({
          description: 'new description',
          itemId: 'generatedItemId',
          catalog: Catalog.EstimateAssembly,
        } as ActiveTakeoff);
        tick();

        // Assert
        expect(assemblyExistsSpy).toHaveBeenCalledWith(estimateId, 'new description', 'generatedItemId');
      }));

      it('should keep validating with originalItemId in edit mode when a new itemId is emitted', fakeAsync(() => {
        // Arrange
        const estimatesApi = TestBed.inject(EstimatesApi);
        const estimateId = '123estimateId';
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(estimateId));

        const assemblyFacade = TestBed.inject(AssemblyFacade);
        jest.spyOn(assemblyFacade, 'assemblyCatalog').mockReturnValue(Catalog.EstimateAssembly);

        const takeoffSubject = new BehaviorSubject<ActiveTakeoff>({
          description: 'original description',
          itemId: 'originalItemId',
          catalog: Catalog.EstimateAssembly,
        } as ActiveTakeoff);
        coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();

        const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
        const assemblyExistsSpy = jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

        const fixture = TestBed.createComponent(AssemblyTakeoffDetailComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup([]);
        component.isEditMode = true;
        fixture.detectChanges();

        jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

        // Act
        component.takeoffForm.controls.description.setValue('new description');
        takeoffSubject.next({
          description: 'new description',
          itemId: 'generatedItemId',
          catalog: Catalog.EstimateAssembly,
        } as ActiveTakeoff);
        tick();

        // Assert
        expect(assemblyExistsSpy).toHaveBeenCalledWith(estimateId, 'new description', 'originalItemId');
      }));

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
          expect(errorElement.innerHTML).toEqual(
            ' assembliesTakeoffFeature.takeoffPanel.assemblyDescriptionNotUnique '
          );
        }));

        it('shoould NOT display an error message when the description is unique ', () => {
          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
          jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

          const fixture = setupFixture();
          jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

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
          coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();

          const fixture = setupFixture();

          takeoffSubject.next({ catalog: Catalog.Assemblies, description: 'test' } as ActiveTakeoff);

          takeoffSubject.next({ catalog: Catalog.EstimateAssembly, description: 'test' } as ActiveTakeoff);

          expect(fixture.componentInstance['initialCatalog']).toBe(Catalog.EstimateAssembly);
        });

        it('should not trigger validator when catalog changes', () => {
          const takeoffSubject = new Subject<ActiveTakeoff>();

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
          coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();

          const validationServiceStub = TestBed.inject(AssemblyTakeoffService);
          jest.spyOn(validationServiceStub, 'assemblyItemExists').mockReturnValue(of(false));

          const fixture = setupFixture();
          jest.spyOn(fixture.componentInstance.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

          takeoffSubject.next({ catalog: Catalog.Assemblies, description: 'catalog description' } as ActiveTakeoff);
          fixture.componentInstance.takeoffForm.controls.description.setValue('catalog description');

          takeoffSubject.next({
            catalog: Catalog.EstimateAssembly,
            description: 'catalog description',
          } as ActiveTakeoff);

          expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
            notUniqueDescription: true,
          });
        });
      });
    });
  });

  describe('isAllAbsoluteAssembly$', () => {
    [{ isAllAbsoluteAssembly: true }, { isAllAbsoluteAssembly: false }].forEach((testCase) => {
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

    it('should disable both length and count inputs when takeoff editing is disabled', () => {
      takeoffEditingDisabled.set(true);
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.LengthAndCount);
      fixture.detectChanges();
      const takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isCountDisabled).toBe(true);
      expect(takeoffMeasureComponent.isLengthDisabled).toBe(true);
    });

    it('should react to takeoff editing signal changes after component initialization', () => {
      const fixture = setupFixture();
      assemblyTypeSubject.next(AssemblyType.LengthAndCount);
      fixture.detectChanges();

      let takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isCountDisabled).toBe(false);
      expect(takeoffMeasureComponent.isLengthDisabled).toBe(false);

      takeoffEditingDisabled.set(true);
      fixture.detectChanges();

      takeoffMeasureComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(takeoffMeasureComponent.isCountDisabled).toBe(true);
      expect(takeoffMeasureComponent.isLengthDisabled).toBe(true);
    });

    it('should call measureTypeChanged with a measure type of length on the CoreTakeoffApi if the assembly type changes and the type is length', () => {
      setupFixture();
      jest.spyOn(coreTakeoffApi, 'measureTypeChanged').mockImplementation();

      assemblyTypeSubject.next(AssemblyType.Length);

      expect(coreTakeoffApi.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length);
      expect(coreTakeoffApi.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should call measureTypeChanged with a measure type of length on the CoreTakeoffApi if the assembly type changes and the type is Length and count', () => {
      setupFixture();
      jest.spyOn(coreTakeoffApi, 'measureTypeChanged').mockImplementation();

      assemblyTypeSubject.next(AssemblyType.LengthAndCount);

      expect(coreTakeoffApi.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length, true);
      expect(coreTakeoffApi.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should allow count values to be specified when the assembly type changes to Length and Count', () => {
      setupFixture();
      jest.spyOn(coreTakeoffApi, 'measureTypeChanged').mockImplementation();

      assemblyTypeSubject.next(AssemblyType.LengthAndCount);

      expect(coreTakeoffApi.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length, true);
    });

    it('should call measureTypeChanged with a measure type of count on the CoreTakeoffApi if the assembly type changes and the type is count', () => {
      setupFixture();
      jest.spyOn(coreTakeoffApi, 'measureTypeChanged').mockImplementation();

      assemblyTypeSubject.next(AssemblyType.Count);

      expect(coreTakeoffApi.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Count);
      expect(coreTakeoffApi.measureTypeChanged).toHaveBeenCalledTimes(1);
    });

    it('should not call measureTypeChanged if the assembly type changes and the type is undefined', () => {
      setupFixture();
      jest.spyOn(coreTakeoffApi, 'measureTypeChanged').mockImplementation();

      assemblyTypeSubject.next(undefined);

      expect(coreTakeoffApi.measureTypeChanged).not.toHaveBeenCalled();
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
      coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();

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
      coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();

      setupFixture();

      takeoffSubject.next({ length: undefined } as ActiveTakeoff);
      takeoffSubject.next({ length: 200 } as ActiveTakeoff);

      expect(assemblyFacade.lengthChanged).toHaveBeenCalledWith(200);
    });
  });

  describe('Component destroyed', () => {
    it('should unsubcribe takeoff data subscription', () => {
      const takeoffSubject = new Subject<any>();
      coreTakeoffApi.activeTakeoff$ = takeoffSubject.asObservable();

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
