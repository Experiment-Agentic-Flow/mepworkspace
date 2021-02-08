import { EMPTY, of } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { TakeoffAddCustomItemComponent } from './takeoff-add-custom-item.component';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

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

  const stateServiceStub: StateService = <any>{
    get featureWBS$() {
      return of(false);
    },
    currencySymbol$: of(),
    get isEUContent$() {
      return of();
    },
    get companyIndustry$() {
      return of();
    },
    get isSwissRegion$() {
      return of();
    },
    selectedEstimateId$: of('1234'),
    addEstimateLineItem() {},
    isItemAdded$: EMPTY,
    get customerWbsNodes$() {
      return of();
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAddCustomItemComponent],
      imports: [ReactiveFormsModule],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isItemAdded$ = of(false);

    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.itemCatalogDescription.txtItemDescription = mockTxtItemDescription;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call clearForm onOpen', () => {
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;

    spyOn(component, 'clearForm');
    component.onOpen();

    expect(component.clearForm).toHaveBeenCalled();
  });

  it('should create a form object ', () => {
    component.itemForm = component.createFormObject();
    expect(component.itemForm).toBeDefined();
  });

  it('onFormSubmit() should emit an event with the estimateLineItem object when form is valid', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 1.0,
      estimateId: '1234',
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
      size: null,
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: {},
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
      material: expectedItem.material,
      workBreakdown: expectedNode,
    });

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(onFormSubmitEventSpy).toHaveBeenCalledWith({estimateItem: expectedItem, node: expectedNode});
    expect(component.showBusy).toBeTruthy();
  });

  it('onFormSubmit() should not emit an event with the estimateLineItem object when form is invalid', () => {
    const onFormSubmitEventSpy = spyOn(component.formSubmitEvent, 'emit');
    component.initPriceLaborQuantity();
    component.itemForm = component.createFormObject();

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(onFormSubmitEventSpy).not.toHaveBeenCalled();
    expect(component.showBusy).toBeFalsy();
  });

  it('clearForm() should be called only when isItemAdded$ is true', () => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isItemAdded$ = of(true);

    spyOn(component, 'clearForm');

    component.alive = true;
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.itemCatalogDescription.txtItemDescription = mockTxtItemDescription;

    fixture.detectChanges();

    expect(component.showBusy).toBeFalsy();
    expect(component.isFormSubmitted).toBeFalsy();
    expect(component.clearForm).toHaveBeenCalled();
  });

  it('clearForm() should set isFormSubmitted to false', () => {
    component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;
    component.itemDetails = mockItemDetailsComponent;
    component.isFormSubmitted = true;
    component.itemForm = new FormBuilder().group({});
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
    component.itemForm = new FormBuilder().group({});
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
      priceLaborUnitDisplayValue: '1'
    };
    
    const priceLaborSpy = spyOn(component, 'initPriceLaborQuantity');
    component.clearForm();

    fixture.detectChanges();

    expect(component.isFormSubmitted).toBeFalsy();
    expect(priceLaborSpy).toHaveBeenCalled();
    expect(component.priceLaborQuantity).toEqual(expectedPriceLaborQuantity);
  });

  it('should set wbsNodes$ with customerWbsNodes$ and add wbs control when featureWBS is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    const nodes = [<any>{ nodeName: 'test' }];
    spyOnProperty(stateService, 'customerWbsNodes$').and.returnValue(of(nodes));

    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    let result: WbsNode[];
    component.wbsNodes$.subscribe((res) => (result = res));

    expect(result).toEqual(nodes);
    expect(component.itemForm.controls.workBreakdown).toBeTruthy();
  });

  it('should not set wbsNodes$ and not add wbs control when featureWBS is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(false));

    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.wbsNodes$).toEqual(undefined);
    expect(component.itemForm.controls.workBreakdown).toBeFalsy();
  });

  it('should update quantity on onQuantityEdited()', () => {
    const fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    const component = fixture.componentInstance;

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
});
