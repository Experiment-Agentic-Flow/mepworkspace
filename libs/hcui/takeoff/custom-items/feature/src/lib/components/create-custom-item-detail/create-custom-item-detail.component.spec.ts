import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MEPFormTemplateDirective, TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import {
  CreateCustomItemDetailFacade,
  CustomItemValidationService,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
  ItemManufacturerComponent,
  ItemSizeComponent,
  ItemTypeComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CreateCustomItemDetailComponent } from './create-custom-item-detail.component';

describe('CreateCustomItemDetailComponent', () => {
  let component: CreateCustomItemDetailComponent;
  let fixture: ComponentFixture<CreateCustomItemDetailComponent>;
  let coreTakeoffFacade: CoreTakeoffFacade;
  let createCustomItemDetailFacade: CreateCustomItemDetailFacade;

  beforeEach(async () => {
    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    spyOnAllFunctions(coreTakeoffFacade);
    coreTakeoffFacade.activeTakeoff$ = of({ description: '', catalogNumber: '' } as ActiveTakeoff);

    createCustomItemDetailFacade = MockService(CreateCustomItemDetailFacade);
    spyOnAllFunctions(createCustomItemDetailFacade);
    const stateServiceSpy = {
      selectedEstimateId$: EMPTY,
    };
    const customItemValidationServiceSpy = {
      customItemExists() {
        return EMPTY;
      },
    };
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        StoreModule.forRoot({}),
        FormsModule,
        ReactiveFormsModule,
      ],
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
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: CustomItemValidationService, useValue: customItemValidationServiceSpy },
        { provide: StateService, useValue: stateServiceSpy },
        Store,
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.overrideProvider(CreateCustomItemDetailFacade, { useFactory: () => createCustomItemDetailFacade });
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

      expect(descriptionComponent.isMultiLine).toBeTruthy();
    });

    it('should configure the description as required', () => {
      initComponent();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isRequired).toBeTruthy();
    });

    it('should configure the description as editable', () => {
      initComponent();

      const descriptionComponent = fixture.debugElement
        .query(By.directive(ItemDescriptionComponent))
        .injector.get(ItemDescriptionComponent);

      expect(descriptionComponent.isEditable).toBeTruthy();
    });

    it('should update state when description is changed', () => {
      initComponent();

      const description = 'desc-a';
      fixture.componentInstance.takeoffForm.controls.description.setValue(description, { emitEvent: true });

      expect(coreTakeoffFacade.descriptionUpdated).toHaveBeenCalledWith(description);
    });
  });

  describe('Catalog Number', () => {
    it('should configure the catalog number as editable', () => {
      initComponent();

      const catalogNumberComponent = fixture.debugElement
        .query(By.directive(ItemCatalogNumberComponent))
        .injector.get(ItemCatalogNumberComponent);

      expect(catalogNumberComponent.isEditable).toBeTruthy();
    });

    it('should update state when catalog number is changed', () => {
      initComponent();

      const catalogNumber = '1234';
      fixture.componentInstance.takeoffForm.controls.catalogNumber.setValue(catalogNumber, { emitEvent: true });

      expect(coreTakeoffFacade.catalogNumberUpdated).toHaveBeenCalledWith(catalogNumber);
    });
  });

  describe('Item Size', () => {
    it('should update state when size dimensions are changed', () => {
      initComponent();

      const sizeDimensions = ['1', 'a', '1/2'];
      component.takeoffForm.controls.sizeDimensions.setValue(sizeDimensions);

      expect(createCustomItemDetailFacade.updateSizeDimensions).toHaveBeenCalledWith(sizeDimensions);
    });
  });

  describe('Item type', () => {
    it('should configure the itemType as editable', () => {
      const itemType = 'itemType';
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = of({ itemType: itemType } as any);
      initComponent();

      const itemTypeComponent = fixture.debugElement
        .query(By.directive(ItemTypeComponent))
        .injector.get(ItemTypeComponent);

      expect(itemTypeComponent.isEditable).toBeTruthy();
    });

    it('should update state when item type is changed', () => {
      const itemTypeInitial = 'itemType';
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = of({ itemType: itemTypeInitial } as any);
      initComponent();
      const itemType = '1234';
      fixture.componentInstance.takeoffForm.controls.itemType.setValue(itemType, { emitEvent: true });

      expect(coreTakeoffFacade.itemTypeUpdated).toHaveBeenCalledWith(itemType);
    });
  });

  describe('Manufacturer', () => {
    it('should configure the manufacturer as editable', () => {
      initComponent();

      const itemManufacturerComponent = fixture.debugElement
        .query(By.directive(ItemManufacturerComponent))
        .injector.get(ItemManufacturerComponent);

      expect(itemManufacturerComponent.isEditable).toBeTruthy();
    });

    it('should update state when manufacturer is changed', () => {
      initComponent();

      const manufacturer = '1234';
      fixture.componentInstance.takeoffForm.controls.manufacturer.setValue(manufacturer, { emitEvent: true });

      expect(coreTakeoffFacade.manufacturerUpdated).toHaveBeenCalledWith(manufacturer);
    });
  });

  describe('Item Unique Validation', () => {
    it('should PASS validation if the description has never been edited', () => {
      initComponent();
      jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(false);

      // Act
      component.takeoffForm.controls.description.updateValueAndValidity();

      expect(component.takeoffForm.controls.description.errors).toBeNull();
    });

    it('should PASS validation when the item is reported as being unique', () => {
      const itemExists = false;
      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      jest.spyOn(validationServiceStub, 'customItemExists').mockReturnValue(of(itemExists));
      initComponent();
      jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

      // Act
      component.takeoffForm.controls.description.setValue('description');

      expect(component.takeoffForm.controls.description.errors).toBeNull();
    });

    it('should FAIL validation when the item is reported as not being unique', () => {
      const itemExists = true;
      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      jest.spyOn(validationServiceStub, 'customItemExists').mockReturnValue(of(itemExists));
      initComponent();
      jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

      // Act
      component.takeoffForm.controls.description.setValue('description');

      expect(component.takeoffForm.controls.description.errors).not.toBeNull();
    });

    it('should validate when the item size is edited', () => {
      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      const customItemExistsSpy = jest.spyOn(validationServiceStub, 'customItemExists').mockReturnValue(of(false));
      initComponent();
      jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

      // Act
      component.takeoffForm.controls.sizeDimensions.setValue(['1']);

      expect(customItemExistsSpy).toHaveBeenCalled();
    });

    it('should validate using the current estimateId, description and a concatenated size string', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const estimateId = '123estimateId';
      stateServiceStub.selectedEstimateId$ = of(estimateId);

      const validationServiceStub = TestBed.inject(CustomItemValidationService);
      const customItemExistsSpy = jest.spyOn(validationServiceStub, 'customItemExists').mockReturnValue(of(false));
      initComponent();
      component.takeoffForm.controls.sizeDimensions.setValue(['1', '2', '3']);
      jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

      // Act
      const editedDescription = 'description';
      component.takeoffForm.controls.description.setValue(editedDescription);

      expect(customItemExistsSpy).toHaveBeenCalledWith('_', estimateId, editedDescription, '1x2x3');
    });

    describe('Error Message', () => {
      it('should display a message when the description is not unique ', () => {
        const validationServiceStub = TestBed.inject(CustomItemValidationService);
        jest.spyOn(validationServiceStub, 'customItemExists').mockReturnValue(of(true));

        initComponent();
        jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(true);

        // Act
        component.takeoffForm.controls.description.updateValueAndValidity();
        fixture.detectChanges();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual({
          notUniqueDescriptionSize: true,
        });
      });

      it('should NOT display a message when the assembly description is unique ', () => {
        const validationServiceStub = TestBed.inject(CustomItemValidationService);
        jest.spyOn(validationServiceStub, 'customItemExists').mockReturnValue(of(true));

        initComponent();
        jest.spyOn(component.takeoffForm.controls.description, 'dirty', 'get').mockReturnValue(false);

        // Act
        component.takeoffForm.controls.description.updateValueAndValidity();
        fixture.detectChanges();

        expect(fixture.componentInstance.takeoffForm.controls.description.errors).toEqual(null);
      });
    });
  });
});
