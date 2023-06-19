import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AddTakeoffItemQuantitiesComponent } from './add-takeoff-item-quantities.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { DxNumberBoxModule } from 'devextreme-angular';
import { StateService } from '../../application-services/state.service';

describe('AddTakeoffItemQuantitiesComponent', () => {
  let component: AddTakeoffItemQuantitiesComponent;
  let fixture: ComponentFixture<AddTakeoffItemQuantitiesComponent>;
  const takeoffItemQuantitiesFacade = MockService(QuantityTakeoffItemQuantitiesFacade, {
    takeoffItemQuantitiesCount$: of(undefined),
    takeoffItemQuantitiesElementSurfaceArea$: of(undefined),
    takeoffItemQuantitiesHeight$: of(undefined),
    takeoffItemQuantitiesPerimeter$: of(undefined),
    takeoffItemQuantitiesWidth$: of(undefined),
    updateQuantityTakeoffCount$: of(undefined),
    updateQuantityTakeoffWidth$: of(undefined),
    updateQuantityTakeoffHeight$: of(undefined),
    updateQuantityTakeoffPerimeter$: of(undefined),
    updateQuantityTakeoffElementSurfaceArea$: of(undefined),
    quantitiesResolved$: EMPTY,
    getInActiveQuantityName$: EMPTY,
  });

  const takeoffItemDetailFacade = MockService(QuantityTakeoffItemDetailsFacade, {
    isItemDescriptionUniqueError$: of(false),
    quantityTakeoffItemDetails$: of(null),
    takeoffItemDescription$: of('test'),
    takeoffItemTypeUpdated$: of(1),
  });

  const stateServiceStub = MockService(StateService, {
    currentAnnotation$: EMPTY,
  })

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule, DxNumberBoxModule],
      declarations: [AddTakeoffItemQuantitiesComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: QuantityTakeoffItemQuantitiesFacade, useFactory: () => takeoffItemQuantitiesFacade },
        { provide: QuantityTakeoffItemDetailsFacade, useFactory: () => takeoffItemDetailFacade },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemQuantitiesComponent);
    component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});
    component.takeoffQuantitiesForm.setValue({ count: 1, width: 2, height: 3, perimeter: 4, elementSurfaceArea: 5 });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update the state on count change', () => {
    expect(component.count).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade, 'countUpdated');

    component.onCountChange(2);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on width change', () => {
    expect(component.width).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade, 'widthUpdated');

    component.onWidthChange(3);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on height change', () => {
    expect(component.height).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade, 'heightUpdated');

    component.onHeightChange(1);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on perimeter change', () => {
    expect(component.perimeter).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade, 'perimeterUpdated');

    component.onPerimeterChange(8);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on element Surface Area change', () => {
    expect(component.elementSurfaceArea).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade, 'elementSurfaceAreaUpdated');

    component.onElementSurfaceAreaChange(1);
    expect(spy).toHaveBeenCalled();
  });
});
