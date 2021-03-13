import { DecimalPipe } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { QuantityIs } from '@hcworkspace/data-models/estimate-models';
import { ItemCatalogDescriptionComponent } from '@hcworkspace/hcui/shared/ui';
import { CustomItemFormModel } from '@hcworkspace/hcui/item-manager/data-access';
import { CreateCustomItemComponent } from './create-custom-item.component';
import { Component, Input } from '@angular/core';

describe('CreateCustomItemComponent', () => {
  const mockItemCatalogDescriptionComponent = {
    txtItemDescription: {
      nativeElement: {
        focus: () => {}
      }
    }
  };

  @Component({ selector: 'mep-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
    @Input() panelWidth = 320;
  }

  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreateCustomItemComponent, ItemCatalogDescriptionComponent, SliderPanelStub],
      providers: [
        DecimalPipe,
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder }
      ]
    }).compileComponents();


  });

  it('closePanel() should emit onClosePanel', () => {
    const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
    const component: CreateCustomItemComponent = fixture.componentInstance;
    spyOn(component.onClosePanel, 'emit');
    component.closePanel()
    expect(component.onClosePanel.emit).toHaveBeenCalled();
  });

  describe('setFormData', () =>{
    it('should set createCustomItemViewModel and customItemForm to the cached data if there is cached data', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.selectCachedCreateCustomItemFormData = <any>{
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      };

      const formData = component.createFormObject(component.selectCachedCreateCustomItemFormData);
    
      component.setFormData()     

      expect(component.createCustomItemViewModel).toEqual(<any>{
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      });
      expect(component.customItemForm).toBeDefined();
    });

    it('should return empty view model when the cached data is false', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.selectCachedCreateCustomItemFormData = null;
      component.setFormData();

      expect(component.createCustomItemViewModel).toEqual(viewModel);
      expect(component.customItemForm).toBeDefined();
    });

    it('should create a form object based on the view model', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      expect(component.customItemForm).toBeDefined();
    });
  });

  describe('Post-Constructor tests', () => {
    it('should create', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      expect(component).toBeTruthy();
    });

    it('createFormObject should return null if viewModel is undefined', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(undefined);

      expect(component.customItemForm).toBeNull();
    });

    it('should return empty view model when getEmptyCreateCustomItemViewModel is called', () => {
      const expected = <CustomItemFormModel>{
        description: '',
        catalogNumber: '',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        sizes: [],
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      };

      const actual = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      expect(expected).toEqual(jasmine.objectContaining(actual));
    });

    it('should create a form object based on the view model', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      expect(component.customItemForm).toBeDefined();
    });

    it('should format price', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('12345');
      component.formatPrice();
      expect(component.price.value).toBe('12,345.00');
      expect(component.price.errors).toBeNull();
    });

    it('should return null if cannot find price', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = new FormBuilder().group({});
      expect(component.price).toBeNull();
    });

    it('format price should return null when price is empty', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('');
      component.formatPrice();
      expect(component.price.value).toBeNull();
    });

    it('should set price field to error when value is invalid (less than min)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('-99');
      component.formatPrice();
      expect(component.price.value).toBe('-99');
      expect(component.price.errors).toBeDefined();
      expect(component.price.errors.min).toBeDefined();
    });

    it('formatPrice should set price to null when value is NaN', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('invalid-price');
      component.formatPrice();
      fixture.detectChanges();
      expect(component.price.value).toBeNull();
    });

    it('should set price field to error when value is invalid (more than max)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('9999999');
      component.formatPrice();
      expect(component.price.errors).toBeDefined();
      expect(component.price.errors.max).toBeDefined();
    });

    it('should format labor', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('12345');
      component.formatLabor();
      expect(component.labor.value).toBe('12,345.000');
      expect(component.labor.errors).toBeNull();
    });

    it('should return null if cannot find labor', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = new FormBuilder().group({});
      expect(component.labor).toBeNull();
    });

    it('formatLabor to set labor to null when value is NaN', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('invalid-labor');
      component.formatLabor();
      fixture.detectChanges();
      expect(component.labor.value).toBeNull();
    });

    it('should set labor field to error when value is invalid', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('-99');
      component.formatLabor();
      expect(component.labor.value).toBe('-99');
      expect(component.labor.errors).toBeDefined();
      expect(component.labor.errors.min).toBeDefined();
    });

    it('format labor should return null when labor is empty', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('');
      component.formatLabor();
      expect(component.labor.value).toBeNull();
    });

    it('clearDescription should reset the description control', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      const clearValue = component.customItemForm.controls['description'].value;
      component.description.setValue('test');
      expect(component.description.value).not.toEqual(clearValue);
      component.clearDescription();
      expect(component.description.value).toBeNull();
    });

    it('should set the price per labor unit to 1 on formatPricePer()', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.pricePer.setValue('-99');
      component.formatPricePer();
      expect(component.pricePer.value).toBe(1);

      component.pricePer.setValue('');
      component.formatPricePer();
      expect(component.pricePer.value).toBe(1);

      component.pricePer.setValue('100');
      component.formatPricePer();
      expect(component.pricePer.value).toBe('100');
    });

    it('should return null if cannot find pricePer', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = new FormBuilder().group({});
      expect(component.pricePer).toBeNull();
    });

    it('should return null if cannot find description', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = new FormBuilder().group({});
      expect(component.description).toBeNull();
    });

    it('should set description field to error when value is invalid (no value)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.description.setValue('');
      component.isFormSubmitted = true;
      fixture.detectChanges();
      expect(component.description.errors).toBeDefined();
      expect(component.description.errors.required).toBeDefined();
    });

    it('should set isFormSubmitted to false on clearForm', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.isFormSubmitted = true;
      component.customItemForm = new FormBuilder().group({});
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
      component.clearForm();

      fixture.detectChanges();

      expect(component.isFormSubmitted).toBeFalsy();
    });

    it('should focus txtItemDescription on onOpen if txtItemDescription is truthy', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
      const focusSpy = spyOn(component.itemCatalogDescription.txtItemDescription.nativeElement, "focus");

      fixture.detectChanges();

      component.onOpen();

      expect(focusSpy).toHaveBeenCalled();
    });

    it('should not focus txtItemDescription on onOpen if txtItemDescription is not truthy', () => {
      const element = document.firstElementChild as HTMLElement;
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.itemCatalogDescription = {};
      element.focus();

      component.onOpen();

      expect(document.activeElement.id).toBe(element.id);
    });

    it('should emit onChange if not in edit mode', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = new FormBuilder().group({});
      component.inEditMode = false;
      spyOn(component.updateCreateItemFormState, 'emit');
      component.onChange(<any>{});
      fixture.detectChanges();
      
      expect(component.updateCreateItemFormState.emit).toHaveBeenCalled();
    });

    it('should not emit onChange if in edit mode', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = new FormBuilder().group({});
      component.inEditMode = true;
      spyOn(component.updateCreateItemFormState, 'emit');
      component.onChange(<any>{});
      fixture.detectChanges();
      
      expect(component.updateCreateItemFormState.emit).not.toHaveBeenCalled();
    });

    it('numericOnly should call prevent default', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      const event = { key: '+', preventDefault() {} } as KeyboardEvent;
      const spy = spyOn(event, 'preventDefault');
      component.numericOnly(event);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
    });

    it('numericOnly should not call prevent default', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      const event = { key: '0', preventDefault() {} } as KeyboardEvent;
      const spy = spyOn(event, 'preventDefault');
      component.numericOnly(event);

      fixture.detectChanges();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should get description if description is defined', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = new FormBuilder().group({
        description: 'description'
      });

      fixture.detectChanges();

      expect(component.description).toBe(component.customItemForm.get('description'));
    });
    
  });

  describe('clearForm()', () => {

    it('should reset pricePer and quantityIs to their default non-null values', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
      component.customItemForm.controls['pricePer'].setValue('8');
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

      component.clearForm();

      expect(component.customItemForm.controls['quantityIs'].value).toBe(QuantityIs.CountBased);
      expect(component.customItemForm.controls['pricePer'].value).toBe('1');
    });

    it('should not reset values to their default non-null values if in item is selected for edit and should emit cancelEditClicked', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.editForm = spyOn(component, 'editForm');    
      const cancelEditClickedSpy = spyOn(component.cancelEditClicked, 'emit');  

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
      component.customItemForm.controls['pricePer'].setValue('8');
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
      component.canEdit = true;
      component.selectedItem = <any>{id: "12346456"}

      component.clearForm();

      expect(component.customItemForm.controls['quantityIs'].value).toBe(QuantityIs.LengthBased);
      expect(component.customItemForm.controls['pricePer'].value).toBe('8');
      expect(cancelEditClickedSpy).toHaveBeenCalled();


    });

    it('should emit updateCreateItemFormState to update form state with default (cleared) form values', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.setValue({
        description: '',
        catalogNumber:'',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      });
      component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
      component.customItemForm.controls['pricePer'].setValue('8');

      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

      spyOn(component.updateCreateItemFormState, 'emit');

      component.clearForm();

      expect(component.updateCreateItemFormState.emit).toHaveBeenCalledWith(component.customItemForm.value);
    });
  });

  describe('editForm()', () => {
    it('should set the form to the values in the line passed in to edit)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.isFormSubmitted = true;
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
      component.customItemForm = component.createFormObject(viewModel);
      
      
      const lineToEditViewModel = <CustomItemFormModel>{
        description:"Edited description",
        catalogNumber: "edited catalogue number",
        price: 12356,
        pricePer: "edited price per",
        labor: 1.56, 
        sizeOne: "15ft",
        sizeTwo: "20 metres",
        sizeThree: "100 inches",
        sizes: ["15ft","20 metres","100 inches"],
        material: "Gold",
        itemType: "Pipe",
        manufacturer: "Neils Gold imporium",
        quantityIs: QuantityIs.LengthBased
      }

      component.editForm(lineToEditViewModel);

      expect(component.customItemForm.controls['description'].value).toEqual(lineToEditViewModel.description);
      expect(component.customItemForm.controls['catalogNumber'].value).toEqual(lineToEditViewModel.catalogNumber);
      expect(component.customItemForm.controls['price'].value).toEqual(lineToEditViewModel.price);
      expect(component.customItemForm.controls['pricePer'].value).toEqual(lineToEditViewModel.pricePer);
      expect(component.customItemForm.controls['labor'].value).toEqual(lineToEditViewModel.labor);
      expect(component.customItemForm.controls['sizeOne'].value).toEqual(lineToEditViewModel.sizeOne);
      expect(component.customItemForm.controls['sizeTwo'].value).toEqual(lineToEditViewModel.sizeTwo);
      expect(component.customItemForm.controls['sizeThree'].value).toEqual(lineToEditViewModel.sizeThree);
      expect(component.customItemForm.controls['material'].value).toEqual(lineToEditViewModel.material);
      expect(component.customItemForm.controls['itemType'].value).toEqual(lineToEditViewModel.itemType);
      expect(component.customItemForm.controls['manufacturer'].value).toEqual(lineToEditViewModel.manufacturer);
      expect(component.customItemForm.controls['quantityIs'].value).toEqual(lineToEditViewModel.quantityIs);

      expect(component.isFormSubmitted).toEqual(false);
    });

  });

  describe('size fields', () => {
    it('resetSize() should reset size field by id and call setSizeFieldsDisabled()', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['sizeOne'].setValue('test');
      spyOn(component, 'setSizeFieldsDisabled');

      component.resetSize('sizeOne');

      expect(component.customItemForm.controls['sizeOne'].value).toBeFalsy();
      expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
    });

    it('setSizeFieldsDisabled should disable sizeTwo and sizeThree controls if sizeOne has no value', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['sizeOne'].setValue('');

      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeTruthy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo has no value', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['sizeOne'].setValue('test');
      component.customItemForm.controls['sizeTwo'].setValue('');

      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should enable sizeTwo control if sizeOne has a value', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['sizeOne'].setValue('test');
      component.customItemForm.controls['sizeTwo'].setValue('');
      component.customItemForm.controls['sizeTwo'].disable();
      component.customItemForm.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should enable sizeTwo and sizeThree control if sizeOne and sizeTwo have values', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['sizeOne'].setValue('test');
      component.customItemForm.controls['sizeTwo'].setValue('test also');
      component.customItemForm.controls['sizeTwo'].disable();
      component.customItemForm.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeFalsy();
    });
  });

  describe('selectedItem input', () => {
    it('Should call editForm and set in edit mode if customItemFormModel is not null and canEdit true, and should NOT call setFormData', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const editFormSpy =  spyOn(component, 'editForm');
      const setFormDataSpy =  spyOn(component, 'setFormData');


      const item = <any>{id: "test"};
      component.canEdit = true;
      component.selectedItem = item;

      expect(editFormSpy).toHaveBeenCalledWith(item);
      expect(setFormDataSpy).not.toHaveBeenCalled();
      expect(component.inEditMode).toEqual(true);

    });

    it('Should call setFormData if customItemFormModel is null and canEdit true, and NOT call editForm', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const editFormSpy =  spyOn(component, 'editForm');
      const setFormDataSpy =  spyOn(component, 'setFormData');

      component.canEdit = true;     
      component.selectedItem = null;

      expect(editFormSpy).not.toHaveBeenCalled();
      expect(setFormDataSpy).toHaveBeenCalled();
      expect(component.inEditMode).toEqual(false);
    });

    it('Should call setFormData if customItemFormModel is not null and canEdit is false, and NOT call editForm', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const editFormSpy =  spyOn(component, 'editForm');
      const setFormDataSpy =  spyOn(component, 'setFormData');

      component.canEdit = false;
      component.selectedItem = <any>{id: "test"};

      expect(editFormSpy).not.toHaveBeenCalled();
      expect(setFormDataSpy).toHaveBeenCalled();
      expect(component.inEditMode).toEqual(false);
    });
  });

  describe('onFormSubmit', () => {
    it('should call clearForm when item is valid and an item is not selected For editing', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.setValue({
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      });
      spyOn(component, 'clearForm');

      component.onFormSubmit();

      expect(component.clearForm).toHaveBeenCalled();
    });

    it('should emit createCustomItem if item is valid and an item is not selected For editing', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

      component.customItemForm = component.createFormObject(viewModel);
      spyOn(component.createCustomItem, 'emit');
      spyOn(component, 'clearForm');

      component.customItemForm.setValue({
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      });

      component.onFormSubmit();

      expect(component.createCustomItem.emit).toHaveBeenCalledWith(
        jasmine.objectContaining(component.customItemForm.value)
      );
      expect(component.clearForm).toHaveBeenCalled();
    });

    it('should emit createCustomItem if item is valid and an item is not selected For editing', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

      component.customItemForm = component.createFormObject(viewModel);
      spyOn(component.createCustomItem, 'emit');
      spyOn(component, 'clearForm');
      spyOn(component.editCustomItem, 'emit');    


      component.customItemForm.setValue({
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      });

      component.onFormSubmit();

      expect(component.createCustomItem.emit).toHaveBeenCalledWith(
        jasmine.objectContaining(component.customItemForm.value)
      );
      expect(component.editCustomItem.emit).not.toHaveBeenCalled();
      expect(component.clearForm).toHaveBeenCalled();
    });

    it('should emit editCustomItem if item is valid and an item is selected For editing', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

      component.customItemForm = component.createFormObject(viewModel);
      spyOn(component.createCustomItem, 'emit');
      spyOn(component, 'clearForm');
      spyOn(component.editCustomItem, 'emit');    
      component.editForm = spyOn(component, 'editForm');    


      component.customItemForm.setValue({
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      });

      component.canEdit = true;
      component.selectedItem = <any>{id: "test"};
      
      component.onFormSubmit();

      expect(component.editCustomItem.emit).toHaveBeenCalledWith(
        jasmine.objectContaining(component.customItemForm.value)
      );
      expect(component.createCustomItem.emit).not.toHaveBeenCalled();
      expect(component.clearForm).not.toHaveBeenCalled();
    });



    it('should not call createCustomItem if the form is not valid', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.setValue({
        description: null,
        catalogNumber: null,
        price: null,
        pricePer: null,
        labor: null,
        sizeOne: null,
        sizeTwo: null,
        sizeThree: null,
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      });
      spyOn(component.createCustomItem, 'emit');
      spyOn(component, 'clearForm');

      fixture.detectChanges();

      component.onFormSubmit();

      expect(component.createCustomItem.emit).not.toHaveBeenCalled();
      expect(component.clearForm).not.toHaveBeenCalled();
    });

    it('should trim white space from material, itemType, manufacturer, and catalogNumber', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
      component.customItemForm = component.createFormObject(viewModel);

      component.customItemForm.value.parentId = null;
      component.customItemForm.value.material = '          material test         ';
      component.customItemForm.value.manufacturer = '          manufacturer test         ';
      component.customItemForm.value.itemType = '          item type test         ';
      component.customItemForm.value.catalogNumber = '          catalog number test         ';

      component.onFormSubmit();

      expect(component.customItemForm.value.material).toEqual('material test');
      expect(component.customItemForm.value.itemType).toEqual('item type test');
      expect(component.customItemForm.value.manufacturer).toEqual('manufacturer test');
      expect(component.customItemForm.value.catalogNumber).toEqual('catalog number test');
    });

    it('should call createCustomItem, setting the sizes array to the values from size one, size two and size three and selected size to sizeone value', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

      component.customItemForm = component.createFormObject(viewModel);

      component.customItemForm.value.sizeOne = '1 metre';
      component.customItemForm.value.sizeTwo = '10 foot';
      component.customItemForm.value.sizeThree = '5 yards';

      component.onFormSubmit();

      expect(component.customItemForm.value.sizes).toEqual(['1 metre', '10 foot', '5 yards']);
    });
  });
});
