import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  CustomItemsTakeoffFacade, CustomItemValidationService
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
  ItemManufacturerComponent,
  ItemTypeComponent
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { MockComponent, MockDirective, MockRender, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CreateCustomItemDetailComponent } from './create-custom-item-detail.component';

describe('CreateCustomItemDetailComponent', () => {
  let component: CreateCustomItemDetailComponent;
  let fixture: ComponentFixture<CreateCustomItemDetailComponent>;
  let sharedTakeoffFacade: SharedTakeoffFacade;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;

  beforeEach(async () => {
    sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    spyOnAllFunctions(sharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = of({ description: '', catalogNumber: '' } as ActiveTakeoff);

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    spyOnAllFunctions(customItemsTakeoffFacade);
    const stateServiceSpy = {
      selectedEstimateId$: EMPTY,
    };
    const customItemValidationServiceSpy = {
      customItemExists() {
        return EMPTY;
      },
    };
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        CreateCustomItemDetailComponent,
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(TakeoffMeasureComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(ItemSizeComponent),
        MockComponent(ItemTypeComponent),
        MockComponent(ItemManufacturerComponent),
      ],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: CustomItemsTakeoffFacade, useFactory: () => customItemsTakeoffFacade },
        { provide: CustomItemValidationService, useValue: customItemValidationServiceSpy },
        { provide: StateService, useValue: stateServiceSpy },
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateCustomItemDetailComponent);
    component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the detail formGroup to the inputted takeoff form', () => {
    initComponent();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(fixture.componentInstance.takeoffForm);
  });

  describe('Description', () => {
    it('should configure the description to be multiline', () => {
      initComponent();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isMultiLine).toBeTrue();
    });

    it('should configure the description as required', () => {
      initComponent();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isRequired).toBeTrue();
    });

    it('should configure the description as editable', () => {
      initComponent();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isEditable).toBeTrue();
    });

    it('should update state when description is changed', () => {
      initComponent();

      const description = 'desc-a';
      fixture.componentInstance.takeoffForm.controls.description.setValue(description, { emitEvent: true });

      expect(sharedTakeoffFacade.updateTakeoffDescription).toHaveBeenCalledWith(description);
    });
  });

  describe('Catalog Number', () => {
    it('should configure the catalog number as editable', () => {
      initComponent();

      const catalogNumberComponent = fixture.debugElement
        .query(By.directive(ItemCatalogNumberComponent))
        .injector.get(ItemCatalogNumberComponent);

      expect(catalogNumberComponent.isEditable).toBeTrue();
    });

    it('should update state when catalog number is changed', () => {
      initComponent();

      const catalogNumber = '1234';
      fixture.componentInstance.takeoffForm.controls.catalogNumber.setValue(catalogNumber, { emitEvent: true });

      expect(sharedTakeoffFacade.updateTakeoffCatalogNumber).toHaveBeenCalledWith(catalogNumber);
    });
  });

  describe('Item Size', () => {
    it('should update state when size dimensions are changed', () => {
      initComponent();

      const sizeDimensions = ['1', 'a', '1/2'];
      component.takeoffForm.controls.sizeDimensions.setValue(sizeDimensions);

      expect(customItemsTakeoffFacade.updateSizeDimensions).toHaveBeenCalledWith(sizeDimensions);
    });
  });

  describe('Item type', () => {
    it('should configure the itemType as editable', () => {
      const itemType = 'itemType';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ itemType: itemType } as any);
      initComponent();

      const itemTypeComponent = fixture.debugElement
        .query(By.directive(ItemTypeComponent))
        .injector.get(ItemTypeComponent);

      expect(itemTypeComponent.isEditable).toBeTrue();
    });

    it('should update state when item type is changed', () => {
      const itemTypeInitial = 'itemType';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ itemType: itemTypeInitial } as any);
      initComponent();
      const itemType = '1234';
      fixture.componentInstance.takeoffForm.controls.itemType.setValue(itemType, { emitEvent: true });

      expect(sharedTakeoffFacade.updateTakeoffItemType).toHaveBeenCalledWith(itemType);
    });
  });

  describe('Manufacturer', () => {
    it('should configure the manufacturer as editable', () => {
      initComponent();

      const itemManufacturerComponent = fixture.debugElement
        .query(By.directive(ItemManufacturerComponent))
        .injector.get(ItemManufacturerComponent);

      expect(itemManufacturerComponent.isEditable).toBeTrue();
    });

    it('should update state when manufacturer is changed', () => {
      initComponent();

      const manufacturer = '1234';
      fixture.componentInstance.takeoffForm.controls.manufacturer.setValue(manufacturer, { emitEvent: true });

      expect(sharedTakeoffFacade.updateTakeoffManufacturer).toHaveBeenCalledWith(manufacturer);
    });
  });

  describe('Automatic Fittings', () => {
    it('should show auto fittings when enabled', () => {
      const params = {
        takeoffForm: new FormGroup([]),
        isAutoFittingsEnabled: true,
      };
      const fixture = MockRender(CreateCustomItemDetailComponent, params);
      fixture.detectChanges();

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).not.toBeNull();
    });

    it('should hide auto fittings when disabled', () => {
      const params = {
        takeoffForm: new FormGroup([]),
        isAutoFittingsEnabled: false,
      };

      const fixture = MockRender(CreateCustomItemDetailComponent, params);
      fixture.detectChanges();

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).toBeNull();
    });
  });

  describe('Item Unique Validation', () => {
    it('should PASS validation if the description has never been edited', () => {
      initComponent();
      spyOnProperty(component.takeoffForm.controls.description, 'dirty').and.returnValue(false);
      
      // Act
      component.takeoffForm.controls.description.updateValueAndValidity();
      
      expect(component.takeoffForm.controls.description.errors).toBeNull();
    });

    it('should PASS validation when the item is reported as being unique', () => {
      const itemExists = false;
      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      spyOn(validationServiceStub, 'customItemExists').and.returnValue(of(itemExists));
      initComponent();
      spyOnProperty(component.takeoffForm.controls.description, 'dirty').and.returnValue(true);

      // Act
      component.takeoffForm.controls.description.setValue('description');

      expect(component.takeoffForm.controls.description.errors).toBeNull();
    });

    it('should FAIL validation when the item is reported as not being unique', () => {
      const itemExists = true;
      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      spyOn(validationServiceStub, 'customItemExists').and.returnValue(of(itemExists));
      initComponent();
      spyOnProperty(component.takeoffForm.controls.description, 'dirty').and.returnValue(true);

      // Act
      component.takeoffForm.controls.description.setValue('description');

      expect(component.takeoffForm.controls.description.errors).not.toBeNull();
    });

    it('should validate when the item size is edited', () => {
      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      const customItemExistsSpy = spyOn(validationServiceStub, 'customItemExists').and.returnValue(of(false));
      initComponent();
      spyOnProperty(component.takeoffForm.controls.description, 'dirty').and.returnValue(true);

      // Act
      component.takeoffForm.controls.sizeDimensions.setValue(['1']);
      
      expect(customItemExistsSpy).toHaveBeenCalled();
    });

    it('should validate using the current estimateId, description and a concatenated size string', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const estimateId = '123estimateId';
      stateServiceStub.selectedEstimateId$ = of(estimateId);

      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      const customItemExistsSpy = spyOn(validationServiceStub, 'customItemExists').and.returnValue(of(false));
      initComponent();
      component.takeoffForm.controls.sizeDimensions.setValue(['1', '2', '3']);
      spyOnProperty(component.takeoffForm.controls.description, 'dirty').and.returnValue(true);
      
      // Act
      const editedDescription = 'description';
      component.takeoffForm.controls.description.setValue(editedDescription);

      expect(customItemExistsSpy).toHaveBeenCalledWith('_', estimateId, editedDescription, '1x2x3');
    });

    describe('Error Message', () => {
      it('should display a message when the description is not unique ', () => {
        const validationServiceStub = TestBed.inject(CustomItemValidationService);
        spyOn(validationServiceStub, 'customItemExists').and.returnValue(of(true));

        initComponent();
        spyOnProperty(component.takeoffForm.controls.description, 'dirty').and.returnValue(true);

        // Act
        component.takeoffForm.controls.description.updateValueAndValidity();
        fixture.detectChanges();

        const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescriptionSize']`))
          .nativeElement as HTMLDivElement;
        expect(errorElement.innerText).toEqual('en.takeoffCustomItemsFeature.itemDescriptionAndSizeMustBeUniqueShort');
      });

      it('should NOT display a message when the assembly description is unique ', () => {
        const validationServiceStub = TestBed.inject(CustomItemValidationService);
        spyOn(validationServiceStub, 'customItemExists').and.returnValue(of(true));

        initComponent();
        spyOnProperty(component.takeoffForm.controls.description, 'dirty').and.returnValue(false);

        // Act
        component.takeoffForm.controls.description.updateValueAndValidity();
        fixture.detectChanges();

        const errorElement = fixture.debugElement.query(By.css(`[data-test-error='notUniqueDescriptionSize']`));
        expect(errorElement).toBeNull();
      });
    });
  });
});
