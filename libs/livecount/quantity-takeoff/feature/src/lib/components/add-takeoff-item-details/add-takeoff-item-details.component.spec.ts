import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { AddTakeoffItemDetailsComponent } from './add-takeoff-item-details.component';
import { EMPTY, of } from 'rxjs';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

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

    const quantityTakeoffItemQuantitiesFacadeStub = MockService(QuantityTakeoffItemQuantitiesFacade, {
      quantitiesResolved$: EMPTY,
      takeoffItemQuantitiesDetails$: EMPTY,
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
        FormsModule, ReactiveFormsModule, MockModule(NgSelectModule)
      ],
      declarations: [AddTakeoffItemDetailsComponent, MockComponent(NgSelectComponent)],
      providers: [
        { provide: QuantityTakeoffItemDetailsFacade, useFactory: () => takeoffItemDetailFacade },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffItemQuantitiesFacade, useFactory: () => quantityTakeoffItemQuantitiesFacadeStub },
      ],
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
    let descSpy = spyOn(facade, 'descriptionUpdated');
    let emitterSpy = spyOn(component.descriptionChanged, 'emit');

    let desc = 'new Desc';
    component.onDescriptionChange(QuantityTakeoffItemType.other);
    expect(descSpy).toHaveBeenCalledOnceWith(desc);
    expect(emitterSpy).toHaveBeenCalledOnceWith(desc);
  });

  it('should update the updated Item type on change ', () => {
    let facade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let spy = spyOn(facade, 'itemTypeUpdated');
    let emitterSpy = spyOn(component.itemTypeChanged, 'emit');

    component.itemDetailsForm.setValue({ description: 'new', itemType: QuantityTakeoffItemType.other });
    component.onItemTypeChange(QuantityTakeoffItemType.other);
    expect(spy).toHaveBeenCalledOnceWith(QuantityTakeoffItemType.other);
    expect(emitterSpy).toHaveBeenCalledOnceWith(QuantityTakeoffItemType.other);
    expect(component.itemType.value).toEqual(QuantityTakeoffItemType.other);
  });

  it('should clear item details', () => {
    let quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let clearItemDetailsSpy = spyOn(quantityTakeoffItemDetailsFacade, 'clearItemDetails');

    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    fixture.detectChanges();
    
    component.isAddTakeoffElement = false;
    expect(clearItemDetailsSpy).toHaveBeenCalled();
  });


  it('should not clear item details', () => {
    let quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let clearItemDetailsSpy = spyOn(quantityTakeoffItemDetailsFacade, 'clearItemDetails');

    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    fixture.detectChanges();
    
    component.isAddTakeoffElement = true;
    expect(clearItemDetailsSpy).toHaveBeenCalled();
  });

  it('should disable item type control when atleast one quantity has been resolved', () => {
    let quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.quantitiesResolved$ = of({ quantityName: 'count' });

    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    fixture.detectChanges();

    expect(component.itemDetailsForm.controls.itemType.disabled).toBeTruthy();
  });

  it('should enable item type control when all quantities annotations has been cleared', () => {
    let quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.quantitiesResolved$ = of({ quantityName: 'count' });

    let fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    let component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    fixture.detectChanges();

    expect(component.itemDetailsForm.controls.itemType.disabled).toBeTruthy();
    expect(component.isAddTakeoffElement).toBeFalsy();
    quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$ = of({
      count: undefined,
      elementSurfaceArea: { quantityTakeoffId: '1', value: 1, annotationId: undefined },
      height: undefined,
      perimeter: undefined,
      width: undefined,
      bottomSurfaceArea: undefined,
      edgePerimeter: undefined,
      edgeSurfaceArea: undefined,
      endsSurfaceArea: undefined,
      floorSurfaceArea: undefined,
      grossVolume: undefined,
      holeCount: undefined,
      holePerimeter: undefined,
      holeSurfaceArea: undefined,
      length: undefined,
      netVolume: undefined,
      oppositeReferenceSideOpeningSurfaceArea: undefined,
      oppositeReferenceSideSurfaceArea: undefined,
      referenceSideOpeningSurfaceArea: undefined,
      referenceSideSurfaceArea: undefined,
      sideSurfaceArea: undefined,
      topSurfaceArea: undefined,
      treadSurfaceArea: undefined,
      verticalSurfaceArea: undefined
    });

    fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});

    fixture.detectChanges();

    expect(component.itemDetailsForm.controls.itemType.enabled).toBeTruthy();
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

  it('should enable item type', () => {
    fixture.detectChanges();

    expect(component.itemDetailsForm.controls.itemType.disabled);
  });

  it('should disable item type', () => {
    fixture.detectChanges();

    expect(component.itemDetailsForm.controls.itemType.enabled);
  });

  it('should set the takeoff element details', () => {
    let quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let updateParentIdSpy = spyOn(quantityTakeoffItemDetailsFacade, 'updateParentId');
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'QTI Description',
      count: { quantityTakeoffId: '1', value: 1, annotationId: 'abc' },
    } as QuantityTakeoffItem;
    component.setTakeoffElementDetails(quantityTakeoffItem);
    component.isAddTakeoffElement = true;
    component.setDescription(quantityTakeoffItem);
    component.setItemType(quantityTakeoffItem);
    expect(updateParentIdSpy).toHaveBeenCalled();
  });

  it('should set description for takeoff element', () => {
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'Description',
      count: { quantityTakeoffId: '1', value: 1, annotationId: 'abc' },
    } as QuantityTakeoffItem;
    component.setDescription(quantityTakeoffItem);
    const description = 'Description (2)';
    component.itemDetailsForm.controls.description.setValue(description);
    component.onDescriptionChange(description);
  });

  it('should set the item type for takeoff element', () => {
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'QTI Description',
      count: { quantityTakeoffId: '1', value: 1, annotationId: 'abc' },
    } as QuantityTakeoffItem;
    component.setItemType(quantityTakeoffItem);
    let itemType = component.itemTypes.find((type) => type.id === quantityTakeoffItem.itemType).id;
    component.itemDetailsForm.controls.itemType.setValue(itemType);
    component.onItemTypeChange(itemType);
    component.disableItemType();
  });
});
