import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, forwardRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbstractControl, FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyCalculationService,
  EstimateLineItemService,
  EstimateTakeoffFacade,
} from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { PriceAndLaborComponent } from '@hcworkspace/hcui/shared/feature';
import { LengthCountAssemblyComponent, PricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { ManageExtendedWbsComponent, WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockPipe, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import { AssemblyLengthCountDetailsComponent } from '../assembly-length-count-details/assembly-length-count-details.component';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { TakeoffAddAssemblyComponent } from './takeoff-add-assembly.component';

@Component({
  selector: 'mep-length-count-assembly',
  template: ``,
  providers: [{ provide: LengthCountAssemblyComponent, useExisting: forwardRef(() => MockLengthCountComponent) }],
})
export class MockLengthCountComponent extends MockComponent(LengthCountAssemblyComponent) {
  get lengthCountForm() {
    return <any>{
      get() {
        return { valueChanges: EMPTY };
      },
    };
  }
}

describe('TakeoffAddAssemblyComponent', () => {
  let component: TakeoffAddAssemblyComponent;
  let fixture: ComponentFixture<TakeoffAddAssemblyComponent>;

  const formBuilder: FormBuilder = new FormBuilder();
  const translocoPipeStub = <any>{ transform() {} };

  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
    selectedLineItem$: of(null),
    isLineItemDescriptionUniqueError$: of(null),
    clearSelectedLineItem() {},
    updateSelectedLineItemDescription() {},
    addAssemblyComponentItem() {},
    deleteAssemblyComponentItem() {},
    updateAssemblyComponentItem() {},
    initializeStateForSagaTakeoff() {}
  });

  const estimateLineItemServiceStub = MockService(EstimateLineItemService, {
    assemblyItemExists() {
      return of(false);
    },
  });

  const assemblyCalculationServiceStub = MockService(AssemblyCalculationService, {
    calculateTotal() {
      return 1;
    },
  });

  const stateServiceStub = MockService(StateService, {
    featureServerSideCalculations$: of(undefined),
    currencySymbol$: of(undefined),
    userId$: of(undefined),
    userName$: of(undefined),
    isDevAddTakeoffSagaEnabled$: of(false),
    currentAnnotation$: of(),
    selectedEstimateMeasurementSystem$: of(MeasurementSystem.UsScale),
    saveTakeoff() {},
    splitPriceAndLaborUnitEnabled$: of(false),
    initializeGraphicalTakeoffStateForSaga() {}
  });

  const takeoffWbsBuilderServiceStub = MockService(TakeoffWbsBuilderService, {
    setWbsPropertiesForLineItem: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        TakeoffAddAssemblyComponent,
        SliderPanelComponent,
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        MockComponent(PricingLaborComponent),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform()),
        MockComponent(ManageExtendedWbsComponent),
        MockComponent(WbsExtendedSelectionComponent),
        MockLengthCountComponent,
        MockComponent(AssemblyLengthCountDetailsComponent),
        MockComponent(PriceAndLaborComponent),
        MockComponent(TakeoffAssemblyItemSearchComponent),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: TakeoffWbsBuilderService, useFactory: () => takeoffWbsBuilderServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: AssemblyCalculationService, useFactory: () => assemblyCalculationServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set isOpen to false if an item is not selected and the slider is open', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(null);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      component.isOpen = true;
      component.estimateLineItem = selectedLineItem;
      fixture.detectChanges();

      expect(component.isOpen).toEqual(false);
    });

    it('isOpenChange should emit isOpen if an item is not selected and the slider is open', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(null);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      component.isOpen = true;
      component.estimateLineItem = selectedLineItem;
      const isOpenChangeSpy = spyOn(component.isOpenChange, 'emit');
      fixture.detectChanges();

      expect(isOpenChangeSpy).toHaveBeenCalledWith(false);
      expect(isOpenChangeSpy).toHaveBeenCalledTimes(1);
    });

    it('should set showBusy to false if an item is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.showBusy).toEqual(false);
    });

    it('should set estimateLineItem to the selected item if an item is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.estimateLineItem).toEqual(selectedLineItem);
    });

    [
      { assemblyType: AssemblyType.Count, expectedAssemblyType: AssemblyType.Count },
      { assemblyType: AssemblyType.Length, expectedAssemblyType: AssemblyType.Length },
      { assemblyType: AssemblyType.LengthAndCount, expectedAssemblyType: AssemblyType.LengthAndCount },
    ].forEach((testCase) => {
      it('should set assemblyType initially, when the slider is opened', () => {
        const selectedLineItem: EstimateLineItem = <EstimateLineItem>{
          isAssembly: true,
          assemblyType: testCase.assemblyType,
        };
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

        fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        component = fixture.componentInstance;
        component.assemblyTypeChanges.next = jasmine.createSpy('next');
        fixture.detectChanges();

        expect(component.assemblyTypeChanges.next).toHaveBeenCalledWith(testCase.expectedAssemblyType);
      });
    });

    it('should call setIsLineItemDescriptionUniqueError with false', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const spySetIsLineItemDescriptionUniqueError = spyOn(
        estimateTakeoffFacade,
        'setIsLineItemDescriptionUniqueError'
      );
      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(spySetIsLineItemDescriptionUniqueError).toHaveBeenCalledTimes(1);
      expect(spySetIsLineItemDescriptionUniqueError).toHaveBeenCalledWith(false);
    });

    it('should set isLineItemDescriptionUniqueError$ with isLineItemDescriptionUniqueError$ from EstimateTakeoffFacade', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemDescriptionUniqueError$ = of(false);
      fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      let isLineItemDescriptionUniqueError = true;
      component.isLineItemDescriptionUniqueError$.subscribe((res) => (isLineItemDescriptionUniqueError = res));

      expect(isLineItemDescriptionUniqueError).toEqual(false);
    });
  });

  describe('onPanelClosed', () => {
    it('should set isOpen to false', () => {
      component.isOpen = true;
      component.onPanelClosed();
      expect(component.isOpen).toEqual(false);
    });

    it('isOpenChange should emit false', () => {
      const isOpenChangeSpy = spyOn(component.isOpenChange, 'emit');
      component.onPanelClosed();
      expect(isOpenChangeSpy).toHaveBeenCalledWith(false);
      expect(isOpenChangeSpy).toHaveBeenCalledTimes(1);
    });

    it('should call clearSelectedLineItem from EstimateTakeoffFacade', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const clearSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'clearSelectedLineItem');
      component.onPanelClosed();
      expect(clearSelectedLineItemSpy).toHaveBeenCalledTimes(1);
    });

    it('takeoffCancelled should emit', () => {
      const takeoffCancelledSpy = spyOn(component.takeoffCancelled, 'emit');
      component.onPanelClosed();
      expect(takeoffCancelledSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('WBS', () => {
    it('should add workBreakdowns control on addTakeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      expect(component.addAssemblyForm.controls.workBreakdowns).toBeDefined();
    });
  });

  it('should update the labor and price when estimateLineItem changes', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(<any>{
      unitPrice: 10,
      labor: 10,
      quantity: 10,
      priceLaborUnitDisplayValue: '10 M',
      priceLaborUnit: 10,
    });

    const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.priceLaborQuantity.labor.labor).toEqual(10);
    expect(component.priceLaborQuantity.price.price).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnit).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnitDisplayValue).toEqual('10 M');
    expect(component.priceLaborQuantity.quantity).toEqual(10);
  });

  it('should trim the description onAssemblyDescriptionEndEdit', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const updateDescriptionSpy = spyOn(estimateTakeoffFacade, 'updateSelectedLineItemDescription');
    const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
    const component = fixture.componentInstance;

    const descriptionControlStub = new FormControl('  description  ', []);
    descriptionControlStub.setValue = jasmine.createSpy('setValue');
    spyOnProperty(component, 'assemblyDescriptionControl').and.returnValue(descriptionControlStub);

    fixture.detectChanges();

    component.onAssemblyDescriptionEndEdit();

    expect(descriptionControlStub.setValue).toHaveBeenCalled();
    expect(updateDescriptionSpy).toHaveBeenCalledWith('description');
  });

  it('should set isServerSideCalculationsEnabled, currencySymbol and userId', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureServerSideCalculations$ = of(true);
    stateService.currencySymbol$ = of('currencySymbol');
    stateService.userId$ = of('userId');

    const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isServerSideCalculationsEnabled).toEqual(true);
    expect(component.currencySymbol).toEqual('currencySymbol');
    expect(component.userId).toEqual('userId');
  });

  [
    { isImperial: true, measurement: MeasurementSystem.UsScale },
    { isImperial: false, measurement: MeasurementSystem.MetricScale },
  ].forEach((testCase) => {
    it(`should set isImperialMeasurement to ${testCase.isImperial} when selectedEstimateMeasurement is ${testCase.measurement}`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateMeasurementSystem$ = of(testCase.measurement);

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isImperialMeasurement).toEqual(testCase.isImperial);
    });
  });

  describe('Assembly details', () => {
    it('should show assembly details section', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        isAssembly: true,
        children: <any>[
          {
            id: '1',
          },
        ],
      });

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      const assemblyLengthCountDetailsComponent = fixture.debugElement
        .query(By.directive(AssemblyLengthCountDetailsComponent))
        .injector.get(AssemblyLengthCountDetailsComponent);

      expect(assemblyLengthCountDetailsComponent).not.toBeNull();
      expect(assemblyLengthCountDetailsComponent.assemblyItems).toEqual(<any>[{ id: '1' }]);
    });
  });

  describe('Assembly Item Search', () => {
    it('should show the search assembly item panel when the add assembly item option is clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onAddAssemblyItemClicked();
      fixture.detectChanges();

      const asemblyItemSearch = fixture.debugElement
        .query(By.directive(TakeoffAssemblyItemSearchComponent))
        .injector.get(TakeoffAssemblyItemSearchComponent);

      expect(asemblyItemSearch).not.toBeNull();
    });

    it('should hide the search assembly item panel when the user closes the search', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;
      fixture.detectChanges();

      const asemblyItemSearch = fixture.debugElement
        .query(By.directive(TakeoffAssemblyItemSearchComponent))
        .injector.get(TakeoffAssemblyItemSearchComponent);

      asemblyItemSearch.closeAssemblyItemSearch.emit();
      fixture.detectChanges();

      const asemblyItemSearchElement = fixture.debugElement.query(By.directive(TakeoffAssemblyItemSearchComponent));

      expect(asemblyItemSearchElement).toBeNull();
    });
  });

  describe('cancel and commit buttons', () => {
    it('should close the slider when the form is canceled', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onCancelButtonClicked();

      expect(component.isOpen).toBeFalsy();
    });

    it('commit button should be disabled if form is invalid', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setErrors({ required: true });

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement;

      expect(submitButton.disabled).toBeTruthy();
    });

    it('commit button should be disabled when the count and length values are empty by default', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;

      const valueSubject = new Subject();
      spyOnProperty(component, 'countControl').and.returnValue({
        invalid: false,
        valueChanges: valueSubject.asObservable(), // initial value on load.
      } as any);
      spyOnProperty(component, 'lengthControl').and.returnValue({
        invalid: false,
        valueChanges: valueSubject.asObservable(), // initial value on load.
      } as any);
      fixture.detectChanges();

      valueSubject.next(undefined);
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeTruthy();
    });

    it('commit button should be disabled when the count value is cleared', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: true,
        valueChanges: valueSubject,
      };
      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      fixture.detectChanges();

      countControl.invalid = true;
      countControl.value = null; // value when cleared
      countControl.valueChanges.next(null);
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeTruthy();
    });

    it('commit button should be disabled when the length value is cleared', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const lengthControl = {
        value: 2,
        invalid: true,
        valueChanges: valueSubject,
      };
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      fixture.detectChanges();

      lengthControl.invalid = true;
      lengthControl.value = null; // value when cleared
      lengthControl.valueChanges.next(null);
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeTruthy();
    });

    it('commit button should be enabled when the count and length values has been entered', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      const lengthControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };

      fixture.detectChanges();
      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setValue('description');
      countControl.valueChanges.next(2);
      lengthControl.valueChanges.next(2);

      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeFalsy();
    });
  });

  describe('onAssemblyItemChanged', () => {
    [
      { assemblyType: AssemblyType.Count, expectedMeasureType: ItemMeasureType.Count },
      { assemblyType: AssemblyType.Length, expectedMeasureType: ItemMeasureType.Length },
      { assemblyType: AssemblyType.LengthAndCount, expectedMeasureType: ItemMeasureType.Length },
    ].forEach((testCase) => {
      it('should call updateAssemblyItem from estimateTakeoffFacade and emit measureTypeChanged when assemblyType changes', () => {
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const estimateLineItem = <any>{
          isAssembly: true,
          children: <any>[
            {
              id: '1',
            },
          ],
        };
        estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem);
        const updateAssemblyItemSpy = spyOn(estimateTakeoffFacade, 'updateAssemblyComponentItem');

        const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.measureTypeChanged.emit = jasmine.createSpy('emit');

        const assemblyLengthCountDetailsComponent = fixture.debugElement
          .query(By.directive(AssemblyLengthCountDetailsComponent))
          .injector.get(AssemblyLengthCountDetailsComponent);

        const assemblyItem: EstimateLineItem = <any>{ id: '112' };
        assemblyLengthCountDetailsComponent.assemblyItemChanged.emit({
          assemblyItem: assemblyItem,
          assemblyType: testCase.assemblyType,
        });
        fixture.detectChanges();

        expect(updateAssemblyItemSpy).toHaveBeenCalledTimes(1);
        expect(updateAssemblyItemSpy).toHaveBeenCalledWith({
          assemblyItem: assemblyItem,
          assemblyType: testCase.assemblyType,
        });
        expect(component.measureTypeChanged.emit).toHaveBeenCalledWith({
          estimateLineItem: estimateLineItem,
          measureType: testCase.expectedMeasureType,
        });
      });
    });

    it('should call only updateAssemblyItem from estimateTakeoffFacade when assemblyType does not change', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        isAssembly: true,
        children: <any>[
          {
            id: '1',
          },
        ],
      });
      const updateAssemblyItemSpy = spyOn(estimateTakeoffFacade, 'updateAssemblyComponentItem');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.measureTypeChanged.emit = jasmine.createSpy('emit');

      const assemblyLengthCountDetailsComponent = fixture.debugElement
        .query(By.directive(AssemblyLengthCountDetailsComponent))
        .injector.get(AssemblyLengthCountDetailsComponent);

      const assemblyItem: EstimateLineItem = <any>{ id: '112' };
      assemblyLengthCountDetailsComponent.assemblyItemChanged.emit({ assemblyItem: assemblyItem, assemblyType: null });
      fixture.detectChanges();

      expect(updateAssemblyItemSpy).toHaveBeenCalledTimes(1);
      expect(updateAssemblyItemSpy).toHaveBeenCalledWith({ assemblyItem: assemblyItem, assemblyType: null });
      expect(component.measureTypeChanged.emit).not.toHaveBeenCalled();
    });
  });

  describe('ComponentReadyEvent', () => {
    it('should provide the current line item to the consumer', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();

      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];
      expect(componentReadyEventArgs.estimateLineItem).toEqual(<EstimateLineItem>{ id: '1' });
    });

    it('should provide an interface to the consumer that allows takeoff quantity to be cleared', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();
      component.lengthCountComponent = <any>{ resetForm: jasmine.createSpy('resetForm') };
      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];

      componentReadyEventArgs.api.clearItemQuantity();

      expect(component.lengthCountComponent.resetForm).toHaveBeenCalled();
    });

    it('should provide an interface to the consumer that allows the takeoff panel to be closed', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();
      component.togglePanel = jasmine.createSpy('togglePanel');

      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];

      componentReadyEventArgs.api.closeTakeoffPanel();

      expect(component.togglePanel).toHaveBeenCalled();
    });
  });

  describe('onCommitButtonClicked', () => {
    it('should not set the assembly properties and execute the calls if form is null', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.addAssemblyForm = null;

      component.onCommitButtonClicked();

      expect(component.isFormSubmitted).toBe(true);
      expect(createAssemblySpy).not.toHaveBeenCalled();
    });

    it('should not set the assembly properties and execute the calls if form is invalid', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setErrors({ required: true });

      component.onCommitButtonClicked();

      expect(component.isFormSubmitted).toBe(true);
      expect(createAssemblySpy).not.toHaveBeenCalled();
    });

    it('should not submit form if line item have errors', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(false);
      estimateTakeoffFacade.isLineItemError$ = of(true);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <EstimateLineItem>{
        isAssembly: true,
        estimateId: '992923',
        children: [
          <any>{
            quantity: 1,
          },
        ],
      };
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      const lengthControl = {
        value: 15,
        invalid: false,
        valueChanges: valueSubject,
      };

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setValue('description');

      component.onCommitButtonClicked();

      expect(component.isFormSubmitted).toBe(false);
      expect(createAssemblySpy).toHaveBeenCalledTimes(1);
    });

    it('should not set the assembly properties and execute the calls if count control is not valid', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component, 'countControl').and.returnValue({
        invalid: true,
      } as any);

      component.onCommitButtonClicked();

      expect(component.isFormSubmitted).toBe(true);
      expect(createAssemblySpy).not.toHaveBeenCalled();
    });

    it('should not set the assembly properties and execute the calls if length control is not valid', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOnProperty(component, 'lengthControl').and.returnValue({
        invalid: true,
      } as any);

      component.onCommitButtonClicked();

      expect(component.isFormSubmitted).toBe(true);
      expect(createAssemblySpy).not.toHaveBeenCalled();
    });

    ['annotationGroupId', null].forEach((annotationGroupId) => {
      it(`should call takeoffCommitted with shouldSaveAnnotation on true when isDevAddTakeoffSagaEnabled is false and annotationGroupId is ${annotationGroupId} and call createAssembly`, () => {
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.isLineItemCreated$ = of(true);
        const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

        const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateLineItem = <EstimateLineItem>{
          isAssembly: true,
          estimateId: '992923',
          children: [
            <any>{
              quantity: 1,
            },
          ],
        };
        component.annotationGroupId = annotationGroupId;
        component.isDevAddTakeoffSagaEnabled = false;

        const valueSubject = new Subject();
        const countControl = {
          value: 2,
          invalid: false,
          valueChanges: valueSubject,
        };
        const lengthControl = {
          value: 15,
          invalid: false,
          valueChanges: valueSubject,
        };

        spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
        spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
        spyOn(component.takeoffCommitted, 'emit');
        component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setValue('description');
        countControl.valueChanges.next(2);
        lengthControl.valueChanges.next(7);

        component.onCommitButtonClicked();

        expect(component.isFormSubmitted).toBe(false);
        expect(component.estimateLineItem.origin).toEqual(Origin.Manual);
        expect(component.estimateLineItem.annotationGroupId).toEqual(component.annotationGroupId);

        expect(createAssemblySpy).toHaveBeenCalledTimes(1);
        expect(createAssemblySpy).toHaveBeenCalledWith(component.estimateLineItem);
        expect(component.takeoffCommitted.emit).toHaveBeenCalledWith({ shouldSaveAnnotation: true });
      });
    });

    it(`should set priceLaborUnit with 0 for children if isPriceLaborSplitEnabled is true`, () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.splitPriceAndLaborUnitEnabled$ = of(true);
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(true);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <EstimateLineItem>{
        isAssembly: true,
        estimateId: '992923',
        assemblyCount: 1,
        assemblyLength: 10,
        children: [
          <any>{
            quantity: 1,
            priceLaborUnit: 100,
            measureType: ItemMeasureType.Count,
          },
          {
            quantity: 1,
            priceLaborUnit: 100,
            measureType: ItemMeasureType.Length,
          },
        ],
      };

      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      const lengthControl = {
        value: 15,
        invalid: false,
        valueChanges: valueSubject,
      };

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      spyOn(component.takeoffCommitted, 'emit');
      component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setValue('description');
      countControl.valueChanges.next(2);
      lengthControl.valueChanges.next(7);

      component.onCommitButtonClicked();

      expect(createAssemblySpy).toHaveBeenCalledTimes(1);
      expect(createAssemblySpy).toHaveBeenCalledWith(component.estimateLineItem);
      component.estimateLineItem.children.forEach((child) => {
        expect(child.priceLaborUnit).toEqual(0);
      });
    });

    it(`should not change priceLaborUnit for children if isPriceLaborSplitEnabled is false`, () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.splitPriceAndLaborUnitEnabled$ = of(false);
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(true);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const estimateLineItem = <EstimateLineItem>{
        isAssembly: true,
        estimateId: '992923',
        assemblyCount: 1,
        assemblyLength: 10,
        children: [
          <any>{
            quantity: 1,
            priceLaborUnit: 100,
            measureType: ItemMeasureType.Count,
          },
          {
            quantity: 1,
            priceLaborUnit: 100,
            measureType: ItemMeasureType.Length,
          },
        ],
      };

      component.estimateLineItem = estimateLineItem;

      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      const lengthControl = {
        value: 15,
        invalid: false,
        valueChanges: valueSubject,
      };

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      spyOn(component.takeoffCommitted, 'emit');
      component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setValue('description');
      component.isPriceLaborSplitEnabled = false;
      countControl.valueChanges.next(2);
      lengthControl.valueChanges.next(7);

      component.onCommitButtonClicked();

      expect(createAssemblySpy).toHaveBeenCalledTimes(1);
      expect(createAssemblySpy).toHaveBeenCalledWith(component.estimateLineItem);
      const noChildren = estimateLineItem.children.length;
      for (let index = 0; index < noChildren; index++) {
        expect(component.estimateLineItem.children[index].priceLaborUnit).toEqual(
          estimateLineItem.children[index].priceLaborUnit
        );
      }
    });

    it('should display toast error and stop spinner when an error happens during commit', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(false);
      const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');
      const toastService = TestBed.inject(ToastService);

      spyOn(toastService, 'error');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      //make this null to fake an error
      component.estimateLineItem = null;
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      const lengthControl = {
        value: 15,
        invalid: false,
        valueChanges: valueSubject,
      };

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      component.addAssemblyForm.controls['assemblyDescriptionFormControl'].setValue('description');

      component.onCommitButtonClicked();

      expect(component.isFormSubmitted).toBe(true);
      expect(component.showBusy).toBe(false);

      expect(createAssemblySpy).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('en.estimateTakeoff.insertItem.failedInsert');
    });

    it('should call setWbsPropertiesForLineItem with the selected wbs nodes', () => {
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      const spyOnSetWbsProperties = spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <EstimateLineItem>{
        isAssembly: true,
        estimateId: '992923',
        children: [
          <any>{
            quantity: 1,
          },
        ],
      };
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      const lengthControl = {
        value: 15,
        invalid: false,
        valueChanges: valueSubject,
      };

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);

      const expectedWbsNodeList = [
        {
          id: '12',
          treeId: 'tr12',
          nodeName: 'node1_test',
          forestId: 'forest_test',
          treeName: 'Work Breakdown',
        },
      ];

      const workBreakdownsGroup = {
        WorkBreakdown2: expectedWbsNodeList[0],
      };

      component.addAssemblyForm = new FormBuilder().group({
        ...component.estimateLineItem,
        workBreakdowns: workBreakdownsGroup,
      });
      spyOnProperty(component.addAssemblyForm, 'invalid').and.returnValue(false);

      component.onCommitButtonClicked();

      expect(spyOnSetWbsProperties).toHaveBeenCalledWith(
        component.estimateLineItem,
        expectedWbsNodeList as WbsNodeExtended[]
      );
    });

    it('should call setWbsPropertiesForLineItem with empty wbs node list when workBreakdowns group has no values', () => {
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      const spyOnSetWbsProperties = spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <EstimateLineItem>{
        isAssembly: true,
        estimateId: '992923',
        children: [
          <any>{
            quantity: 1,
          },
        ],
      };
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      const lengthControl = {
        value: 15,
        invalid: false,
        valueChanges: valueSubject,
      };
      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      component.addAssemblyForm = new FormBuilder().group({
        ...component.estimateLineItem,
        workBreakdowns: null,
      });
      spyOnProperty(component.addAssemblyForm, 'invalid').and.returnValue(false);

      component.onCommitButtonClicked();

      expect(spyOnSetWbsProperties).toHaveBeenCalledWith(component.estimateLineItem, []);
    });

    it('should call saveTakeoff if isDevAddTakeoffSagaEnabled is true and the current line item has annotations', () => {
      const estimateLineItem: EstimateLineItem = {
        id: null,
        catalog: Catalog.Luckins,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        labor: 0,
        laborTotal: 0,
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        priceLaborUnitDisplayValue: '100',
        priceQuantity: 1,
        laborQuantity: 1,
        sizeString: 'No Size',
        sizes: [],
        unitPrice: 123.89,
        quantity: 0,
        wbsMetadata: {},
        isAssembly: true,
        children: [
          <any>{
            quantity: 1,
          },
        ],
      };
      const annotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
      } as AnnotationGroup;

      const stateService: StateService = TestBed.inject(StateService);
      const saveTakeoffSpy = spyOn(stateService, 'saveTakeoff');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      const lengthControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'countControl').and.returnValue(countControl);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl);
      spyOnProperty(component.addAssemblyForm, 'invalid').and.returnValue(false);

      component.isDevAddTakeoffSagaEnabled = true;
      component.annotationGroupId = 'id';
      component.estimateLineItem = estimateLineItem;
      component.currentAnnotation = annotation;

      estimateLineItem.origin = Origin.Manual;
      estimateLineItem.annotationGroupId = 'id';

      component.onCommitButtonClicked();

      expect(saveTakeoffSpy).toHaveBeenCalledTimes(1);
      expect(saveTakeoffSpy).toHaveBeenCalledWith([estimateLineItem], annotation);
    });

    [
      {
        isDevAddTakeoffSagaEnabled: true,
        annotationGroupId: null,
      },
      {
        isDevAddTakeoffSagaEnabled: false,
        annotationGroupId: 'id',
      },
      {
        isDevAddTakeoffSagaEnabled: false,
        annotationGroupId: null,
      },
    ].forEach((testCase) => {
      it(`should call createAssembly if isDevAddTakeoffSagaEnabled is ${testCase.isDevAddTakeoffSagaEnabled} and annotationGroupId is ${testCase.annotationGroupId}`, () => {
        const estimateLineItem: EstimateLineItem = {
          id: null,
          catalog: Catalog.Luckins,
          catalogNumber: '12345',
          discountMultiplier: 1,
          estimateId: '1',
          itemId: '1',
          itemDescription: 'Test description',
          itemType: 'itemType',
          labor: 0,
          laborTotal: 0,
          manufacturer: 'test manufacturer',
          material: ' ',
          netPrice: 0,
          origin: Origin.Manual,
          priceTotal: 0,
          priceLaborUnit: 100,
          priceLaborUnitDisplayValue: '100',
          priceQuantity: 1,
          laborQuantity: 1,
          sizeString: 'No Size',
          sizes: [],
          unitPrice: 123.89,
          quantity: 0,
          wbsMetadata: {},
          isAssembly: true,
          children: [
            <any>{
              quantity: 1,
            },
          ],
        };

        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const createAssemblySpy = spyOn(estimateTakeoffFacade, 'createAssembly');

        const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const valueSubject = new Subject();
        const countControl = {
          value: 2,
          invalid: false,
          valueChanges: valueSubject.asObservable(),
        } as AbstractControl<any, any>;
        const lengthControl = {
          value: 2,
          invalid: false,
          valueChanges: valueSubject.asObservable(),
        } as AbstractControl<any, any>;
        spyOnProperty(component, 'countControl').and.returnValue(countControl);
        spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl);
        spyOnProperty(component.addAssemblyForm, 'invalid', 'get').and.returnValue(false);

        component.isDevAddTakeoffSagaEnabled = testCase.isDevAddTakeoffSagaEnabled;
        component.annotationGroupId = testCase.annotationGroupId;
        component.estimateLineItem = estimateLineItem;

        estimateLineItem.origin = Origin.Manual;
        estimateLineItem.annotationGroupId = testCase.annotationGroupId;

        component.onCommitButtonClicked();

        expect(createAssemblySpy).toHaveBeenCalledTimes(1);
        expect(createAssemblySpy).toHaveBeenCalledWith(estimateLineItem);
      });
    });

    it('should set the userId and userName on currentAnnotation if isDevAddTakeoffSagaEnabled is true and the current line item has annotations', () => {
      const estimateLineItem = {
        id: null,
        isAssembly: true,
        children: [
          <any>{
            quantity: 1,
            priceLaborUnit: 0,
          },
        ],
      } as EstimateLineItem;
      const annotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
      } as AnnotationGroup;

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(true);
      stateService.currentAnnotation$ = of(annotation);
      const saveTakeoffSpy = spyOn(stateService, 'saveTakeoff');
      const userId = '112221';
      const userName = 'test user';
      stateService.userId$ = of(userId);
      stateService.userName$ = of(userName);

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem);

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const annotationGroupId = 'id1';
      component.annotationGroupId = annotationGroupId;
      fixture.detectChanges();

      const countControl = {
        value: 2,
        invalid: false,
      } as AbstractControl<any, any>;
      const lengthControl = {
        value: 2,
        invalid: false,
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'countControl').and.returnValue(countControl);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl);
      spyOnProperty(component.addAssemblyForm, 'invalid', 'get').and.returnValue(false);

      component.onCommitButtonClicked();

      const expectedLineItem = {
        id: estimateLineItem.id,
        origin: Origin.Manual,
        annotationGroupId: annotationGroupId,
        isAssembly: estimateLineItem.isAssembly,
        children: [
          <any>{
            quantity: 1,
            priceLaborUnit: 0,
          },
        ],
      } as EstimateLineItem;

      const expectedAnnotation = {
        drawingId: annotation.drawingId,
        estimateId: annotation.estimateId,
        annotations: [],
        user: {
          id: userId,
          name: userName,
        },
      } as AnnotationGroup;

      expect(saveTakeoffSpy).toHaveBeenCalledWith([expectedLineItem], expectedAnnotation);
    });

    it('should not set the userId and userName on currentAnnotation if are already set', () => {
      const estimateLineItem = {
        id: null,
        isAssembly: true,
        children: [
          <any>{
            quantity: 1,
            priceLaborUnit: 0,
          },
        ],
      } as EstimateLineItem;
      const annotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
        user: {
          id: '112221',
          name: 'test user',
        },
      } as AnnotationGroup;

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(true);
      stateService.currentAnnotation$ = of(annotation);
      stateService.userId$ = of('221112');
      stateService.userName$ = of('test user 2');
      const saveTakeoffSpy = spyOn(stateService, 'saveTakeoff');

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem);

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      const annotationGroupId = 'id1';
      component.annotationGroupId = annotationGroupId;
      fixture.detectChanges();

      const countControl = {
        value: 1,
        invalid: false,
      } as AbstractControl<any, any>;
      const lengthControl = {
        value: 1,
        invalid: false,
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'countControl').and.returnValue(countControl);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl);
      spyOnProperty(component.addAssemblyForm, 'invalid', 'get').and.returnValue(false);

      component.onCommitButtonClicked();

      const expectedLineItem = {
        id: estimateLineItem.id,
        origin: Origin.Manual,
        annotationGroupId: annotationGroupId,
        isAssembly: estimateLineItem.isAssembly,
        children: [
          <any>{
            quantity: 1,
            priceLaborUnit: 0,
          },
        ],
      } as EstimateLineItem;

      const expectedAnnotation = {
        drawingId: annotation.drawingId,
        estimateId: annotation.estimateId,
        annotations: [],
        user: {
          id: annotation.user.id,
          name: annotation.user.name,
        },
      } as AnnotationGroup;

      expect(saveTakeoffSpy).toHaveBeenCalledWith([expectedLineItem], expectedAnnotation);
    });
  });

  describe('onCountEdited', () => {
    it('should call updateSelectedAssemblyQuantities with the current length value and the new count value', () => {
      const expectedLengthValue = 5;
      const selectedLineItem = {
        isAssembly: true,
        assemblyLength: expectedLengthValue,
        children: [
          <any>{
            quantity: 1,
          },
        ],
      } as any as EstimateLineItem;

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);
      spyOn(estimateTakeoffFacade, 'updateSelectedAssemblyQuantities');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const countValueReceived = 3;
      component.onCountEdited(countValueReceived);

      expect(estimateTakeoffFacade.updateSelectedAssemblyQuantities).toHaveBeenCalledWith(
        expectedLengthValue,
        countValueReceived
      );
    });
  });

  describe('onLengthEdited', () => {
    it('should call updateSelectedAssemblyQuantities with the current count value and the new length value', () => {
      const expectedCountValue = 7;
      const selectedLineItem = {
        isAssembly: true,
        assemblyCount: expectedCountValue,
        children: [
          <any>{
            quantity: 1,
          },
        ],
      } as any as EstimateLineItem;

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);
      spyOn(estimateTakeoffFacade, 'updateSelectedAssemblyQuantities');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      const lengthValueReceived = 3;
      component.onLengthEdited(lengthValueReceived);

      expect(estimateTakeoffFacade.updateSelectedAssemblyQuantities).toHaveBeenCalledWith(
        lengthValueReceived,
        expectedCountValue
      );
    });
  });

  describe('onDeleteAssemblyItemClicked', () => {
    [
      { assemblyType: AssemblyType.Count, expectedMeasureType: ItemMeasureType.Count },
      { assemblyType: AssemblyType.Length, expectedMeasureType: ItemMeasureType.Length },
      { assemblyType: AssemblyType.LengthAndCount, expectedMeasureType: ItemMeasureType.Length },
    ].forEach((testCase) => {
      it('should call deleteAssemblyItem from estimateTakeoffFacade and emit measureTypeChanged when assemblyType changes', () => {
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const estimateLineItem = <any>{
          isAssembly: true,
          children: <any>[
            {
              id: '1',
            },
          ],
        };
        estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem);
        const deleteAssemblyItemSpy = spyOn(estimateTakeoffFacade, 'deleteAssemblyComponentItem');

        const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.measureTypeChanged.emit = jasmine.createSpy('emit');

        const assemblyLengthCountDetailsComponent = fixture.debugElement
          .query(By.directive(AssemblyLengthCountDetailsComponent))
          .injector.get(AssemblyLengthCountDetailsComponent);

        const assemblyItem: EstimateLineItem = <any>{ id: '112' };
        assemblyLengthCountDetailsComponent.deleteItemClicked.emit({
          assemblyItem: assemblyItem,
          assemblyType: testCase.assemblyType,
        });

        expect(deleteAssemblyItemSpy).toHaveBeenCalledTimes(1);
        expect(deleteAssemblyItemSpy).toHaveBeenCalledWith({
          assemblyItem: assemblyItem,
          assemblyType: testCase.assemblyType,
        });
        expect(component.measureTypeChanged.emit).toHaveBeenCalledWith({
          estimateLineItem: estimateLineItem,
          measureType: testCase.expectedMeasureType,
        });
      });
    });

    it('should call only deleteAssemblyItem from estimateTakeoffFacade when assemblyType does not change', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        isAssembly: true,
        children: <any>[
          {
            id: '1',
          },
        ],
      });
      const deleteAssemblyItemSpy = spyOn(estimateTakeoffFacade, 'deleteAssemblyComponentItem');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.measureTypeChanged.emit = jasmine.createSpy('emit');

      const assemblyLengthCountDetailsComponent = fixture.debugElement
        .query(By.directive(AssemblyLengthCountDetailsComponent))
        .injector.get(AssemblyLengthCountDetailsComponent);

      const assemblyItem: EstimateLineItem = <any>{ id: '112' };
      assemblyLengthCountDetailsComponent.deleteItemClicked.emit({ assemblyItem: assemblyItem, assemblyType: null });

      expect(deleteAssemblyItemSpy).toHaveBeenCalledTimes(1);
      expect(deleteAssemblyItemSpy).toHaveBeenCalledWith({ assemblyItem: assemblyItem, assemblyType: null });
      expect(component.measureTypeChanged.emit).not.toHaveBeenCalled();
    });
  });

  describe('onQuantitiesCleared event', () => {
    it('should call the emit method when the child component emits', () => {
      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const spyEvent = spyOn(component.takeoffQuantitiesCleared, 'emit');
      const assemblyLengthCountComponent = fixture.debugElement
        .query(By.directive(LengthCountAssemblyComponent))
        .injector.get(LengthCountAssemblyComponent);

      assemblyLengthCountComponent.quantitiesCleared.emit();

      expect(spyEvent).toHaveBeenCalled();
    });
  });

  describe('onAssemblyItemAdded', () => {
    [
      {
        assemblyType: AssemblyType.Count,
        assemblyMeasureType: ItemMeasureType.Count,
        componentMeasureType: ItemMeasureType.Length,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        assemblyType: AssemblyType.Length,
        assemblyMeasureType: ItemMeasureType.Length,
        componentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Length,
      },
    ].forEach((testCase) => {
      it('should call addAssemblyComponentItem from estimateTakeoffFacade and emit measureTypeChanged when assemblyType changes to length and count', () => {
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const addAssemblyComponentItemSpy = spyOn(estimateTakeoffFacade, 'addAssemblyComponentItem');
        const estimateLineItem = <any>{
          id: '11',
          assemblyType: testCase.assemblyType,
          description: 'test assembly item',
          measureType: testCase.assemblyMeasureType,
          children: <any>[
            {
              id: '1',
            },
          ],
        };
        estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem);

        const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        const component = fixture.componentInstance;
        component.isAssemblyItemSearchVisible = true;
        fixture.detectChanges();
        component.measureTypeChanged.emit = jasmine.createSpy('emit');

        const takeoffAssemblyItemSearchComponent = fixture.debugElement
          .query(By.directive(TakeoffAssemblyItemSearchComponent))
          .injector.get(TakeoffAssemblyItemSearchComponent);

        const assemblyItem: EstimateLineItem = <any>{ id: '112', measureType: testCase.componentMeasureType };
        takeoffAssemblyItemSearchComponent.addAssemblyItem.emit(assemblyItem);
        fixture.detectChanges();

        expect(component.newAssemblyItem).toEqual(assemblyItem);
        expect(addAssemblyComponentItemSpy).toHaveBeenCalledTimes(1);
        expect(addAssemblyComponentItemSpy).toHaveBeenCalledWith({
          assemblyItem: assemblyItem,
          assemblyType: AssemblyType.LengthAndCount,
        });
        expect(component.measureTypeChanged.emit).toHaveBeenCalledWith({
          estimateLineItem: estimateLineItem,
          measureType: testCase.expectedMeasureType,
        });
      });
    });

    [
      {
        assemblyType: AssemblyType.Count,
        assemblyMeasureType: ItemMeasureType.Count,
        componentMeasureType: ItemMeasureType.Count,
      },
      {
        assemblyType: AssemblyType.Length,
        assemblyMeasureType: ItemMeasureType.Length,
        componentMeasureType: ItemMeasureType.Length,
      },
      {
        assemblyType: AssemblyType.LengthAndCount,
        assemblyMeasureType: ItemMeasureType.Length,
        componentMeasureType: ItemMeasureType.Count,
      },
    ].forEach((testCase) => {
      it('should call only addAssemblyComponentItem from estimateTakeoffFacade when assemblyType does not change to length and count', () => {
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const addAssemblyComponentItemSpy = spyOn(estimateTakeoffFacade, 'addAssemblyComponentItem');
        estimateTakeoffFacade.selectedLineItem$ = of(<any>{
          id: '11',
          assemblyType: testCase.assemblyType,
          description: 'test assembly item',
          measureType: testCase.assemblyMeasureType,
          children: <any>[
            {
              id: '1',
            },
          ],
        });

        const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        const component = fixture.componentInstance;
        component.isAssemblyItemSearchVisible = true;
        fixture.detectChanges();
        component.measureTypeChanged.emit = jasmine.createSpy('emit');

        const takeoffAssemblyItemSearchComponent = fixture.debugElement
          .query(By.directive(TakeoffAssemblyItemSearchComponent))
          .injector.get(TakeoffAssemblyItemSearchComponent);

        const assemblyItem: EstimateLineItem = <any>{ id: '112', measureType: testCase.componentMeasureType };
        takeoffAssemblyItemSearchComponent.addAssemblyItem.emit(assemblyItem);
        fixture.detectChanges();

        expect(component.newAssemblyItem).toEqual(assemblyItem);
        expect(addAssemblyComponentItemSpy).toHaveBeenCalledTimes(1);
        expect(addAssemblyComponentItemSpy).toHaveBeenCalledWith({
          assemblyItem: assemblyItem,
          assemblyType: undefined,
        });
        expect(component.measureTypeChanged.emit).not.toHaveBeenCalled();
      });
    });
  });

  [true, false].forEach((value) =>
    it('should set isDevAddTakeoffSagaEnabled$ with the featureDevAddTakeoffSaga$ from StateService', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(value);

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isDevAddTakeoffSagaEnabled).toEqual(value);
    })
  );

  it('should set currentAnnotation$ with the currentAnnotation$ from StateService', () => {
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;
    const stateService: StateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(annotation);

    const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currentAnnotation).toEqual(annotation);
  });

  [true, false].forEach((value) =>
    it('should set isPriceLaborSplitEnabled$ with the splitPriceAndLaborUnitEnabled$ from StateService', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.splitPriceAndLaborUnitEnabled$ = of(value);

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isPriceLaborSplitEnabled).toEqual(value);
    })
  );

  describe('initialize states for graphicalTakeoff and estimateTakeoff', () => {
    it('should call initializeGraphicalTakeoffStateForSaga and initializeStateForSagaTakeoff if isDevAddTakeoffSagaEnabled is true and annotationGroupId is defined', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(true);
      stateService.initializeGraphicalTakeoffStateForSaga = jasmine.createSpy('initializeGraphicalTakeoffStateForSaga');

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.initializeStateForSagaTakeoff = jasmine.createSpy('initializeStateForSagaTakeoff');

      const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const valueSubject = new Subject();
      const countControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      const lengthControl = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'countControl').and.returnValue(countControl);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl);
      spyOnProperty(component.addAssemblyForm, 'invalid').and.returnValue(false);

      component.annotationGroupId = 'id';
      component.estimateLineItem = {
        id: null,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        isAssembly: true,
        children: [
          <any>{
            quantity: 1,
          },
        ],
      } as EstimateLineItem;
      component.currentAnnotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
      } as AnnotationGroup;

      component.onCommitButtonClicked();

      expect(stateService.initializeGraphicalTakeoffStateForSaga).toHaveBeenCalledTimes(1);
      expect(estimateTakeoffFacade.initializeStateForSagaTakeoff).toHaveBeenCalledTimes(1);
    });

    [
      {
        isDevAddTakeoffSagaEnabled: false,
        annotationGroupId: null,
      },
      {
        isDevAddTakeoffSagaEnabled: false,
        annotationGroupId: 'id',
      },
      {
        isDevAddTakeoffSagaEnabled: true,
        annotationGroupId: null,
      },
    ].forEach((testCase) => {
      it(`should not call initializeGraphicalTakeoffStateForSaga and initializeStateForSagaTakeoff if isDevAddTakeoffSagaEnabled is ${testCase.isDevAddTakeoffSagaEnabled} and annotationGroupId is ${testCase.annotationGroupId}`, () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.isDevAddTakeoffSagaEnabled$ = of(testCase.isDevAddTakeoffSagaEnabled);
        stateService.initializeGraphicalTakeoffStateForSaga = jasmine.createSpy(
          'initializeGraphicalTakeoffStateForSaga'
        );

        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.initializeStateForSagaTakeoff = jasmine.createSpy('initializeStateForSagaTakeoff');

        const fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const valueSubject = new Subject();
        const countControl = {
          value: 2,
          invalid: false,
          valueChanges: valueSubject.asObservable(),
        } as AbstractControl<any, any>;
        const lengthControl = {
          value: 2,
          invalid: false,
          valueChanges: valueSubject.asObservable(),
        } as AbstractControl<any, any>;
        spyOnProperty(component, 'countControl').and.returnValue(countControl);
        spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl);
        spyOnProperty(component.addAssemblyForm, 'invalid').and.returnValue(false);

        component.annotationGroupId = testCase.annotationGroupId;
        component.estimateLineItem = {
          id: null,
          estimateId: '1',
          itemId: '1',
          itemDescription: 'Test description',
          isAssembly: true,
          children: [
            <any>{
              quantity: 1,
            },
          ],
        } as EstimateLineItem;
        component.currentAnnotation = {
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          annotations: [],
        } as AnnotationGroup;

        component.onCommitButtonClicked();

        expect(stateService.initializeGraphicalTakeoffStateForSaga).not.toHaveBeenCalled();
        expect(estimateTakeoffFacade.initializeStateForSagaTakeoff).not.toHaveBeenCalled();
      });
    });
  });
});
