import { EMPTY } from 'rxjs';
import { of } from 'rxjs';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { TakeoffAddCustomItemComponent } from './takeoff-add-custom-item.component';
import { wbsSetMockItems$ } from '@hcworkspace/hcui/shared/ui';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';

describe('TakeoffAddCustomItemComponent', () => {
  let component: TakeoffAddCustomItemComponent;
  let fixture: ComponentFixture<TakeoffAddCustomItemComponent>;

  const mockTxtItemDescription = {
    nativeElement: {
      focus: () => {}
    }
  };

  const mockItemCatalogDescriptionComponent = {
    txtItemDescription: ''
  };

  const mockItemDetailsComponent = {
    setSizeFieldsDisabled() {}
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
    isItemAdded$: EMPTY
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAddCustomItemComponent],
      imports: [ReactiveFormsModule],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;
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

  it('onFormSubmit() should call addEstimateLineItem() and clearForm() when form is valid and isItemAdded is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const addItemSpy = spyOn(stateService, 'addEstimateLineItem');
    const clearFormSpy = spyOn(component, 'clearForm');
    stateService.isItemAdded$ = of(true);

    component.initPriceLaborQuantity();

    const expectedItem: EstimateLineItem = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      itemDescription: 'description',
      discountMultiplier: 0,
      estimateId: '1234',
      id: null,
      itemId: null,
      itemType: 'itemType',
      labor: 0,
      laborTotal: undefined,
      manufacturer: 'manufacturerTest',
      netPrice: 0,
      priceLaborUnit: '1',
      priceTotal: undefined,
      size: null,
      sizes: ['2', '10', '100'],
      unitPrice: 0,
      quantity: 0
    };

    component.itemForm = new FormBuilder().group({
      description: expectedItem.itemDescription,
      catalogNumber: expectedItem.catalogNumber,
      sizeOne: '2',
      sizeTwo: '10',
      sizeThree: '100',
      itemType: expectedItem.itemType,
      manufacturer: expectedItem.manufacturer
    });

    component.onFormSubmit();

    expect(component.isFormSubmitted).toBeTruthy();
    expect(clearFormSpy).toHaveBeenCalledTimes(1);
    expect(addItemSpy).toHaveBeenCalledTimes(1);
    expect(addItemSpy).toHaveBeenCalledWith(expectedItem);
  });

  it('onFormSubmit() should not call addEstimateLineItem() and clearForm() if the form is not valid', () => {
    component.itemForm = component.createFormObject();
    component.itemForm.setValue({
        description: '',
        catalogNumber: '',
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        itemType: null,
        manufacturer: null
    });

    const stateService: StateService = TestBed.inject(StateService);
    const addItemSpy = spyOn(stateService, 'addEstimateLineItem');
    stateService.isItemAdded$ = of(false);

    fixture.detectChanges();
    component.onFormSubmit();

    expect(addItemSpy).not.toHaveBeenCalled();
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

  it('should set wbsSetItems$ with mock items and add wbs control when featureWBS is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));

    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    let wbsSetMockItems;
    wbsSetMockItems$.subscribe(result => (wbsSetMockItems = result));
    let result;
    component.wbsSetItems$.subscribe(res => (result = res));

    expect(result).toEqual(wbsSetMockItems);
    expect(component.itemForm.controls.workBreakdown).toBeTruthy();
  });

  it('should not set wbsSetItems$ with mock items and not add wbs control when featureWBS is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(false));

    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.wbsSetItems$).toEqual(undefined);
    expect(component.itemForm.controls.workBreakdown).toBeFalsy();
  });

  it('should update quantity on onQuantityEdited()', () => {
    const fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const price = 0;
    const labor = 0;
    const priceLaborUnit = '1';

    const newQuantity = 2;

    component.onQuantityEdited(newQuantity);

    expect(component.priceLaborQuantity).toBeDefined();
    expect(component.priceLaborQuantity.quantity).toEqual(newQuantity);
    expect(component.priceLaborQuantity.price.price).toEqual(price);
    expect(component.priceLaborQuantity.priceLaborUnit).toEqual(priceLaborUnit);
    expect(component.priceLaborQuantity.labor.labor).toEqual(labor);
  });
});
