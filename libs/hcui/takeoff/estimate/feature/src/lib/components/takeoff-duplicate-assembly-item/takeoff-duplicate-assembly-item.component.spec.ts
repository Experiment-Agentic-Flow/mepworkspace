import { Component, forwardRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LengthCountAssemblyComponent, PricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { DrawingSelectionComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AssemblyCalculationService, EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffItemBasicDetailComponent } from '@hcworkspace/takeoff/estimate/ui';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Subject, of, throwError } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffDuplicateAssemblyItemComponent } from './takeoff-duplicate-assembly-item.component';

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

describe('TakeoffDuplicateAssemblyItemComponent', () => {
  let component: TakeoffDuplicateAssemblyItemComponent;
  let fixture: ComponentFixture<TakeoffDuplicateAssemblyItemComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(StateService, {
      currencySymbol$: of(undefined),
      wbsNodes$: of([]),
      featureAssemblyItemsEnhancements$: of(false),
    });
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      calculateLengthCountAssemblyPriceLabor() {
        return EMPTY;
      },
    });
    const assemblyTakeoffServiceStub = MockService(AssemblyTakeoffService, {
      getAssemblyContents() {
        return of([]);
      },
    });
    const assemblyCalculationServiceStub = MockService(AssemblyCalculationService);
    const toastServiceStub: ToastService = <any>{
      error() {},
      success() {},
    };
    const takeoffWbsBuilderServiceStub = MockService(TakeoffWbsBuilderService, {
      setWbsPropertiesForLineItem: () => {},
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      duplicateAssembly() {},
      isLineItemDuplicated$: EMPTY,
      isLineItemError$: EMPTY,
    });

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
        TakeoffDuplicateAssemblyItemComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(TakeoffItemBasicDetailComponent),
        MockComponent(PricingLaborComponent),
        MockComponent(DrawingSelectionComponent),
        MockDirective(ClearButtonDirective),
        MockComponent(WbsExtendedSelectionComponent),
        MockLengthCountComponent,
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TakeoffWbsBuilderService, useFactory: () => takeoffWbsBuilderServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: AssemblyCalculationService, useFactory: () => assemblyCalculationServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
    component = fixture.componentInstance;
    component.duplicateItem = {} as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  //TODO: HON-19478
  xit('should have a translated title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('estimateTakeoffFeature.duplicateAssembly.duplicateAssemblyItem', undefined, 'en')
      .and.returnValue('translated-title');

    const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
    component = fixture.componentInstance;
    component.duplicateItem = {} as any;
    component.isOpen = true;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#duplicateAssemblyTitle'))
      .nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });

  it('should notify that the panel is open when the component is initialized', () => {
    let spy = spyOn(component.isOpenChange, 'emit');

    component.ngOnInit();

    expect(spy).toHaveBeenCalledOnceWith(true);
  });

  describe('Panel visibility', () => {
    let sliderPanel: SliderPanelComponent;
    let fixture: ComponentFixture<TakeoffDuplicateAssemblyItemComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();
      sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent)).injector.get(SliderPanelComponent);
    });

    it('should show the panel when input configured as open', () => {
      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;

      expect(sliderPanel.isOpen).toBeTruthy();
    });

    it('should close the panel when input configured as NOT open', () => {
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);

      expect(sliderPanel.isOpen).toBeFalsy();
    });

    it('should close the panel when slider panel close icon is clicked', () => {
      const component = fixture.componentInstance;
      sliderPanel.close.emit();

      expect(component.isOpen).toBeFalsy();
    });

    it('should emit that the panel open state has changed', () => {
      const component = fixture.componentInstance;
      spyOn(component.isOpenChange, 'emit');

      sliderPanel.close.emit();

      expect(component.isOpenChange.emit).toHaveBeenCalled();
    });
  });

  describe('Basic details', () => {
    it('should display the basic details of the item being duplicated', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.isOpen = true;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
      };
      fixture.componentInstance.ngOnChanges({
        duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
      });
      fixture.detectChanges();

      const basicDetailsComponent = fixture.debugElement.query(By.directive(TakeoffItemBasicDetailComponent))
        .componentInstance as TakeoffItemBasicDetailComponent;

      expect(basicDetailsComponent.itemDetails.description).toEqual('description');
      expect(basicDetailsComponent.itemDetails.catalogNumber).toEqual('catalog-number');
      expect(basicDetailsComponent.itemDetails.size).toEqual('size');
      expect(basicDetailsComponent.showOnlyItemDescription).toEqual(true);
    });
  });

  describe('Assembly contents', () => {
    it('should call getAssemblyContents using estimateId and lineItemId if the selected line item has no children', () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        assemblyCount: 2,
        assemblyLength: 0,
      };
      component.isOpen = true;
      const spygetAssemblyContents = spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(of([]));

      fixture.componentInstance.ngOnChanges({
        duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
      });
      fixture.detectChanges();

      expect(spygetAssemblyContents).toHaveBeenCalledWith('estimateId', 'id');
    });

    [
      {
        assemblyLength: 1,
        assemblyCount: 1,
        assemblyType: AssemblyType.LengthAndCount,
        children: [
          {
            estimateId: 'estimateId',
            id: 'id1',
            quantity: 3,
            measureType: ItemMeasureType.Length,
          },
          {
            estimateId: 'estimateId',
            id: 'id2',
            quantity: 4,
            measureType: ItemMeasureType.Count,
          },
        ],
      },
      {
        assemblyLength: 3,
        assemblyType: AssemblyType.Length,
        children: [
          {
            estimateId: 'estimateId',
            id: 'id1',
            quantity: 3,
            measureType: ItemMeasureType.Length,
          },
          {
            estimateId: 'estimateId',
            id: 'id2',
            quantity: 6,
            measureType: ItemMeasureType.Length,
          },
        ],
      },
      {
        assemblyCount: 4,
        assemblyType: AssemblyType.Count,
        children: [
          {
            estimateId: 'estimateId',
            id: 'id1',
            quantity: 4,
            measureType: ItemMeasureType.Count,
          },
          {
            estimateId: 'estimateId',
            id: 'id2',
            quantity: 8,
            measureType: ItemMeasureType.Count,
          },
        ],
      },
    ].forEach((testCase) => {
      it('should update duplicating line item children with assembly contents', () => {
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
        component = fixture.componentInstance;
        component.duplicateItem = <any>{
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          isAssembly: true,
          estimateId: 'estimateId',
          id: 'id',
          assemblyType: testCase.assemblyType,
          assemblyLength: testCase.assemblyLength,
          assemblyCount: testCase.assemblyCount,
        };
        component.isOpen = true;
        const assemblyContents = testCase.children as any;
        spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(of(assemblyContents));

        fixture.componentInstance.ngOnChanges({
          duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
        });
        fixture.detectChanges();

        expect(component.duplicateItem.children).toEqual(assemblyContents);
      });
    });

    [
      {
        assemblyLength: 1,
        assemblyCount: 1,
        assemblyType: AssemblyType.LengthAndCount,
        children: [
          {
            estimateId: 'estimateId',
            id: 'id1',
            quantity: 3,
            assemblyProperties:{
              calculationBase: CalculationBaseType.Length,
            }
          },
          {
            estimateId: 'estimateId',
            id: 'id2',
            quantity: 4,
            assemblyProperties:{
              calculationBase: CalculationBaseType.Count,
            }
          },
        ],
      },
      {
        assemblyLength: 3,
        assemblyType: AssemblyType.Length,
        children: [
          {
            estimateId: 'estimateId',
            id: 'id1',
            quantity: 3,
            assemblyProperties:{
              calculationBase: CalculationBaseType.Length,
            }
          },
          {
            estimateId: 'estimateId',
            id: 'id2',
            quantity: 6,
            assemblyProperties:{
              calculationBase: CalculationBaseType.Length,
            }
          },
        ],
      },
      {
        assemblyCount: 4,
        assemblyType: AssemblyType.Count,
        children: [
          {
            estimateId: 'estimateId',
            id: 'id1',
            quantity: 4,
            assemblyProperties:{
              calculationBase: CalculationBaseType.Count,
            }
          },
          {
            estimateId: 'estimateId',
            id: 'id2',
            quantity: 8,
            assemblyProperties:{
              calculationBase: CalculationBaseType.Count,
            }
          },
        ],
      },
    ].forEach((testCase) => {
      it('should update duplicating line item children with assembly contents - assemblyItemsEnhancementsEnabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureAssemblyItemsEnhancements$ = of(true);
        const assemblyCalculationService = TestBed.inject(AssemblyCalculationService);
        spyOn(assemblyCalculationService, 'getCalculationBase').and.callFake((item) => item.assemblyProperties.calculationBase);
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
        component = fixture.componentInstance;
        component.duplicateItem = <any>{
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          isAssembly: true,
          estimateId: 'estimateId',
          id: 'id',
          assemblyType: testCase.assemblyType,
          assemblyLength: testCase.assemblyLength,
          assemblyCount: testCase.assemblyCount,
        };
        component.isOpen = true;
        const assemblyContents = testCase.children as any;
        spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(of(assemblyContents));

        fixture.componentInstance.ngOnChanges({
          duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
        });
        fixture.detectChanges();

        expect(component.duplicateItem.children).toEqual(assemblyContents);
      });
    });

    it('should update duplicating line item assembly type and assembly count quantity when selecting old assembly', () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        quantity: 5,
      };
      component.isOpen = true;

      const assemblyContents = [
        {
          estimateId: 'estimateId',
          id: 'id1',
          quantity: 3,
          measureType: ItemMeasureType.Length,
        },
        {
          estimateId: 'estimateId',
          id: 'id2',
          quantity: 6,
          measureType: ItemMeasureType.Count,
        },
      ] as any;
      spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(of(assemblyContents));

      fixture.componentInstance.ngOnChanges({
        duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
      });
      fixture.detectChanges();

      component.duplicateItem.children.forEach((item) => {
        expect(item.measureType).toEqual(ItemMeasureType.Count);
      });
      expect(component.duplicateItem.assemblyType).toEqual(AssemblyType.Count);
      expect(component.duplicateItem.assemblyCount).toEqual(component.duplicateItem.quantity);
    });

    it('should update duplicating line item assembly type and assembly count quantity when selecting old assembly - assemblyItemsEnhancementsEnabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureAssemblyItemsEnhancements$ = of(true);
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const assemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      spyOn(assemblyCalculationService, 'getCalculationBase').and.callFake((item) => item.assemblyProperties.calculationBase);

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        quantity: 5,
      };
      component.isOpen = true;

      const assemblyContents = [
        {
          estimateId: 'estimateId',
          id: 'id1',
          quantity: 3,
          assemblyProperties:{
            calculationBase: CalculationBaseType.Length,
          }
        },
        {
          estimateId: 'estimateId',
          id: 'id2',
          quantity: 6,
          assemblyProperties:{
            calculationBase: CalculationBaseType.Count,
          }
        },
      ] as any;
      spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(of(assemblyContents));

      fixture.componentInstance.ngOnChanges({
        duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
      });
      fixture.detectChanges();

      expect(component.duplicateItem.children[0].assemblyProperties.calculationBase).toEqual(CalculationBaseType.Length);
      expect(component.duplicateItem.children[1].assemblyProperties.calculationBase).toEqual(CalculationBaseType.Count);
      expect(component.duplicateItem.assemblyType).toEqual(AssemblyType.Count);
      expect(component.duplicateItem.assemblyCount).toEqual(component.duplicateItem.quantity);
    });

    it('should display a localized error message when failed to fetch details', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <EstimateLineItem>{
        priceTotal: 4,
        unitPrice: 4,
        labor: 2,
        laborTotal: 2,
        quantity: 5,
        isAssembly: true,
      };
      fixture.detectChanges();

      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const errorMessage = { message: 'Server error' };
      assemblyTakeoffService.getAssemblyContents = jasmine
        .createSpy('getAssemblyContents')
        .and.returnValue(throwError(errorMessage));

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoffFeature.duplicateAssembly.assemblyDetailsRetrievalError')
        .and.returnValue('Assembly details retrieval failed');
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('Assembly details retrieval failed');
    });

    it('should hide the loader when failed to fetch details', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <EstimateLineItem>{
        priceTotal: 4,
        unitPrice: 4,
        labor: 2,
        laborTotal: 2,
        quantity: 5,
        isAssembly: true,
      };

      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const errorMessage = { message: 'Server error' };
      assemblyTakeoffService.getAssemblyContents = jasmine
        .createSpy('getAssemblyContents')
        .and.returnValue(throwError(errorMessage));

      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      expect(component.showBusy).toBeFalsy();
    });
  });

  describe('Assembly price labor calculation', () => {
    it('should NOT be called if duplicating assembly details fetching failed', () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <EstimateLineItem>{
        priceTotal: 4,
        unitPrice: 4,
        labor: 2,
        laborTotal: 2,
        quantity: 5,
        isAssembly: true,
      };
      fixture.detectChanges();

      const errorMessage = { message: 'Server error' };
      assemblyTakeoffService.getAssemblyContents = jasmine
        .createSpy('getAssemblyContents')
        .and.returnValue(throwError(errorMessage));

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      fixture.detectChanges();

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
    });

    it('should display a localized error message when calculation failed', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <EstimateLineItem>{
        priceTotal: 4,
        unitPrice: 4,
        labor: 2,
        laborTotal: 2,
        quantity: 5,
        isAssembly: true,
        children: [{}, {}],
      };
      fixture.detectChanges();

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: 'Server error' };
      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(throwError(errorMessage));

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoffFeature.duplicateAssembly.assemblyPriceLaborCalculationError')
        .and.returnValue('Assembly Price Labor Calculation Error');

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('Assembly Price Labor Calculation Error');
    });

    [
      {
        assemblyLength: 2,
        assemblyCount: 1,
        expectedLengthValue: 6,
        expectedCountValue: 4,
      },
      {
        assemblyLength: 3,
        expectedLengthValue: 4,
      },
      {
        assemblyCount: 4,
        expectedCountValue: 1,
      },
    ].forEach((testCase) => {
      it('should be called on length/count change when an assembly is being duplicated', () => {
        const estimateItemService = TestBed.inject(EstimateLineItemService);
        const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
        component = fixture.componentInstance;
        component.duplicateItem = <EstimateLineItem>{
          priceTotal: 4,
          unitPrice: 4,
          labor: 2,
          laborTotal: 2,
          assemblyLength: testCase.assemblyLength,
          assemblyCount: testCase.assemblyCount,
          isAssembly: true,
          children: [{}, {}],
        };
        fixture.detectChanges();

        estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
          .createSpy('calculateLengthCountAssemblyPriceLabor')
          .and.returnValue(of({ unitPrice: 1, totalPrice: 1, unitLabor: 1, totalLabor: 1 }));
        fixture.detectChanges();

        component.onLengthEdited(testCase.expectedLengthValue);
        component.onCountEdited(testCase.expectedCountValue);
        fixture.detectChanges();

        expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
          jasmine.objectContaining({
            priceTotal: 1,
            unitPrice: 1,
            labor: 1,
            laborTotal: 1,
            isAssembly: true,
            children: [{}, {}],
          })
        );
        expect(component.duplicateItem.assemblyLength).toEqual(testCase.expectedLengthValue);
        expect(component.duplicateItem.assemblyCount).toEqual(testCase.expectedCountValue);
      });
    });
  });

  describe('Price / labor details', () => {
    it('should display the price labor details of the item being duplicated', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.isOpen = true;
      component.duplicateItem = <any>{
        unitPrice: 1,
        priceTotal: 2,
        labor: 3,
        laborTotal: 4,
        assemblyCount: 1,
        assemblyLength: 2,
      };
      fixture.detectChanges();
      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({ unitPrice: 1, totalPrice: 2, unitLabor: 3, totalLabor: 4 }));
      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      const priceLaborComponent = fixture.debugElement.query(By.directive(PricingLaborComponent))
        .componentInstance as PricingLaborComponent;
      expect(priceLaborComponent.priceLaborQuantity.price.price).toEqual(1);
      expect(priceLaborComponent.priceLaborQuantity.price.totalPrice).toEqual(2);
      expect(priceLaborComponent.priceLaborQuantity.labor.labor).toEqual(3);
      expect(priceLaborComponent.priceLaborQuantity.labor.totalLabor).toEqual(4);
    });

    it('should display correct currency for the price labor details', () => {
      const stateService = TestBed.inject(StateService);
      stateService.currencySymbol$ = of('$');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const priceLaborComponent = fixture.debugElement.query(By.directive(PricingLaborComponent))
        .componentInstance as PricingLaborComponent;

      expect(priceLaborComponent.currencySymbol).toEqual('$');
    });
  });

  describe('Duplicate button', () => {
    it('should display a duplicate button with translated text', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoffFeature.duplicateAssembly.duplicate', undefined, 'en')
        .and.returnValue('translated-duplicate-button-text');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const duplicateButton = fixture.debugElement.query(By.css('#duplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(duplicateButton.textContent).toContain('translated-duplicate-button-text');
    });

    it('duplicate button should be disabled if form is disabled', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{};
      fixture.detectChanges();

      component.isFormDisabled = true;

      const duplicateButton = fixture.debugElement.query(By.css('#duplicateTakeoffButton')).nativeElement;

      expect(duplicateButton.disabled).toBeTruthy();
    });

    it('duplicate button should be disabled when the count value is cleared for count assembly items', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{ assemblyType: AssemblyType.Count };
      const valueSubject = new Subject<any>();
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

      const duplicateButton = fixture.debugElement.query(By.css('#duplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(duplicateButton.disabled).toBeTruthy();
    });

    it('duplicate button should be disabled when the length value is cleared for length assembly items', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{ assemblyType: AssemblyType.Length };
      const valueSubject = new Subject<any>();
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

      const duplicateButton = fixture.debugElement.query(By.css('#duplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(duplicateButton.disabled).toBeTruthy();
    });

    it('duplicate button should be disabled when the length and count values are cleared for length count assembly items', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{ assemblyType: AssemblyType.LengthAndCount };
      const valueSubject = new Subject<any>();
      const lengthControl = {
        value: 2,
        invalid: true,
        valueChanges: valueSubject,
      };
      const countControl = {
        value: 2,
        invalid: true,
        valueChanges: valueSubject,
      };
      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      fixture.detectChanges();

      lengthControl.invalid = true;
      lengthControl.value = null; // value when cleared
      lengthControl.valueChanges.next(null);
      fixture.detectChanges();

      const duplicateButton = fixture.debugElement.query(By.css('#duplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(duplicateButton.disabled).toBeTruthy();
    });

    it('duplicate button should be enabled when the count and length has values', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{ assemblyType: AssemblyType.LengthAndCount };
      const valueSubject = new Subject<any>();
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

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      countControl.valueChanges.next(2);
      lengthControl.valueChanges.next(2);

      fixture.detectChanges();

      const duplicateButton = fixture.debugElement.query(By.css('#duplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(duplicateButton.disabled).toBeFalsy();
    });

    it('should call duplicateAssembly on duplicate button click', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{};
      const countControl = {
        value: 2,
        invalid: false,
      };
      const lengthControl = {
        value: 2,
        invalid: false,
      };

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      fixture.detectChanges();

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(estimateTakeoffFacade.duplicateAssembly).toHaveBeenCalled();
    });

    it('should set the assembly properties and close the slider panel when success', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemDuplicated$ = of(true);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        children: [{}, {}],
      };
      component.isFormDisabled = false;

      const valueSubject = new Subject<any>();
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

      const sliderOpenSpy = spyOn(component.isOpenChange, 'emit');
      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);
      spyOn(component.duplicationSuccess, 'emit');

      const workBreakdownsGroup = {
        WorkBreakdown2: {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
      };
      component.duplicateAuditTrailForm = new FormBuilder().group({
        workBreakdowns: workBreakdownsGroup,
      });
      component.onCountEdited(2);
      component.onLengthEdited(7);
      fixture.detectChanges();

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(component.isFormDisabled).toBe(false);
      expect(component.duplicateItem.origin).toEqual(Origin.Manual);
      expect(component.duplicateItem.assemblyCount).toEqual(component.countQuantity);
      expect(component.duplicateItem.assemblyLength).toEqual(component.lengthQuantity);

      expect(estimateTakeoffFacade.duplicateAssembly).toHaveBeenCalledTimes(1);
      expect(estimateTakeoffFacade.duplicateAssembly).toHaveBeenCalledWith(component.duplicateItem);
      expect(component.duplicationSuccess.emit).toHaveBeenCalled();
      expect(sliderOpenSpy).toHaveBeenCalledWith(false);
    });

    it('should display toast error, close panel and stop spinner when an error happens during duplicate', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemDuplicated$ = of(false);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoffFeature.duplicateAssembly.failedDuplicate', { itemDescription: 'description' } as any)
        .and.returnValue('Duplication failed');

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        estimateId: 'estimateId',
        children: [undefined],
      };

      const valueSubject = new Subject<any>();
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

      const sliderOpenSpy = spyOn(component.isOpenChange, 'emit');
      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(component.showBusy).toBe(false);
      expect(component.isOpen).toBeFalsy();
      expect(sliderOpenSpy).toHaveBeenCalledWith(false);
      expect(estimateTakeoffFacade.duplicateAssembly).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Duplication failed');
    });

    it('should update the id, annotationGroupId and origin of duplicating object before duplicating', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        origin: Origin.Model3D,
      };

      Guid.create = jasmine.createSpy('create').and.returnValue('new id');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(component.duplicateItem.annotationGroupId).toBeNull();
      expect(component.duplicateItem.id).toEqual('new id');
      expect(component.duplicateItem.origin).toEqual(Origin.Manual);
    });

    it('should initialize Wbs fields, set the children id with a GUID and annotationGroupId with null before duplicating', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      Guid.create = jasmine.createSpy('create').and.returnValue('new id');

      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsMockData = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const assemblyContents = [
        {
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          isAssembly: false,
          estimateId: 'estimateId',
          id: 'id1',
        },
      ] as any;

      const stateService = TestBed.inject(StateService);
      stateService.wbsNodes$ = of(wbsMockData);

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        origin: Origin.Model3D,
        children: assemblyContents,
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };
      component.duplicateAuditTrailForm = new FormBuilder().group({
        workBreakdowns: component.duplicateItem.wbsMetadata,
      });
      const valueSubject = new Subject<any>();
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

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(component.duplicateItem.children).toEqual(assemblyContents);
      expect(component.duplicateItem.children[0].id).toEqual('new id');
      expect(component.duplicateItem.children[0].annotationGroupId).toBeNull();
      expect(component.duplicateItem.children[0].wbsMetadata).toEqual({});
      expect(component.duplicateItem.children[0].workBreakdown1).toBeNull();
      expect(component.duplicateItem.children[0].workBreakdown2).toBeNull();
      expect(component.duplicateItem.children[0].workBreakdown3).toBeNull();
      expect(component.duplicateItem.children[0].workBreakdown4).toBeNull();
    });

    it('should not submit form if line item have errors', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = of(false);
      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        origin: Origin.Model3D,
        children: [{}, {}],
        wbsMetadata: {},
      };
      const valueSubject = new Subject<any>();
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
      component.duplicateAuditTrailForm = new FormBuilder().group({
        workBreakdowns: <any>{},
      });

      spyOnProperty(component, 'countControl').and.returnValue(countControl as any);
      spyOnProperty(component, 'lengthControl').and.returnValue(lengthControl as any);

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(component.isOpen).toBeFalsy();
      expect(component.showBusy).toBeFalsy();
      expect(estimateTakeoffFacade.duplicateAssembly).toHaveBeenCalledTimes(1);
    });
  });

  describe('Cancel button', () => {
    it('should be displayed with translated text', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoffFeature.duplicateAssembly.cancel', undefined, 'en')
        .and.returnValue('translated-cancel-button-text');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelDuplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(cancelButton.textContent).toContain('translated-cancel-button-text');
    });

    it('should close the panel when clicked', () => {
      component.isOpen = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelDuplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      cancelButton.click();
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);

      expect(sliderPanel.isOpen).toBeFalsy();
    });

    it('should emit the panel was closed when clicked', () => {
      component.isOpen = true;
      component.isOpenChange.emit = jasmine.createSpy('emit');
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelDuplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      cancelButton.click();
      fixture.detectChanges();

      expect(component.isOpenChange.emit).toHaveBeenCalledWith(false);
    });

    it('should close the slider when the cancel button is clicked', () => {
      component.isOpen = true;
      fixture.detectChanges();

      component.onCancelButtonClicked();

      expect(component.isOpen).toBeFalsy();
    });
  });

  describe('Drawing', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoffFeature.duplicateAssembly.drawing', undefined, 'en')
        .and.returnValue('translated-drawing');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;

      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const quantityLabel = fixture.debugElement.query(By.css('#duplicateItemDrawingLabel'))
        .nativeElement as HTMLLabelElement;

      expect(quantityLabel.innerText).toContain('translated-drawing');
    });

    it('should set selectedDrawingId from duplicateItem', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();
      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);

      expect(drawingSelection.selectedDrawingId).toEqual('1243');
    });

    it('should be disabled for a non graphical estimates', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();
      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);

      expect(drawingSelection.isDisabled).toBeTruthy();
    });

    it('should be enabled for graphical estimates', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      component.isDrawingSelectionEnabled = true;
      fixture.detectChanges();
      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);

      expect(drawingSelection.isDisabled).toBeFalsy();
    });

    it('should set drawingId of duplicate item and its children when selection changes', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243', children: [{}, {}] } as any;
      component.isOpen = true;
      component.isDrawingSelectionEnabled = true;
      fixture.detectChanges();

      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);
      drawingSelection.drawingSelectionChanged.emit({ id: 'drawingId', name: 'drawingName' });

      expect(component.duplicateItem).toEqual(
        jasmine.objectContaining({
          drawingId: 'drawingId',
          children: [{ drawingId: 'drawingId' }, { drawingId: 'drawingId' }],
        })
      );
    });
  });

  describe('itemChange$', () => {
    it('should fetch assembly contents if it is not already fetched while duplicating', () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      component = fixture.componentInstance;
      component.duplicateItem = {
        estimateId: 'estimateId',
        id: 'id',
        quantity: 1,
        drawingId: '1243',
        isAssembly: true,
      } as any;
      const spygetAssemblyContents = spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(of([]));

      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      expect(spygetAssemblyContents).toHaveBeenCalledWith('estimateId', 'id');
    });

    it('should NOT fetch assembly contents if it is already fetched', () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      component = fixture.componentInstance;
      component.duplicateItem = {
        estimateId: 'estimateId',
        id: 'id',
        quantity: 1,
        drawingId: '1243',
        isAssembly: true,
        children: [{}],
      } as any;
      const spygetAssemblyContents = spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(of([]));

      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      expect(spygetAssemblyContents).not.toHaveBeenCalled();
    });

    it('should calculate price and labour while duplicating an assembly', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      component = fixture.componentInstance;
      component.duplicateItem = {
        estimateId: 'estimateId',
        id: 'id',
        assemblyLength: 1,
        assemblyCount: 2,
        drawingId: '1243',
        isAssembly: true,
        children: [{}],
      } as any;
      estimateLineItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      expect(estimateLineItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        jasmine.objectContaining({
          estimateId: 'estimateId',
          id: 'id',
          assemblyLength: 1,
          assemblyCount: 2,
          drawingId: '1243',
          isAssembly: true,
          children: [{}],
        })
      );
    });
  });

  describe('workbreakdowns details and wbsMetadata', () => {
    it('should set selected items', () => {
      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsMockData = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const expectedSelectedKeys = ['12', '13'];

      const stateService = TestBed.inject(StateService);
      stateService.wbsNodes$ = of(wbsMockData);
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);

      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };

      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      expect(component.selectedKeys).toEqual(expectedSelectedKeys);
    });

    it('should not set selectedItem when wbsMetadata is empty', () => {
      const wbsMockData = <any>[
        {
          id: 'id1',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
        {
          id: 'id2',
          nodeName: 'Level 1',
          treeId: 'wbs_1',
          treeName: 'workbreakdown3',
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.wbsNodes$ = of(wbsMockData);
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243', wbsMetadata: {} } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const wbsSelectionComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(wbsSelectionComponent.selectedKeys).toEqual([]);
    });

    it('should set the workbreakdowns when duplicateButton is pressed', () => {
      const customerNodes = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const workBreakdown2 = <WbsNodeExtended>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
        isSelected: true,
      };
      const workBreakdown3 = <WbsNodeExtended>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
        isSelected: true,
      };

      const stateService = TestBed.inject(StateService);
      stateService.wbsNodes$ = of(customerNodes);

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.isOpen = true;

      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };

      const valueSubject = new Subject<any>();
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
      fixture.detectChanges();

      //initially the original line item has only one tag set
      const formGroup: FormGroup = component.duplicateAuditTrailForm.controls['workBreakdowns'] as FormGroup;
      formGroup.setControl('WorkBreakdown3', new FormControl(workBreakdown3));

      Guid.create = jasmine.createSpy('create').and.returnValue('new id');

      //user adds a new tag for workBreakdown2
      formGroup.addControl('WorkBreakdown2', new FormControl(workBreakdown2));

      const expectedWbsNodes = [workBreakdown3, workBreakdown2];
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          annotationGroupId: null,
          id: 'new id',
          origin: Origin.Manual,
          workBreakdown2: null,
          workBreakdown3: null,
          wbsMetadata: {},
          workBreakdown4: null,
          workBreakdown1: null,
        }),
        jasmine.objectContaining(expectedWbsNodes)
      );
      expect(estimateTakeoffFacade.duplicateAssembly).toHaveBeenCalled();
    });

    it('should call setWbsPropertiesForLineItem with selected wbs before duplicating', () => {
      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsMockData = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.wbsNodes$ = of(wbsMockData);

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.duplicateAssembly = jasmine.createSpy('duplicateAssembly');

      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        origin: Origin.Model3D,
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };
      const valueSubject = new Subject<any>();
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
      fixture.detectChanges();

      //initially the original line item has only one tag set
      const formGroup: FormGroup = component.duplicateAuditTrailForm.controls['workBreakdowns'] as FormGroup;
      formGroup.setControl('WorkBreakdown3', new FormControl(workBreakdown3));

      Guid.create = jasmine.createSpy('create').and.returnValue('new id');
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      formGroup.addControl('WorkBreakdown2', new FormControl(workBreakdown2));

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      const expectedWbsNodes = [workBreakdown3, workBreakdown2];

      expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          annotationGroupId: null,
          id: 'new id',
          origin: Origin.Manual,
          workBreakdown2: null,
          workBreakdown3: null,
          wbsMetadata: {},
          workBreakdown4: null,
          workBreakdown1: null,
        }),
        jasmine.objectContaining(expectedWbsNodes)
      );
    });
  });

  describe('onCountEdited & onLengthEdited', () => {
    it('should set the current length value and the new count value on duplicate item', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      const expectedLengthValue = 5;
      component.duplicateItem = <any>{
        isAssembly: true,
        assemblyLength: expectedLengthValue,
        assemblyType: AssemblyType.LengthAndCount,
      };
      fixture.detectChanges();

      const countValueReceived = 3;
      component.onCountEdited(countValueReceived);
      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      const result = [];
      component.itemChange$.subscribe((res) => result.push(res));

      expect(result[0]).toBeDefined();
      expect(result[0].assemblyCount).toEqual(countValueReceived);
      expect(result[0].assemblyLength).toEqual(expectedLengthValue);
    });

    it('should set the current count value and the new length value on duplicate item', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateAssemblyItemComponent);
      const component = fixture.componentInstance;
      const expectedCountValue = 7;
      component.duplicateItem = <any>{
        isAssembly: true,
        assemblyCount: expectedCountValue,
        assemblyType: AssemblyType.LengthAndCount,
      };
      fixture.detectChanges();

      const lengthValueReceived = 2;
      component.onLengthEdited(lengthValueReceived);
      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      const result = [];
      component.itemChange$.subscribe((res) => result.push(res));

      expect(result[0]).toBeDefined();
      expect(result[0].assemblyCount).toEqual(expectedCountValue);
      expect(result[0].assemblyLength).toEqual(lengthValueReceived);
    });
  });
});
