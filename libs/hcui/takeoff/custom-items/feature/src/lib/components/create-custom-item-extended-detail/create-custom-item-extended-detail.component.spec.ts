import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ItemManufacturerComponent, ItemTypeComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { CreateCustomItemExtendedDetailComponent } from './create-custom-item-extended-detail.component';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';

describe('CreateCustomItemExtendedDetailComponent', () => {
  let component: CreateCustomItemExtendedDetailComponent;
  let fixture: ComponentFixture<CreateCustomItemExtendedDetailComponent>;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let sharedTakeoffFacade: SharedTakeoffFacade;

  beforeEach(async () => {
    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    spyOnAllFunctions(customItemsTakeoffFacade);

    sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    spyOnAllFunctions(sharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = of({ description: '', catalogNumber: '', itemType: '' } as ActiveTakeoff);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), FormsModule, ReactiveFormsModule],
      declarations: [
        CreateCustomItemExtendedDetailComponent,
        MockComponent(ItemSizeComponent),
        MockComponent(ItemTypeComponent),
        MockComponent(ItemManufacturerComponent),
      ],
      providers: [
        { provide: CustomItemsTakeoffFacade, useFactory: () => customItemsTakeoffFacade },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        Store,
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateCustomItemExtendedDetailComponent);
    component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the extended detail formGroup to the inputted takeoff form', () => {
    const expectedForm = new FormGroup([]);
    initComponent();
    component.takeoffForm = expectedForm;
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(expectedForm);
  });

  describe('setupTakeoffForm', () => {
    it('should add sizeDimensions as control to the takeoffForm', () => {
      initComponent();

      const itemSizeComponent = fixture.debugElement.query(By.directive(ItemSizeComponent));

      expect(itemSizeComponent.attributes['formControlName']).toEqual('sizeDimensions');
    });

    it('should configure the sizeDimensions as editable', () => {
      initComponent();
      const itemSizeComponent = fixture.debugElement
        .query(By.directive(ItemSizeComponent))
        .injector.get(ItemSizeComponent);

      expect(itemSizeComponent.isEditable).toBeTrue();
    });
  });

  describe('updateTakeoffOnFormChange', () => {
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

  it('should unsubcribe takeoff data subscription', () => {
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    const takeoffSubject = new Subject<any>();
    sharedTakeoffFacade.activeTakeoff$ = takeoffSubject.asObservable();
    initComponent();

    fixture.destroy();
    expect(takeoffSubject.observers.length).toEqual(0);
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
});
