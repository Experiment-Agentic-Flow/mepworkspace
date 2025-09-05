import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { AddTakeoffItemDetailsComponent } from './add-takeoff-item-details.component';
import { of } from 'rxjs';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('AddTakeoffItemDetailsComponent', () => {
  let component: AddTakeoffItemDetailsComponent;
  let fixture: ComponentFixture<AddTakeoffItemDetailsComponent>;

  beforeEach(async () => {
    const takeoffItemDetailFacade = MockService(QuantityTakeoffItemDetailsFacade, {
      quantityTakeoffItemDetails$: of(null),
      takeoffItemDescription$: of('test'),
      takeoffItemTypeUpdated$: of(QuantityTakeoffItemType.other),
    });

    const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
      getItemTypes: () => <any>[{ id: '1', name: 1 }],
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        FormsModule, ReactiveFormsModule, MockModule(NgSelectModule),
        CommonModule
      ],
      declarations: [AddTakeoffItemDetailsComponent, MockComponent(NgSelectComponent)],
      providers: [
        { provide: QuantityTakeoffItemDetailsFacade, useFactory: () => takeoffItemDetailFacade },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
      ],
      schemas: [ NO_ERRORS_SCHEMA ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    component = fixture.componentInstance;

    component.takeoffItemForm = new FormGroup({});
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update the emit new Description on Description Change', () => {
    let facade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let descSpy = jest.spyOn(facade, 'descriptionUpdated');
    let emitterSpy = jest.spyOn(component.descriptionChanged, 'emit');

    let desc = 'new Desc';
    component.onDescriptionChange(desc);
    expect(descSpy).toHaveBeenCalledExactlyOnceWith(desc);
    expect(emitterSpy).toHaveBeenCalledExactlyOnceWith(desc);
  });

  it('should update the item type on change', () => {
    let facade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let spy = jest.spyOn(facade, 'itemTypeUpdated');
    let emitterSpy = jest.spyOn(component.itemTypeChanged, 'emit');

    component.itemDetailsForm.setValue({ description: 'new', itemType: QuantityTakeoffItemType.other });
    component.onItemTypeChange(QuantityTakeoffItemType.other);
    expect(spy).toHaveBeenCalledExactlyOnceWith(QuantityTakeoffItemType.other);
    expect(emitterSpy).toHaveBeenCalledExactlyOnceWith(QuantityTakeoffItemType.other);
    expect(component.itemType.value).toEqual(QuantityTakeoffItemType.other);
  });

  it('should clear item details when not adding a takeoff element', () => {
    let quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let clearItemDetailsSpy = jest.spyOn(quantityTakeoffItemDetailsFacade, 'clearItemDetails');

    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    component.isAddTakeoffElement = false;
    fixture.detectChanges();
    
    expect(clearItemDetailsSpy).toHaveBeenCalled();
  });

  it('should not clear item details when adding a takeoff element', () => {
    let quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let clearItemDetailsSpy = jest.spyOn(quantityTakeoffItemDetailsFacade, 'clearItemDetails');

    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    component.isAddTakeoffElement = true;
    fixture.detectChanges();

    expect(clearItemDetailsSpy).not.toHaveBeenCalled();
  });

  it('should have whitespace validator on name in form control', () => {
    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    fixture.detectChanges();
    component.takeoffItemForm.controls.takeoffItemDetails.patchValue({ description: 'name', itemType: '' });

    const control = component.takeoffItemForm.controls.takeoffItemDetails['controls']['description'];
    const nameValidator = control.validator(control);

    expect(nameValidator).toEqual(null);
  });
  
  it('should have whitespace validator on empty name in form control', () => {
    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    fixture.detectChanges();
    component.takeoffItemForm.controls.takeoffItemDetails.patchValue({ description: '', itemType: '' });

    const control = component.takeoffItemForm.controls.takeoffItemDetails['controls']['description'];
    const nameValidator = control.validator(control);

    expect(nameValidator).toEqual({ whitespace: true });
  });

  it('should set the takeoff element details', () => {
    let quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let updateParentIdSpy = jest.spyOn(quantityTakeoffItemDetailsFacade, 'updateParentId');
    let descriptionSpy = jest.spyOn(component, 'onDescriptionChange');
    let itemTypeSpy = jest.spyOn(component, 'onItemTypeChange');
    let disableItemTypeSpy = jest.spyOn(component as any, 'disableItemType');
    
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'QTI Description',
      count: { quantityTakeoffId: '1', value: 1, annotationId: 'abc' },
      itemType: 'Wall'
    } as QuantityTakeoffItem;
    
    component.itemTypes = [
      { id: 'Wall', name: 'Wall' },
      { id: 'Other', name: 'Other' }
    ];

    component.isAddTakeoffElement = true;
    component.setTakeoffElementDetails(quantityTakeoffItem);
    
    expect(updateParentIdSpy).toHaveBeenCalledWith(quantityTakeoffItem.id);
    expect(descriptionSpy).toHaveBeenCalled();
    expect(itemTypeSpy).toHaveBeenCalled();
    expect(disableItemTypeSpy).toHaveBeenCalled();
    expect(component.itemDetailsForm.controls.itemType.disabled).toBeTruthy();
  });

  it('should set description with count incremented when setting takeoff element details', () => {
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'QTI Description',
      count: { quantityTakeoffId: '1', value: 2, annotationId: 'abc' },
      itemType: 'Wall'
    } as QuantityTakeoffItem;
    
    component.itemTypes = [
      { id: 'Wall', name: 'Wall' }
    ];

    component.isAddTakeoffElement = true;
    
    // Spy on private method
    const setDescriptionSpy = jest.spyOn(component as any, 'setDescription');
    
    component.setTakeoffElementDetails(quantityTakeoffItem);
    
    expect(setDescriptionSpy).toHaveBeenCalledWith(quantityTakeoffItem);
    expect(component.itemDetailsForm.controls.description.value).toEqual('QTI Description (3)');
  });

  it('should not set takeoff element details when isAddTakeoffElement is false', () => {
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'QTI Description',
      count: { quantityTakeoffId: '1', value: 1, annotationId: 'abc' },
      itemType: 'Wall'
    } as QuantityTakeoffItem;
    
    let quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let updateParentIdSpy = jest.spyOn(quantityTakeoffItemDetailsFacade, 'updateParentId');
    
    component.isAddTakeoffElement = false;
    component.setTakeoffElementDetails(quantityTakeoffItem);
    
    expect(updateParentIdSpy).not.toHaveBeenCalled();
  });

  it('should clean up with unsubscribe on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should initialize data source and add control to form in ngOnInit', () => {
    const addControlSpy = jest.spyOn(component.takeoffItemForm, 'addControl');
    component.ngOnInit();
    expect(component.dataSource).toBeDefined();
    expect(addControlSpy).toHaveBeenCalledWith(
      component.formControlName, 
      component.itemDetailsForm, 
      component['withoutEmit']
    );
  });
});
