import { CdkTrapFocus } from '@angular/cdk/a11y';
import { DecimalPipe } from '@angular/common';
import { Directive } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { CreateCustomItemFormModel, ItemManagerFacade, QuantityIs } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { CreateCustomItemComponent } from './create-custom-item.component';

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
      declarations: [ CreateCustomItemComponent ],
      providers: [
        DecimalPipe,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: ApplicationSettingsApiService, useFactory: () => applicationSettingsApiService },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: CdkTrapFocus, useFactory: () => CdkTrapFocusStubDirective }
      ]
    })
    .compileComponents();
  }));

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

  it('should return empty view model when getEmptyCreateCustomItemViewModel is called', () =>{
    const expected = <CreateCustomItemFormModel>{
      description: '',
      price: null,
      pricePer: "1",
      labor: null,
      quantityPerUnit: null,
      sizeOne:'',
      sizeTwo: '',
      sizeThree: '',
      material: '',
      itemType: '',
      manufacturer: '',
      quantityIs: QuantityIs.CountBased
    };

    const actual =  CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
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

  it('clearForm() should reset pricePer and quantityIs to their default non-null values', () => {
    component.customItemForm.controls['quantityIs'].setValue(QuantityIs.LengthBased);
    component.customItemForm.controls['pricePer'].setValue('8');
    component.txtItemDescription = { // Mocking input element from within ng-template which the test bed is having trouble accessing
      nativeElement: {
        focus: function() {}
      }
    };

    component.clearForm();

    expect(component.customItemForm.controls['quantityIs'].value).toBe(QuantityIs.CountBased);
    expect(component.customItemForm.controls['pricePer'].value).toBe('1');
  });
});
