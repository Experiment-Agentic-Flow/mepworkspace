import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog, EstimateLineItem, ItemMeasureType, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { ItemQuantityComponent } from '@hcworkspace/hcui/shared/ui';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffAddCustomItemComponent } from './takeoff-add-custom-item.component';

describe('TakeoffAddCustomItemComponent', () => {
  let component: TakeoffAddCustomItemComponent;
  let fixture: ComponentFixture<TakeoffAddCustomItemComponent>;

  const mockTxtItemDescription = {
    nativeElement: {
      focus: () => {},
    },
  };

  const mockItemCatalogDescriptionComponent = {
    txtItemDescription: '',
  };

  const mockItemDetailsComponent = {
    setSizeFieldsDisabled() {},
  };

  const mockItemQuantityComponent = <any>{
    clearQuantityInput() {},
    resetForm() {},
    quantityForm: {
      get valid() {
        return false;
      },
      reset() {},
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        TakeoffAddCustomItemComponent,
        MockComponent(SliderPanelComponent),
        MockComponent(ItemQuantityComponent),
      ],
      imports: [ReactiveFormsModule, TranslocoTestingModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    component.isFormSubmitted = false;
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.itemCatalogDescription.txtItemDescription = mockTxtItemDescription;

    fixture.detectChanges();
    component.itemQuantity = mockItemQuantityComponent;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('OnInit', () => {
    it('measureTypeChanged should be called and set to count', () => {
      const measureTypeChangedSpy = spyOn(component.measureTypeChanged, 'emit');
      component.ngOnInit();
      expect(measureTypeChangedSpy).toHaveBeenCalledWith('count');
    });

    it('should add workBreakdowns control on itemForm when isFeatureProWbsEnabled is true', () => {
      component.isFeatureProWbsEnabled = true;
      component.ngOnInit();

      expect(component.itemForm.controls.workBreakdowns).toBeDefined();
    });

    it('should add workBreakdown control on itemForm when isFeatureProWbsEnabled is false', () => {
      component.isFeatureProWbsEnabled = false;
      component.ngOnInit();

      expect(component.itemForm.controls.workBreakdown).toBeDefined();
    });
  });

  it('measure type should default to count', () => {
    expect(component.itemForm.get('measureType').value).toEqual('count');
  });

  it('should emit measureTypeChanged when onMeasureTypeChanged is called', () => {
    const measureSpy = spyOn(component.measureTypeChanged, 'emit');

    component.onMeasureTypeChanged('test');

    expect(measureSpy).toHaveBeenCalledWith('test');
  });

  it('should call clearForm onOpen', () => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;
    component.isFormSubmitted = false;
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;

    fixture.detectChanges();

    const clearSpy = spyOn(component, 'clearForm').and.callFake(() => {});

    component.onOpen();

    expect(clearSpy).toHaveBeenCalled();
  });

  it('should create a form object ', () => {
    component.itemForm = component.createFormObject();
    expect(component.itemForm).toBeDefined();
  });

  it('onFormSubmit() should emit an event with the estimateLineItem object and wbs node when form is valid and isFeatureProWbsEnabled is false', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.selectedEstimateId = '1234';
    component.isFeatureProWbsEnabled = false;

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: component.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      material: 'materialTest',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceTotal: undefined,
      sizeString: '2x10x100',
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };
    spyOn(component, 'mapToEstimateItem').and.returnValue(expectedItem);

    const expectedNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer,
      material: expectedItem.material,
      measureType: expectedItem.measureType,
      workBreakdown: expectedNode,
    });

    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(onFormSubmitEventSpy).toHaveBeenCalledWith({ estimateItem: expectedItem, nodes: [expectedNode] });
    expect(component.mapToEstimateItem).toHaveBeenCalled();
  });

  it('onFormSubmit() should emit an event with the estimateLineItem object and wbs nodes when form is valid, workBreakdowns group have values and isFeatureProWbsEnabled is true', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.selectedEstimateId = '1234';
    component.isFeatureProWbsEnabled = true;

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: component.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      material: 'materialTest',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceTotal: undefined,
      sizeString: '2x10x100',
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };
    spyOn(component, 'mapToEstimateItem').and.returnValue(expectedItem);

    const expectedWbsNodeList = [
      {
        id: '12',
        treeId: 'tr12',
        nodeName: 'node1_test',
        forestId: 'forest_test',
      },
      {
        id: '13',
        treeId: 'tr13',
        nodeName: 'node2_test',
        forestId: 'forest_test',
      },
    ];

    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer,
      material: expectedItem.material,
      measureType: expectedItem.measureType,
      workBreakdowns: {
        WorkBreakdown2: expectedWbsNodeList[0],
        WorkBreakdown3: expectedWbsNodeList[1],
      },
    });

    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(onFormSubmitEventSpy).toHaveBeenCalledWith({ estimateItem: expectedItem, nodes: expectedWbsNodeList });
    expect(component.mapToEstimateItem).toHaveBeenCalled();
  });

  it('onFormSubmit() should emit an event with the estimateLineItem object and an empty wbs node list when form is valid, workBreakdowns group does not have values and isFeatureProWbsEnabled is true', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.selectedEstimateId = '1234';
    component.isFeatureProWbsEnabled = true;

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: component.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      material: 'materialTest',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceTotal: undefined,
      sizeString: '2x10x100',
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };
    spyOn(component, 'mapToEstimateItem').and.returnValue(expectedItem);

    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer,
      material: expectedItem.material,
      measureType: expectedItem.measureType,
      workBreakdowns: null,
    });

    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(onFormSubmitEventSpy).toHaveBeenCalledWith({ estimateItem: expectedItem, nodes: [] });
    expect(component.mapToEstimateItem).toHaveBeenCalled();
  });

  it('should map the formGroup object to EstimateLineItem when mapToEstimateItem is called', () => {
    component.selectedEstimateId = '1234';

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: component.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      material: 'materialTest',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceTotal: undefined,
      sizeString: '2x10x100',
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };

    const expectedNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer,
      measureType: expectedItem.measureType,
      material: expectedItem.material,
      workBreakdown: expectedNode,
    });
    const result = component.mapToEstimateItem();
    expect(result).toEqual(expectedItem);
  });

  it('onFormSubmit() should not emit an event with the estimateLineItem object when form is invalid', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.itemForm = component.createFormObject();

    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(onFormSubmitEventSpy).not.toHaveBeenCalled();
  });

  it('onFormSubmit() should not emit an event when the quantity component is invalid', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.selectedEstimateId = '1234';

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: component.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      material: 'materialTest',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceTotal: undefined,
      sizeString: '2x10x100',
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };
    spyOn(component, 'mapToEstimateItem').and.returnValue(expectedItem);

    const expectedNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer,
      material: expectedItem.material,
      measureType: expectedItem.measureType,
      workBreakdown: expectedNode,
    });

    component.onFormSubmit();

    expect(onFormSubmitEventSpy).not.toHaveBeenCalled();
  });

  it('clearForm(), onQuantityEdited() and onMeasureTypeChanged() should be called only when isFormSubmitted$ is true', () => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    const clearSpy = spyOn(component, 'clearForm').and.callFake(() => {});
    const quantityEditedSpy = spyOn(component, 'onQuantityEdited');
    const measureTypeSpy = spyOn(component, 'onMeasureTypeChanged');
    component.isFormSubmitted = true;

    component.alive = true;
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.itemCatalogDescription.txtItemDescription = mockTxtItemDescription;

    fixture.detectChanges();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(clearSpy).toHaveBeenCalled();
    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
    expect(measureTypeSpy).toHaveBeenCalledWith(ItemMeasureType.Count);
  });

  it('clearForm() should set isFormSubmitted to false', () => {
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.isFormSubmitted = true;
    component.itemForm = new FormBuilder().group({
      measureType: 'count',
    });
    component.itemCatalogDescription.txtItemDescription = mockTxtItemDescription;

    const formSpy = spyOn(component.itemForm, 'reset');
    component.clearForm();

    fixture.detectChanges();

    expect(component.isFormSubmitted).toBeFalsy();
    expect(formSpy).toHaveBeenCalled();
  });

  it('clearForm() should reset priceLaborQuantity', () => {
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.isFormSubmitted = true;
    component.itemForm = new FormBuilder().group({
      measureType: 'count',
    });
    component.itemCatalogDescription.txtItemDescription = mockTxtItemDescription;
    const expectedPriceLaborQuantity = {
      price: {
        price: 0,
      },
      labor: {
        labor: 0,
      },
      quantity: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };

    const priceLaborSpy = spyOn(component, 'initPriceLaborQuantity');
    component.clearForm();

    fixture.detectChanges();

    expect(component.isFormSubmitted).toBeFalsy();
    expect(priceLaborSpy).toHaveBeenCalled();
    expect(component.priceLaborQuantity).toEqual(expectedPriceLaborQuantity);
  });

  it('clearForm() should reset form and set the default value for workBreakdown with selectedWbsNode', () => {
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.isFormSubmitted = true;
    component.itemForm = new FormBuilder().group({
      workBreakdown: null,
      measureType: 'count',
    });
    component.itemCatalogDescription.txtItemDescription = mockTxtItemDescription;

    const expectedNode: WbsNode = { id: null, treeId: null, nodeName: null, forestId: null };
    component.selectedWbsNode = expectedNode;

    component.clearForm();

    fixture.detectChanges();

    expect(component.itemForm.value.workBreakdown).toEqual(expectedNode);
  });

  it('should add wbs control', () => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;
    component.isFormSubmitted = false;
    fixture.detectChanges();

    expect(component.itemForm.controls.workBreakdown).toBeTruthy();
  });

  it('should update quantity and emit formUpdated on onQuantityEdited()', () => {
    const fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    const component = fixture.componentInstance;
    component.isFormSubmitted = false;
    fixture.detectChanges();

    const price = 0;
    const labor = 0;
    const priceLaborUnit = 1;

    const newQuantity = 2;

    component.onQuantityEdited(newQuantity);

    expect(component.priceLaborQuantity).toBeDefined();
    expect(component.priceLaborQuantity.quantity).toEqual(newQuantity);
    expect(component.priceLaborQuantity.price.price).toEqual(price);
    expect(component.priceLaborQuantity.priceLaborUnit).toEqual(priceLaborUnit);
    expect(component.priceLaborQuantity.labor.labor).toEqual(labor);
  });

  it('onFormSubmit() should create null selected node when workbreakdown is null and isFeatureProWbsEnabled is false', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.selectedEstimateId = '1234';
    component.isFeatureProWbsEnabled = false;

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: component.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      material: 'materialTest',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceTotal: undefined,
      sizeString: '2x10x100',
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };

    const expectedNode: WbsNode = { id: null, treeId: null, nodeName: null, forestId: null };
    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer,
      material: expectedItem.material,
      measureType: expectedItem.measureType,
      workBreakdown: null,
    });

    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(onFormSubmitEventSpy).toHaveBeenCalledWith({ estimateItem: expectedItem, nodes: [expectedNode] });
  });

  it('onFormSubmit() should set selectedWbsNode when isFeatureProWbsEnabled is false', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.selectedEstimateId = '1234';
    component.isFeatureProWbsEnabled = false;

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: component.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      material: 'materialTest',
      netPrice: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceTotal: undefined,
      sizeString: '2x10x100',
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
      measureType: undefined,
    };

    const expectedNode: WbsNode = { id: null, treeId: null, nodeName: null, forestId: null };
    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer,
      material: expectedItem.material,
      workBreakdown: null,
    });

    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onFormSubmit();

    expect(component.selectedWbsNode).toEqual(expectedNode);
    expect(onFormSubmitEventSpy).toHaveBeenCalledWith({ estimateItem: expectedItem, nodes: [expectedNode] });
  });

  it('should set measureType and emit formUpdated and measureTypeChanged event on onMeasureTypeChanged()', () => {
    spyOn(component.formUpdated, 'emit');
    spyOn(component.measureTypeChanged, 'emit');
    spyOn(component, 'mapToEstimateItem').and.returnValue(<any>{ measureType: ItemMeasureType.Count });

    component.itemForm = new FormBuilder().group({
      measureType: '',
    });

    component.onMeasureTypeChanged('count');

    const expected = new FormBuilder().group({
      measureType: ItemMeasureType.Count,
    });

    expect(component.itemForm.get('measureType').value).toEqual('count');
    expect(component.formUpdated.emit).toHaveBeenCalled();
    expect(component.measureTypeChanged.emit).toHaveBeenCalled();
  });

  it('should emit formUpdated with mapped estimateLineItem and customItemQuantityCleared event on onQuantityCleared()', () => {
    spyOn(component.formUpdated, 'emit');
    spyOn(component.customItemQuantityCleared, 'emit');
    spyOn(component, 'mapToEstimateItem');

    component.onQuantityCleared();

    expect(component.formUpdated.emit).toHaveBeenCalled();
    expect(component.customItemQuantityCleared.emit).toHaveBeenCalled();
    expect(component.mapToEstimateItem).toHaveBeenCalled();
  });

  describe('formatSizes', () => {
    using
      .cases([null, null, null, null], ['1', null, null, '1'], ['1', '2', null, '1x2'], ['1', '2', '3', '1x2x3'])
      .it('formatSizes should return the sizes concatenated', (sizeOne, sizeTwo, sizeThree, expectedResult) => {
        const fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
        const component = fixture.componentInstance;

        const result = component.formatSizes(sizeOne, sizeTwo, sizeThree);

        expect(result).toEqual(expectedResult);
      });
  });

  describe('onFormChange()', () => {
    it('should emit form updated and call mapToEstimateItem()', () => {
      spyOn(component.formUpdated, 'emit');
      spyOn(component, 'mapToEstimateItem').and.callFake(() => <any>{});

      component.onFormChange();

      expect(component.formUpdated.emit).toHaveBeenCalled();
      expect(component.mapToEstimateItem).toHaveBeenCalled();
    });
  });

  describe('onCancelForm()', () => {
    it('should emit form canceled', () => {
      spyOn(component.formCanceled, 'emit');
      component.onCancelForm();
      expect(component.formCanceled.emit).toHaveBeenCalled();
    });
  });

  describe('handleCustomItemDescriptionChanged()', () => {
    it('should emit item description changed and form updated events', () => {
      spyOn(component.itemDescriptionChanged, 'emit');
      spyOn(component.formUpdated, 'emit');
      component.handleCustomItemDescriptionChanged('asdf');
      expect(component.itemDescriptionChanged.emit).toHaveBeenCalledWith('asdf');
      expect(component.formUpdated.emit).toHaveBeenCalled();
    });
  });

  describe('quantity field', () => {
    it('should set value for _quantity', () => {
      component._quantity = 0;
      component.quantity = 42;
      expect(component._quantity).toEqual(42);
    });

    it('should set value for priceLaborQuantity.quantity if priceLaborQuantity truthy, given valid quantity input', () => {
      component.priceLaborQuantity = <any>{ quantity: 42 };
      component.quantity = 123;
      expect(component.priceLaborQuantity.quantity).toEqual(123);
    });

    it('should set zero for priceLaborQuantity.quantity if priceLaborQuantity truthy, given invalid quantity input', () => {
      component.priceLaborQuantity = <any>{ quantity: 42 };
      component.quantity = null;
      expect(component.priceLaborQuantity.quantity).toEqual(0);
    });

    it('should not set value for priceLaborQuantity.quantity if priceLaborQuantity falsy', () => {
      component.priceLaborQuantity = undefined;
      component.quantity = 123;
      expect(component.priceLaborQuantity).toBeUndefined();
    });
  });

  describe('initPriceLaborQuantity()', () => {
    it('should inititalize priceLaborQuantity with default values if non-graphical takeoff', () => {
      component.priceLaborQuantity = null;
      component.forGraphicalTakeoff = false;
      const expected = {
        price: { price: 0 },
        labor: { labor: 0 },
        quantity: 0,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.initPriceLaborQuantity();

      expect(component.priceLaborQuantity).toEqual(expected);
    });

    it('should inititalize priceLaborQuantity using existing priceLaborQuantity.quantity if it is a graphical takeoff', () => {
      component.priceLaborQuantity = <any>{ quantity: 4242 };
      component.forGraphicalTakeoff = true;
      const expected = {
        price: { price: 0 },
        labor: { labor: 0 },
        quantity: 4242,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.initPriceLaborQuantity();

      expect(component.priceLaborQuantity).toEqual(expected);
    });

    it('should inititalize priceLaborQuantity using undefined for quantity if it is a graphical takeoff and priceLaborQuantity is falsy', () => {
      component.priceLaborQuantity = null;
      component.forGraphicalTakeoff = true;
      const expected = {
        price: { price: 0 },
        labor: { labor: 0 },
        quantity: undefined,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.initPriceLaborQuantity();

      expect(component.priceLaborQuantity).toEqual(expected);
    });
  });

  it('should check for item optional fields in form', () => {
    const fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    const component = fixture.componentInstance;
    component.isFormSubmitted = false;
    fixture.detectChanges();
    component.itemQuantity = mockItemQuantityComponent;

    component.itemForm = new FormBuilder().group({
      description: '',
      catalogNumber: '',
      sizeOne: '',
      sizeTwo: '',
      sizeThree: '',
      itemType: '',
      manufacturer: '',
      material: '',
      workBreakdown: null,
    });

    component.onFormSubmit();

    const controls = component.itemForm.controls;

    expect(controls.catalogNumber.errors).toBeNull();
    expect(controls.catalogNumber.status).toEqual('VALID');
    expect(controls.sizeOne.errors).toBeNull();
    expect(controls.sizeOne.status).toEqual('VALID');
    expect(controls.itemType.errors).toBeNull();
    expect(controls.itemType.status).toEqual('VALID');
    expect(controls.manufacturer.errors).toBeNull();
    expect(controls.manufacturer.status).toEqual('VALID');
    expect(controls.material.errors).toBeNull();
    expect(controls.material.status).toEqual('VALID');
    expect(controls.workBreakdown.errors).toBeNull();
    expect(controls.workBreakdown.status).toEqual('VALID');
  });

  it('should check for item required fields in form', () => {
    const fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    const component = fixture.componentInstance;
    component.isFormSubmitted = false;
    fixture.detectChanges();

    component.onFormSubmit();

    const controls = component.itemForm.controls;

    expect(controls.description.errors.required).toBeTruthy();
    expect(controls.description.status).toEqual('INVALID');
  });

  it('should emit onManageWbsOptionClicked on onManageWbsClicked()', () => {
    spyOn(component.manageWbsOptionClicked, 'emit');

    component.onManageWbsClicked();

    expect(component.manageWbsOptionClicked.emit).toHaveBeenCalled();
  });

  describe('Submit button', () => {
    using.cases([null], [undefined]).it('should check if submit button is disabled', (quantityValue) => {
      spyOnProperty(component, 'quantityControl').and.returnValue({ value: quantityValue });

      fixture.detectChanges();

      expect(component.submitDisabled).toBeTruthy();
    });

    it('should check if submit button is enabled when quantity contains a value', () => {
      spyOnProperty(component, 'quantityControl').and.returnValue({ value: 1 });

      fixture.detectChanges();

      expect(component.submitDisabled).toBeFalsy();
    });
  });
});
