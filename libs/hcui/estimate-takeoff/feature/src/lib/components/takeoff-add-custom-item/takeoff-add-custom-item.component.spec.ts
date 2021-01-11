import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { of } from 'rxjs';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { TakeoffAddCustomItemComponent } from './takeoff-add-custom-item.component';
import { wbsSetMockItems$ } from '@hcworkspace/hcui/shared/ui';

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
    }
  };

  const estimateTakeoffFacade: EstimateTakeoffFacade = <any>{
    addItem() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAddCustomItemComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacade }
      ]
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

  describe('add custom item side panel', () => {
    it('should call clearForm onOpen', () => {
      component.itemCatalogDescription = () => mockItemCatalogDescriptionComponent;

      spyOn(component, 'clearForm');
      component.onOpen();

      expect(component.clearForm).toHaveBeenCalled();
    });
  });

  describe('Item Catalog Description section', () => {
    it('createFormObject should return null if viewModel is undefined', () => {
      component.itemForm = component.createFormObject(undefined);

      expect(component.itemForm).toBeNull();
    });

    it('should create a form object based on the view model', () => {
      const viewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.itemForm = component.createFormObject(viewModel);

      expect(component.itemForm).toBeDefined();
    });

    it('should call clearForm when item is valid onFormSubmit', () => {
      const viewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();

      component.itemForm = component.createFormObject(viewModel);
      component.itemForm.setValue({
        description: 'test',
        catalogNumber: 'catNumber',
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null
      });
      spyOn(component, 'clearForm');

      component.onFormSubmit();

      expect(component.clearForm).toHaveBeenCalled();
    });

    it('should not call clearForm() if the form is not valid on onFormSubmit()', () => {
      const viewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();

      component.itemForm = component.createFormObject(viewModel);
      component.itemForm.setValue({
        description: null,
        catalogNumber: '',
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null
      });

      spyOn(component, 'clearForm');

      component.onFormSubmit();

      expect(component.clearForm).not.toHaveBeenCalled();
    });

    it('should set isFormSubmitted to false on clearForm', () => {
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
  });

  it('should set wbsSetItems$ with mock items and add wbs control when featureWBS is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));

    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    let wbsSetMockItems;
    wbsSetMockItems$.subscribe(result => wbsSetMockItems = result);
    let result;
    component.wbsSetItems$.subscribe(res => result = res);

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
