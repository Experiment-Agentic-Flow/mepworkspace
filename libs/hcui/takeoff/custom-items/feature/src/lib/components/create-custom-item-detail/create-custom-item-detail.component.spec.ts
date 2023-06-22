import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
  ItemManufacturerComponent,
  ItemTypeComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockRender, MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { CreateCustomItemDetailComponent } from './create-custom-item-detail.component';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';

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

    const expectedForm = new FormGroup([]);
    fixture.componentInstance.takeoffForm = expectedForm;
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(expectedForm);
  });

  describe('description', () => {
    it('should populate the description when takeoff exists', () => {
      const expectedDescription = 'item-description';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ description: expectedDescription } as any);

      initComponent();

      const descriptionComponent = fixture.debugElement.query(By.directive(ItemDescriptionComponent));

      expect(descriptionComponent.attributes['formControlName']).toEqual('description');
      expect(fixture.componentInstance.takeoffForm.controls.description.value).toBe(expectedDescription);
    });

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

  describe('takeoff catalog number', () => {
    it('should populate the catalogNumber when takeoff exists', () => {
      const expectedCatalogNumber = 'catalogNumber';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ catalogNumber: expectedCatalogNumber } as any);

      initComponent();

      const catalogNumberComponent = fixture.debugElement.query(By.directive(ItemCatalogNumberComponent));

      expect(catalogNumberComponent.attributes['formControlName']).toEqual('catalogNumber');
      expect(fixture.componentInstance.takeoffForm.controls.catalogNumber.value).toBe(expectedCatalogNumber);
    });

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

  it('should unsubcribe takeoff data subscription', () => {
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    const takeoffSubject = new Subject<any>();
    sharedTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();
    initComponent();

    fixture.destroy();

    expect(takeoffSubject.observers.length).toEqual(0);
  });

  describe('takeoff item size', () => {
    it('should update state when size dimensions are changed', () => {
      initComponent();

      const sizeDimensions = ['1', 'a', '1/2'];
      component.takeoffForm.controls.sizeDimensions.setValue(sizeDimensions);

      expect(customItemsTakeoffFacade.updateSizeDimensions).toHaveBeenCalledWith(sizeDimensions);
    });
  });

  describe('takeoff item type', () => {
    it('should populate the item type when takeoff exists', () => {
      const itemType = 'itemType';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ itemType: itemType } as any);
      initComponent();

      const itemTypeComponent = fixture.debugElement.query(By.directive(ItemTypeComponent));

      expect(itemTypeComponent.attributes['formControlName']).toEqual('itemType');
      expect(fixture.componentInstance.takeoffForm.controls.itemType.value).toBe(itemType);
    });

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

  describe('takeoff manufacturer', () => {
    it('should populate the manufacturer when takeoff exists', () => {
      const expectedValue = 'manufacturer';
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      sharedTakeoffFacade.activeTakeoff$ = of({ manufacturer: expectedValue } as any);

      initComponent();

      const itemManufacturerComponent = fixture.debugElement.query(By.directive(ItemManufacturerComponent));

      expect(itemManufacturerComponent.attributes['formControlName']).toEqual('manufacturer');
      expect(fixture.componentInstance.takeoffForm.controls.manufacturer.value).toBe(expectedValue);
    });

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
});
