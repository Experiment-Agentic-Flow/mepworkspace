import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AddTakeoffItemQuantitiesComponent } from './add-takeoff-item-quantities.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { QuantityTakeoffItemDetailsFacade, QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { DxNumberBoxModule } from 'devextreme-angular';

describe('AddTakeoffItemQuantitiesComponent', () => {
  let component: AddTakeoffItemQuantitiesComponent;
  let fixture: ComponentFixture<AddTakeoffItemQuantitiesComponent>;
  const takeoffItemQuantitiesFacade = MockService(QuantityTakeoffItemQuantitiesFacade, {
    takeoffItemQuantitiesCount$: of(1),
    takeoffItemQuantitiesElementSurfaceArea$: of(1),
    takeoffItemQuantitiesHeight$: of(1),
    takeoffItemQuantitiesPerimeter$: of(1),
    takeoffItemQuantitiesWidth$: of(1),
  });

  const takeoffItemDetailFacade = MockService(QuantityTakeoffItemDetailsFacade, {
    isItemDescriptionUniqueError$: of(false),
    quantityTakeoffItemDetails$: of(null),
    takeoffItemDescription$: of("test"),
    takeoffItemTypeUpdated$: of("cable"),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule, DxNumberBoxModule],
      declarations: [AddTakeoffItemQuantitiesComponent, ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: QuantityTakeoffItemQuantitiesFacade, useFactory: () => takeoffItemQuantitiesFacade },
        { provide: QuantityTakeoffItemDetailsFacade, useFactory: () => takeoffItemDetailFacade }
      ]
    }).compileComponents();

  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemQuantitiesComponent);
    component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});
    component.takeoffQuantitiesForm.setValue({count : 1, width: 2, height: 3, perimeter: 4, elementSurfaceArea:5});
    fixture.detectChanges();
  });

  it('should create', () => {
    component.takeoffItemForm = new FormGroup({});
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should update the state on count change',()=>{
    expect(component.count).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade,'countUpdated');

    component.onCountChange(2);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on width change',()=>{
    expect(component.width).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade,'widthUpdated');

    component.onWidthChange(3);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on height change',()=>{
    expect(component.height).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade,'heightUpdated');

    component.onHeightChange(1);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on perimeter change',()=>{
    expect(component.perimeter).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade,'perimeterUpdated');

    component.onPerimeterChange(8);
    expect(spy).toHaveBeenCalled();
  });

  it('should update the state on element Surface Area change',()=>{
    expect(component.elementSurfaceArea).toEqual(null);
    let spy = spyOn(takeoffItemQuantitiesFacade,'elementSurfaceAreaUpdated');

    component.onElementSurfaceAreaChange(1);
    expect(spy).toHaveBeenCalled();
  });


});
