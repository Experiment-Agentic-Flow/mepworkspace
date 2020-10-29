import { CdkTrapFocus } from '@angular/cdk/a11y';
import { DecimalPipe } from '@angular/common';
import { DebugElement, Directive } from '@angular/core';
import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { CreateCustomItemFormModel, ItemManagerFacade, QuantityIs } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { SliderPanelComponent } from '@hcworkspace/ui-common';
import { CreateCustomItemComponent } from './create-custom-item.component';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('CreateCustomItemComponent', () => {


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
    createCustomItemSuccess$: of({}),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
    loadItemList() { },
    setHeader(header: string) { },
    setBreadcrumbs(breadcrumbs: string) { },
    openCreateCustomItemModal: () => { },
    closeCreateCustomItemModal: () => { },
    updateCreateItemFormState: () => { },
    createCustomItem: () => { },
  };

  const applicationSettingsApiService: ApplicationSettingsApiService = <any>{
    isSwissRegion$: of(),
    isEUContent$: of(),
    companyIndustry$: of()
  };
  @Directive({ selector: '[cdkTrapFocus]' })
  class CdkTrapFocusStubDirective {
  }

  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach((() => {
    TestBed.configureTestingModule({
      declarations: [CreateCustomItemComponent, MockComponent(SliderPanelComponent)],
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

      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.selectedItemListId).toBe("testId");
    });

    it('should call getEmptyCreateCustomItemViewModel if formData is falsey', () => {
      const createSpy = spyOn(CreateCustomItemComponent, "getEmptyCreateCustomItemViewModel");
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectCachedCreateCustomItemFormData$ = of(null);

      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalledTimes(1);
    });

    it('should set isSwissRegion from isSwissRegion$', () => {
      const applicationService = TestBed.inject(ApplicationSettingsApiService);
      applicationService.isSwissRegion$ = of(true);

      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isSwissRegion).toBe(true);
    });

    it('should set isEURegion from isEUContent$', () => {
      const applicationService = TestBed.inject(ApplicationSettingsApiService);
      applicationService.isEUContent$ = of(false);

      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isEURegion).toBe(false);
    });

    it('should set isElectricalIndustry from companyIndustry$', () => {
      const applicationService = TestBed.inject(ApplicationSettingsApiService);
      applicationService.companyIndustry$ = of(DiscriminatorIndustry.Electrical);

      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isElectricalIndustry).toBe(true);
    });
  });

  describe("Post-Constructor tests", () => {
    it('should create', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      expect(component).toBeTruthy();
    });

    it('closePanel() should call closeCreateCustomItemModal() method on the item manager facade', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      const itemManagerFacadeSpy = spyOn(itemManagerFacade, 'closeCreateCustomItemModal');
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.closePanel();
      fixture.detectChanges();
      expect(itemManagerFacadeSpy).toHaveBeenCalled();
    });

    it('should return empty view model when getEmptyCreateCustomItemViewModel is called', () => {
      const expected = <CreateCustomItemFormModel>{
        description: '',
        price: 0,
        pricePer: "1",
        labor: 0,
        quantityPerUnit: 0,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        sizes: [],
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
      expect(component.price.value).toBe('12,345.00')
    });

    it('should set price field to error when value is invalid (less than min)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('-99');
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
      expect(component.price.value).toBe(null);
    });

    it('should set price field to error when value is invalid (more than max)', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm = component.createFormObject(viewModel);
      component.price.setValue('9999999');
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
      expect(component.labor.value).toBe('12,345.000')
    });

    it('formatLabor to set labor to null when value is NaN', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('invalid-labor');
      component.formatLabor();
      fixture.detectChanges();
      expect(component.labor.value).toBe(null);
    });

    it('should set labor field to error when value is invalid', () => {
      const viewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = component.createFormObject(viewModel);
      component.labor.setValue('-99');
      expect(component.labor.errors).toBeDefined();
      expect(component.labor.errors.min).toBeDefined();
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
      component.txtItemDescription = {
        nativeElement: {
          focus: function () {
          }
        }
      };
      component.clearForm();

      fixture.detectChanges();

      expect(component.isFormSubmitted).toBeFalsy();
    });

    it('should focus txtItemDescription on onOpen if txtItemDescription is truthy', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      fixture.detectChanges();

      component.txtItemDescription = {
        nativeElement: {
          focus: function () {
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
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      element.focus();

      component.onOpen();

      expect(document.activeElement.id).toBe(element.id);
    });

    it('should call updateCreateItemFormState on onChange', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = new FormBuilder().group({
        description: "description"
      });
      const updateSpy = spyOn(itemManagerFacadeStub, "updateCreateItemFormState");

      fixture.detectChanges();

      component.onChange({});

      expect(updateSpy).toHaveBeenCalled();
    });

    it('should get null if description is undefined', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = new FormBuilder().group({});

      fixture.detectChanges();

      expect(component.description).toBeNull();
    });

    it('should get description if description is defined', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm = new FormBuilder().group({
        description: "description"
      });

      fixture.detectChanges();

      expect(component.description).toBe(component.customItemForm.get("description"));
    });

    it('clearForm() should reset pricePer and quantityIs to their default non-null values', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

      component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
      component.customItemForm.controls['pricePer'].setValue('8');
      component.txtItemDescription = { // Mocking input element from within ng-template which the test bed is having trouble accessing
        nativeElement: {
          focus: function () {
          }
        }
      };

      component.clearForm();

      expect(component.customItemForm.controls['quantityIs'].value).toBe(QuantityIs.CountBased);
      expect(component.customItemForm.controls['pricePer'].value).toBe('1');
    });

    describe('size fields', () => {
      it('resetSizeOne() should reset sizeOne field and call setSizeFieldsDisabled()', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.customItemForm.controls['sizeOne'].setValue('test');
        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSizeOne();

        expect(component.customItemForm.controls['sizeOne'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('resetsizeTwo() should reset sizeTwo field and call setSizeFieldsDisabled()', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.customItemForm.controls['sizeTwo'].setValue('test');
        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSizeTwo();

        expect(component.customItemForm.controls['sizeTwo'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('resetsizeThree() should reset sizeThree field and call setSizeFieldsDisabled()', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.customItemForm.controls['sizeThree'].setValue('test');
        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSizeThree();

        expect(component.customItemForm.controls['sizeThree'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('setSizeFieldsDisabled should disable sizeTwo and sizeThree controls if sizeOne has no value', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.customItemForm.controls['sizeOne'].setValue("");
        
        component.setSizeFieldsDisabled();
  
        expect(component.customItemForm.controls['sizeTwo'].disabled).toBeTruthy();
        expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo has no value', () => {
        const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
        const component: CreateCustomItemComponent = fixture.componentInstance;
        component.customItemForm.controls['sizeOne'].setValue("test");
        component.customItemForm.controls['sizeTwo'].setValue("");
        
        component.setSizeFieldsDisabled();
  
        expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
        expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
      });
    });

    it('setSizeFieldsDisabled should enable sizeTwo control if sizeOne has a value', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm.controls['sizeOne'].setValue("test");
      component.customItemForm.controls['sizeTwo'].setValue("");
      component.customItemForm.controls['sizeTwo'].disable();
      component.customItemForm.controls['sizeThree'].disable();
      
      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should enable sizeTwo and sizeThree control if sizeOne and sizeTwo have values', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      component.customItemForm.controls['sizeOne'].setValue("test");
      component.customItemForm.controls['sizeTwo'].setValue("test also");
      component.customItemForm.controls['sizeTwo'].disable();
      component.customItemForm.controls['sizeThree'].disable();
      
      component.setSizeFieldsDisabled();

      expect(component.customItemForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.customItemForm.controls['sizeThree'].disabled).toBeFalsy();
    });
    
    it('clearForm() should call itemManagerFacade to update form state with default (cleared) form values', () => {
      
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;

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

  describe('onFormSubmit', () => {

    it('should call clearForm if the item was created successfully ', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.createCustomItemSuccess$ = of(<any>{ id: "successfull" });

      spyOn(component, "clearForm");

      component.onFormSubmit();
      fixture.detectChanges();
      expect(component.clearForm).toHaveBeenCalled();
    });

    it('should not call clearForm if the item was not created successfully ', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.createCustomItemSuccess$ = of(null);

      spyOn(component, "clearForm");

      component.onFormSubmit();
      fixture.detectChanges();
      expect(component.clearForm).not.toHaveBeenCalled();
    });

    it('should call createCustomItem', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.createCustomItemSuccess$ = of(null);

      spyOn(itemManagerFacade, "createCustomItem");

      component.onFormSubmit();
      fixture.detectChanges();
      expect(itemManagerFacade.createCustomItem).toHaveBeenCalled();
    });

    it('should call createCustomItem, setting price and labor to 0 if is null', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.createCustomItemSuccess$ = of(null);
      itemManagerFacade.selectedId$ = of("");

      component.customItemForm.value.price = null;
      component.customItemForm.value.labor = null;

      component.onFormSubmit();
      fixture.detectChanges();

      expect(component.customItemForm.value.price).toEqual(0);
      expect(component.customItemForm.value.labor).toEqual(0);

    });

    it('should call createCustomItem, not changing price and labor if not null', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.createCustomItemSuccess$ = of(null);
      itemManagerFacade.selectedId$ = of("");
      component.customItemForm.value.price = 85.25;
      component.customItemForm.value.labor = 72.45;

      component.onFormSubmit();
      fixture.detectChanges();

      expect(component.customItemForm.value.price).toEqual(85.25);
      expect(component.customItemForm.value.labor).toEqual(72.45);

    });

    it('should call createCustomItem, setting itemListId to selectedItemListId', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.createCustomItemSuccess$ = of(null);

      component.customItemForm.value.itemListId = null;
      component.selectedItemListId = "test123"

      fixture.detectChanges();
      component.onFormSubmit();

      expect(component.customItemForm.value.itemListId).toEqual("test123");
    });

    it('should call createCustomItem, setting the sizes array to the values from size one, size two and size three and selected size to sizeone value', () => {
      const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
      const component: CreateCustomItemComponent = fixture.componentInstance;
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.createCustomItemSuccess$ = of(null);
      itemManagerFacade.selectedId$ = of("");

      component.customItemForm.value.sizeOne = "1 metre";
      component.customItemForm.value.sizeTwo = "10 foot";
      component.customItemForm.value.sizeThree = "5 yards";


      spyOn(itemManagerFacade, "createCustomItem");
      component.onFormSubmit();
      fixture.detectChanges();
      expect(component.customItemForm.value.sizes).toEqual(['1 metre', '10 foot', '5 yards']);
    });

    // it('should set price and labor to 0 if is null', () => {
    //   const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
    //   const component: CreateCustomItemComponent = fixture.componentInstance;

    //   component.customItemForm.value.price = null;
    //   component.customItemForm.value.labor = null;

    //   component.onFormSubmit();

    //   expect(component.customItemForm.value.price).toEqual(0);
    //   expect(component.customItemForm.value.labor).toEqual(0);
    // });

    // it('should not set price and labor to 0 if value is not null', () => {
    //   const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
    //   const component: CreateCustomItemComponent = fixture.componentInstance;

    //   component.customItemForm.value.price = 25.2;
    //   component.customItemForm.value.labor = 89.75;

    //   component.onFormSubmit();

    //   expect(component.customItemForm.value.price).toEqual(25.2);
    //   expect(component.customItemForm.value.labor).toEqual(89.75);
    // });


    //******************************************************************* */
    //Reinstate when the button appearing and dissapearing is fixed
    // fit('should call onFormSubmit when the Create button is clicked',fakeAsync(() => {
    //   const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
    //   const component: CreateCustomItemComponent = fixture.componentInstance;
    //   fixture.detectChanges();

    //   spyOn(component, 'onFormSubmit');

    //   const sliderPanel: DebugElement = fixture.debugElement.query(By.css('#create-item-side-panel'));
    //   const createButton = sliderPanel.query((de)=> de.nativeElement.id === "btnCreateNewCustomItem");
    //   //const createButton = fixture.debugElement.queryAllNodes(By.css('#btnCreateNewCustomItem'));
    //   console.log(createButton);

    //   //createButton.triggerEventHandler('click', null);

    //   tick();

    //   expect(component.onFormSubmit).toHaveBeenCalled();
    // }));

    // it('should click Set button', async(() => {
    //   const fixture: ComponentFixture<CreateCustomItemComponent> = TestBed.createComponent(CreateCustomItemComponent);
    //   const component: CreateCustomItemComponent = fixture.componentInstance;

    //   fixture.detectChanges();

    //   const createButton = fixture.debugElement.query(By.css('#btnCreateNewCustomItem'));
    //   createButton.triggerEventHandler('click', null);
    //   fixture.detectChanges();

    //   fixture.whenStable().then(() => {
    //     expect(component.onFormSubmit).toHaveBeenCalled();
    //   });
    // }));

  });

});
