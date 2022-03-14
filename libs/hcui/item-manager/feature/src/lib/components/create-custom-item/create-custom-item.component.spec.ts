import { DecimalPipe } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { QuantityIs } from '@hcworkspace/data-models/estimate-models';
import { ItemCatalogDescriptionComponent, ItemDetailsComponent } from '@hcworkspace/hcui/shared/ui';
import { CustomItemFormModel } from '@hcworkspace/hcui/item-manager/data-access';
import { CreateCustomItemComponent } from './create-custom-item.component';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  forwardRef,
  Input,
  QueryList,
  TemplateRef,
} from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { EMPTY, Subject } from 'rxjs';
import { By } from '@angular/platform-browser';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template
      *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
      [ngTemplateOutlet]="contentTemplateRef"
    ></ng-template>
  </ng-container>`,
  providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelMockComponent) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderPanelMockComponent extends MockComponent(SliderPanelComponent) {
  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

describe('CreateCustomItemComponent', () => {
  const mockItemCatalogDescriptionComponent = {
    txtItemDescription: {
      nativeElement: {
        focus: () => {},
      },
    },
  };

  const stateServiceStub = MockService(StateService, {
    priceAndLaborUnitFeatureEnabled$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, MockModule(NgSelectModule), FormsModule, ReactiveFormsModule],
      declarations: [
        CreateCustomItemComponent,
        MockComponent(ItemCatalogDescriptionComponent),
        MockComponent(ItemDetailsComponent),
        SliderPanelMockComponent,
      ],
      providers: [
        DecimalPipe,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  it('closePanel() should emit closeSliderPanel', () => {
    const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
    const component: CreateCustomItemComponent = fixture.componentInstance;
    spyOn(component.closeSliderPanel, 'emit');
    component.closePanel();
    expect(component.closeSliderPanel.emit).toHaveBeenCalled();
  });

  describe('setFormData', () => {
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
        quantityIs: QuantityIs.CountBased,
      };

      const formData = component.createFormObject(component.selectCachedCreateCustomItemFormData);

      component.setFormData();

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
        quantityIs: QuantityIs.CountBased,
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
      const fixture = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      expect(component).toBeTruthy();
    });

    it('createFormObject should return null if viewModel is undefined', () => {
      const fixture = TestBed.createComponent(CreateCustomItemComponent);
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
        priceQuantity: 1,
        laborQuantity: 1,
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        sizes: [],
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased,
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

    describe('onOpen()', () => {
      it('should set isFormSubmitted to false', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        spyOn(component, 'editForm');
        spyOn(component, 'setFormData');
        component.inEditMode = false;
        component.selectedItem = <any>{};
        component.isFormSubmitted = true;
        component.itemCatalogDescription = null;

        component.onOpen();

        expect(component.isFormSubmitted).toBe(false);
      });

      it('should set call editForm if in edit mode', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        spyOn(component, 'editForm');
        spyOn(component, 'setFormData');
        component.inEditMode = true;
        component.selectedItem = <any>{};
        component.itemCatalogDescription = null;

        component.onOpen();

        expect(component.editForm).toHaveBeenCalledWith(<any>{});
      });

      it('should set call setFormData if in not edit mode', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        spyOn(component, 'editForm');
        spyOn(component, 'setFormData');
        component.inEditMode = false;
        component.selectedItem = null;
        component.itemCatalogDescription = null;

        component.onOpen();

        expect(component.setFormData).toHaveBeenCalled();
      });

      it('should focus txtItemDescription if txtItemDescription is truthy', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        spyOn(component, 'editForm');
        spyOn(component, 'setFormData');
        component.inEditMode = false;
        component.selectedItem = null;
        component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
        const focusSpy = spyOn(component.itemCatalogDescription.txtItemDescription.nativeElement, 'focus');

        component.onOpen();

        expect(focusSpy).toHaveBeenCalled();
      });

      it('should not focus txtItemDescription if txtItemDescription is not truthy', () => {
        const element = document.firstElementChild as HTMLElement;
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        spyOn(component, 'editForm');
        spyOn(component, 'setFormData');
        component.inEditMode = false;
        component.selectedItem = null;
        component.itemCatalogDescription = {};
        element.focus();

        component.onOpen();

        expect(document.activeElement.id).toBe(element.id);
      });
    });

    it('should emit onChange if not in edit mode', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      component.customItemForm = component.createFormObject(viewModel);
      component.inEditMode = false;
      spyOn(component.updateCreateItemFormState, 'emit');
      component.onChange(<any>{});

      expect(component.updateCreateItemFormState.emit).toHaveBeenCalled();
    });

    it('should not emit onChange if in edit mode', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      component.customItemForm = component.createFormObject(viewModel);
      component.inEditMode = true;
      spyOn(component.updateCreateItemFormState, 'emit');
      component.onChange(<any>{});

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
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      component.customItemForm = component.createFormObject(viewModel);
      component.customItemForm.controls['description'].setValue('description');

      expect(component.description).toBe(component.customItemForm.get('description'));
    });
  });

  describe('clearForm()', () => {
    describe('in create mode', () => {
      it('should reset values and call setSizeFieldsDisabled', () => {
        const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.inEditMode = false;
        const sizeSpy = spyOn(component, 'setSizeFieldsDisabled');

        component.customItemForm = component.createFormObject(viewModel);
        component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
        component.customItemForm.controls['pricePer'].setValue('8');
        component.customItemForm.controls['description'].setValue('asdf');
        component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

        component.clearForm();

        expect(component.customItemForm.controls['quantityIs'].value).toBe(QuantityIs.CountBased);
        expect(component.customItemForm.controls['pricePer'].value).toBe('1');
        expect(component.customItemForm.controls['description'].value).toBe('');
        expect(sizeSpy).toHaveBeenCalled();
      });

      it('should emit updateCreateItemFormState to update form state with default (cleared) form values', () => {
        const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.inEditMode = false;

        component.customItemForm = component.createFormObject(viewModel);
        component.customItemForm.setValue({
          description: '',
          catalogNumber: '',
          price: null,
          pricePer: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: null,
          sizeOne: '',
          sizeTwo: '',
          sizeThree: '',
          material: null,
          itemType: null,
          manufacturer: null,
          quantityIs: QuantityIs.CountBased,
        });
        component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
        component.customItemForm.controls['pricePer'].setValue('8');

        component.itemCatalogDescription = mockItemCatalogDescriptionComponent;

        spyOn(component.updateCreateItemFormState, 'emit');

        component.clearForm();

        expect(component.updateCreateItemFormState.emit).toHaveBeenCalledWith(component.customItemForm.value);
      });
    });

    describe('in edit mode', () => {
      it('should emit cancelEditClicked', () => {
        const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.inEditMode = true;
        const cancelEditClickedSpy = spyOn(component.cancelEditClicked, 'emit');

        component.clearForm();

        expect(cancelEditClickedSpy).toHaveBeenCalled();
      });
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
        description: 'Edited description',
        catalogNumber: 'edited catalogue number',
        price: 12356,
        pricePer: 'edited price per',
        labor: 1.56,
        sizeOne: '15ft',
        sizeTwo: '20 metres',
        sizeThree: '100 inches',
        sizes: ['15ft', '20 metres', '100 inches'],
        material: 'Gold',
        itemType: 'Pipe',
        manufacturer: 'Neils Gold imporium',
        quantityIs: QuantityIs.LengthBased,
      };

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

  describe('onFormSubmit', () => {
    let viewModel: CustomItemFormModel;
    let fixture: ComponentFixture<CreateCustomItemComponent>;
    let component: CreateCustomItemComponent;
    beforeEach(() => {
      viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      component.itemCatalogDescription = mockItemCatalogDescriptionComponent;
      component.customItemForm = component.createFormObject(viewModel);
      spyOn(component, 'clearForm');
      spyOn(component.editCustomItem, 'emit');
      spyOn(component.createCustomItem, 'emit');
    });

    it('should emit createCustomItem, call clearForm, and set isFormSubmitted to false when form is valid and not in edit mode', () => {
      component.inEditMode = false;
      component.customItemForm.setValue({
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        priceQuantity: 1,
        laborQuantity: 1,
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased,
      });

      component.onFormSubmit();

      expect(component.createCustomItem.emit).toHaveBeenCalledWith(component.customItemForm.value);
      expect(component.clearForm).toHaveBeenCalled();
      expect(component.isFormSubmitted).toBe(false);
    });

    it('should emit editCustomItem and set isFormSubmitted to false when form is valid and in edit mode', () => {
      component.inEditMode = true;
      component.customItemForm.setValue({
        description: 'test',
        catalogNumber: '123',
        price: null,
        pricePer: '1',
        priceQuantity: 1,
        laborQuantity: 1,
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased,
      });

      component.onFormSubmit();

      expect(component.editCustomItem.emit).toHaveBeenCalledWith(component.customItemForm.value);
      expect(component.isFormSubmitted).toBe(false);
    });

    it('should make no calls if form is invalid', () => {
      component.customItemForm.setValue({
        description: null,
        catalogNumber: null,
        price: null,
        pricePer: null,
        priceQuantity: null,
        laborQuantity: null,
        labor: null,
        sizeOne: null,
        sizeTwo: null,
        sizeThree: null,
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased,
      });

      component.onFormSubmit();

      expect(component.createCustomItem.emit).not.toHaveBeenCalled();
      expect(component.editCustomItem.emit).not.toHaveBeenCalled();
      expect(component.clearForm).not.toHaveBeenCalled();
    });

    it('should trim white space from material, itemType, manufacturer, and catalogNumber', () => {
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
      component.customItemForm.value.sizeOne = '1 metre';
      component.customItemForm.value.sizeTwo = '10 foot';
      component.customItemForm.value.sizeThree = '5 yards';

      component.onFormSubmit();

      expect(component.customItemForm.value.sizes).toEqual(['1 metre', '10 foot', '5 yards']);
    });
  });

  describe('Price and Labor Unit', () => {
    let fixture: ComponentFixture<CreateCustomItemComponent>;
    let component: CreateCustomItemComponent;
    let priceAndLaborUnitFeatureEnabledSubject: Subject<boolean>;

    beforeEach(() => {
      priceAndLaborUnitFeatureEnabledSubject = new Subject();
      const stateService = TestBed.inject(StateService);
      stateService.priceAndLaborUnitFeatureEnabled$ = priceAndLaborUnitFeatureEnabledSubject.asObservable();
      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.customItemForm = component.createFormObject(
        CreateCustomItemComponent.getEmptyCreateCustomItemViewModel()
      );
    });

    describe('Feature flag', () => {
      it('should not show price and labor unit as separate if price and labor unit split feature flag is not enabled', () => {
        priceAndLaborUnitFeatureEnabledSubject.next(false);
        fixture.detectChanges();

        const priceUnitField = fixture.debugElement.query(By.css('#txtPriceQuantity'));
        const laborUnitField = fixture.debugElement.query(By.css('#txtLaborQuantity'));
        expect(priceUnitField).toBeNull();
        expect(laborUnitField).toBeNull();
      });

      it('should show price and labor unit as separate if price and labor unit split feature flag is enabled', () => {
        priceAndLaborUnitFeatureEnabledSubject.next(true);
        fixture.detectChanges();

        const priceUnitField = fixture.debugElement.query(By.css('#txtPriceQuantity'));
        const laborUnitField = fixture.debugElement.query(By.css('#txtLaborQuantity'));
        expect(priceUnitField).not.toBeNull();
        expect(laborUnitField).not.toBeNull();
      });

      it('should assign price unit value to price per value if price and labor unit split feature flag is enabled', () => {
        priceAndLaborUnitFeatureEnabledSubject.next(true);
        fixture.detectChanges();

        component.customItemForm.controls['priceQuantity'].setValue(3);
        component.onFormSubmit();

        expect(component.customItemForm.value.pricePer).toEqual(3);
      });
    });

    describe('Format Price and Labor Unit', () => {
      beforeEach(() => {
        priceAndLaborUnitFeatureEnabledSubject.next(true);
        fixture.detectChanges();
      });

      it('should change price unit value is 1 if entered price unit value is not valid', () => {
        const priceUnitField = fixture.debugElement.query(By.css('#txtPriceQuantity'))
          .nativeElement as HTMLInputElement;

        const priceQuantity = component.customItemForm.controls['priceQuantity'];
        priceQuantity.setValue(0);
        priceUnitField.dispatchEvent(new Event('change'));

        expect(priceQuantity.value).toEqual(1);
      });

      it('should not change price unit value is 1 if entered price unit value is valid', () => {
        const priceUnitField = fixture.debugElement.query(By.css('#txtPriceQuantity'))
          .nativeElement as HTMLInputElement;

        const priceQuantity = component.customItemForm.controls['priceQuantity'];
        priceQuantity.setValue(2);
        priceUnitField.dispatchEvent(new Event('change'));

        expect(priceQuantity.value).toEqual(2);
      });

      it('should change labor unit value is 1 if entered price unit value is not valid', () => {
        const laborUnitField = fixture.debugElement.query(By.css('#txtLaborQuantity'))
          .nativeElement as HTMLInputElement;

        const laborQuantity = component.customItemForm.controls['laborQuantity'];
        laborQuantity.setValue(0);
        laborUnitField.dispatchEvent(new Event('change'));

        expect(laborQuantity.value).toEqual(1);
      });

      it('should not change labor unit value is 1 if entered price unit value is valid', () => {
        const laborUnitField = fixture.debugElement.query(By.css('#txtLaborQuantity'))
          .nativeElement as HTMLInputElement;

        const laborQuantity = component.customItemForm.controls['laborQuantity'];
        laborQuantity.setValue(2);
        laborUnitField.dispatchEvent(new Event('change'));

        expect(laborQuantity.value).toEqual(2);
      });
    });
  });
});
