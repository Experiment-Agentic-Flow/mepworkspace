import { CdkTrapFocus } from '@angular/cdk/a11y';
import { DecimalPipe } from '@angular/common';
import { Directive } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { CreateCustomItemFormModel, ItemManagerFacade, QuantityIs } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { SliderPanelComponent } from '@hcworkspace/ui-common';
import { CreateCustomItemComponent } from './create-custom-item.component';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('CreateCustomItemComponent', () => {
  let component: CreateCustomItemComponent;
  let fixture: ComponentFixture<CreateCustomItemComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate() { },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  const itemManagerFacadeStub: ItemManagerFacade = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    selectedItemFilter$: of({}),
    selectedItemFilters$: of([]),
    partList$: of([]),
    selectedId$: of(),
    activeArea$: of({}),
    selectCachedCreateCustomItemFormData$: of(null),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
    loadItemList() {},
    setHeader(header: string) {},
    setBreadcrumbs(breadcrumbs: string) { },
    openCreateCustomItemModal: () =>{},
    closeCreateCustomItemModal: () =>{},
    updateCreateItemFormState: () => {},
  };

  const applicationSettingsApiService: ApplicationSettingsApiService = <any> {
    isSwissRegion$ : of(),
    isEUContent$: of(),
    companyIndustry$: of()
  };
  @Directive({ selector: '[cdkTrapFocus]' })
  class CdkTrapFocusStubDirective {
  }

   // create new instance of FormBuilder
   const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateCustomItemComponent, MockComponent(SliderPanelComponent) ],
      providers: [
        DecimalPipe,
        FormBuilder,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: ApplicationSettingsApiService, useFactory: () => applicationSettingsApiService },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: CdkTrapFocus, useFactory: () => CdkTrapFocusStubDirective }
      ]
    })
    .compileComponents();
  }));

  describe('Constructor Tests', () => {
    it('should set selectedItemListId from selectedId$', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedId$ = of("testId");

      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.selectedItemListId).toBe("testId");
    });

    it('should call getEmptyCreateCustomItemViewModel if formData is falsey', () => {
      const createSpy = spyOn(CreateCustomItemComponent, "getEmptyCreateCustomItemViewModel");
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectCachedCreateCustomItemFormData$ = of(null);

      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalledTimes(1);
    });

    it('should set isSwissRegion from isSwissRegion$', () => {
      const applicationService = TestBed.inject(ApplicationSettingsApiService);
      applicationService.isSwissRegion$ = of(true);

      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isSwissRegion).toBe(true);
    });

    it('should set isEURegion from isEUContent$', () => {
      const applicationService = TestBed.inject(ApplicationSettingsApiService);
      applicationService.isEUContent$ = of(false);

      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isEURegion).toBe(false);
    });

    it('should set isElectricalIndustry from companyIndustry$', () => {
      const applicationService = TestBed.inject(ApplicationSettingsApiService);
      applicationService.companyIndustry$ = of(DiscriminatorIndustry.Electrical);

      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isElectricalIndustry).toBe(true);
    });
  });

  describe("Post-Constructor tests", () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(CreateCustomItemComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('closePanel() should call closeCreateCustomItemModal() method on the item manager facade', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      const itemManagerFacadeSpy = spyOn(itemManagerFacade, 'closeCreateCustomItemModal');

      component.closePanel();
      fixture.detectChanges();
      expect(itemManagerFacadeSpy).toHaveBeenCalled();
    });

    it('should return empty view model when getEmptyCreateCustomItemViewModel is called', () => {
      const expected = <CreateCustomItemFormModel>{
        description: '',
        price: null,
        pricePer: "1",
        labor: null,
        quantityPerUnit: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        material: '',
        itemType: '',
        manufacturer: '',
        quantityIs: QuantityIs.CountBased
      };

      const actual = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      expect(expected).toEqual(jasmine.objectContaining(actual));
    });

    it('should create a form object based on the view model', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      expect(component.customItemForm).toBeDefined();
    });

    it('should format price', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('12345');
      component.formatPrice();
      expect(component.price.value).toBe('12,345.00')
    });

    it('should set price field to error when value is invalid (less than min)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('-99');
      expect(component.price.errors).toBeDefined();
      expect(component.price.errors.min).toBeDefined();
    });

    it('formatPrice should set price to null when value is NaN', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('invalid-price');
      component.formatPrice();
      fixture.detectChanges();
      expect(component.price.value).toBe(null);
    });

    it('should set price field to error when value is invalid (more than max)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('9999999');
      expect(component.price.errors).toBeDefined();
      expect(component.price.errors.max).toBeDefined();
    });

    it('should format labor', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('12345');
      component.formatLabor();
      expect(component.labor.value).toBe('12,345.000')
    });

    it('formatLabor to set labor to null when value is NaN', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('invalid-labor');
      component.formatLabor();
      fixture.detectChanges();
      expect(component.labor.value).toBe(null);
    });

    it('should set labor field to error when value is invalid', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('-99');
      expect(component.labor.errors).toBeDefined();
      expect(component.labor.errors.min).toBeDefined();
    });

    it('should set the price per labor unit to 1 on formatPricePer()', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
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

    it('should set description field to error when value is invalid (no value)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      component.customItemForm = component.createFormObject(viewModel);
      component.description.setValue('');
      component.isFormSubmitted = true;
      fixture.detectChanges();
      expect(component.description.errors).toBeDefined();
      expect(component.description.errors.required).toBeDefined();
    });

    it('should set isFormSubmitted to true on onFormSubmit', () => {
      component.isFormSubmitted = false;
      component.onFormSubmit();

      fixture.detectChanges();

      expect(component.isFormSubmitted).toBeTruthy();
    });

    it('should set isFormSubmitted to false on clearForm', () => {
      component.isFormSubmitted = true;
      component.customItemForm = new FormBuilder().group({});
      component.txtItemDescription = {
        nativeElement: {
          focus: function (){
          }
        }
      };
      component.clearForm();

      fixture.detectChanges();

      expect(component.isFormSubmitted).toBeFalsy();
    });

    it('should focus txtItemDescription on onOpen if txtItemDescription is truthy', () => {
      component.txtItemDescription = {
        nativeElement: {
          focus: function (){
          }
        }
      };
      const focusSpy = spyOn(component.txtItemDescription.nativeElement, "focus");

      fixture.detectChanges();

      component.onOpen();

      expect(focusSpy).toHaveBeenCalled();
    });

    it('should not focus txtItemDescription on onOpen if txtItemDescription is not truthy', () => {
      const element = document.firstElementChild as HTMLElement;
      element.focus();

      component.onOpen();

      expect(document.activeElement.id).toBe(element.id);
    });

    it('should call updateCreateItemFormState on onChange', () => {
      component.customItemForm = new FormBuilder().group({
        description: "description"
      });
      const updateSpy = spyOn(itemManagerFacadeStub, "updateCreateItemFormState");

      fixture.detectChanges();

      component.onChange({});

      expect(updateSpy).toHaveBeenCalled();
    });

    it('should get null if description is undefined', () => {
      component.customItemForm = new FormBuilder().group({});

      fixture.detectChanges();

      expect(component.description).toBeNull();
    });

    it('should get description if description is defined', () => {
      component.customItemForm = new FormBuilder().group({
        description: "description"
      });

      fixture.detectChanges();

      expect(component.description).toBe(component.customItemForm.get("description"));
    });

    it('clearForm() should reset pricePer and quantityIs to their default non-null values', () => {
      component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
      component.customItemForm.controls['pricePer'].setValue('8');
      component.txtItemDescription = { // Mocking input element from within ng-template which the test bed is having trouble accessing
        nativeElement: {
          focus: function (){
          }
        }
      };

      component.clearForm();

      expect(component.customItemForm.controls['quantityIs'].value).toBe(QuantityIs.CountBased);
      expect(component.customItemForm.controls['pricePer'].value).toBe('1');
    });

    describe('size fields', () => {
      it('resetSizeOne() should reset sizeOne field and call setSizeFieldsDisabled()', () => {
        component.customItemForm.controls['sizeOne'].setValue('test');
        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSizeOne();

        expect(component.customItemForm.controls['sizeOne'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('resetsizeTwo() should reset sizeTwo field and call setSizeFieldsDisabled()', () => {
        component.customItemForm.controls['sizeTwo'].setValue('test');
        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSizeTwo();

        expect(component.customItemForm.controls['sizeTwo'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('resetsizeThree() should reset sizeThree field and call setSizeFieldsDisabled()', () => {
        component.customItemForm.controls['sizeThree'].setValue('test');
        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSizeThree();

        expect(component.customItemForm.controls['sizeThree'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('setSizeFieldsDisabled should disable sizeTwo and sizeThree controls if sizeOne has no value', () => {
        component.customItemForm.controls['sizeOne'].setValue("");
        
        component.setSizeFieldsDisabled();
  
        expect(component.customItemForm.controls['sizeTwo'].disabled).toBeTruthy();
        expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo has no value', () => {
        component.customItemForm.controls['sizeOne'].setValue("test");
        component.customItemForm.controls['sizeTwo'].setValue("");
        
        component.setSizeFieldsDisabled();
  
        expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
        expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
      });
    });

    it('setSizeFieldsDisabled should enable sizeTwo control if sizeOne has a value', () => {
      component.customItemForm.controls['sizeOne'].setValue("test");
      component.customItemForm.controls['sizeTwo'].setValue("");
      component.customItemForm.controls['sizeTwo'].disable();
      component.customItemForm.controls['sizeThree'].disable();
      
      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should enable sizeTwo and sizeThree control if sizeOne and sizeTwo have values', () => {
      component.customItemForm.controls['sizeOne'].setValue("test");
      component.customItemForm.controls['sizeTwo'].setValue("test also");
      component.customItemForm.controls['sizeTwo'].disable();
      component.customItemForm.controls['sizeThree'].disable();
      
      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeFalsy();
    });
    
    it('clearForm() should call itemManagerFacade to update form state with default (cleared) form values', () => {
      component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
      component.customItemForm.controls['pricePer'].setValue('8');
      component.txtItemDescription = { // Mocking input element from within ng-template which the test bed is having trouble accessing
        nativeElement: {
          focus: function (){
          }
        }
      };
      component.selectedItemListId = 'testItemListId';

      const updateSpy = spyOn(itemManagerFacadeStub, "updateCreateItemFormState");
  
      component.clearForm();
  
      expect(updateSpy).toHaveBeenCalledWith(jasmine.objectContaining({ pricePer: '1', quantityIs: QuantityIs.CountBased, labor: null }), 'testItemListId');
    });

  });
});
