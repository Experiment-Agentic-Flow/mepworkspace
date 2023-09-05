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
import { QuantityTakeoffItemType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ColumnNames } from '../takeoff-item-grid/configuration/takeoff-item-grid-config';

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
    takeoffItemTypeUpdated$: EMPTY,
  });

  const stateServiceStub = MockService(StateService, {
    currentAnnotation$: EMPTY,
    resetCurrentTakeoff: () => {},
  });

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

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddTakeoffItemQuantitiesComponent);
    component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});
    component.takeoffQuantitiesForm.setValue({ count: 1, width: 2, height: 3, perimeter: 4, elementSurfaceArea: 5 });
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should update the count value and annotation id on count change', () => {
    createComponent();
    let countUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'countUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onCountChange({ value: 2 });
    expect(countUpdatedSpy).toHaveBeenCalledWith({  quantityTakeoffId: '1', value: 2, annotationId: '1' });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.count, true);
  });

  it('should update the count annotation id as null if do not have annotation', () => {
    createComponent();
    let countUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'countUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onCountChange({ value: 2 });
    expect(countUpdatedSpy).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the width value and annotation id on width change', () => {
    createComponent();
    let widthUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'widthUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onWidthChange({ value: 3 });
    expect(widthUpdatedSpy).toHaveBeenCalledWith({  quantityTakeoffId: '1', value: 3, annotationId: '1' });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.width, true);
  });

  it('should update the width annotation id as null if do not have annotation', () => {
    createComponent();
    let widthUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'widthUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onWidthChange({ value: 3 });
    expect(widthUpdatedSpy).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the height value and annotation id on height change', () => {
    createComponent();
    let heightUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'heightUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onHeightChange({ value: 1 });
    expect(heightUpdatedSpy).toHaveBeenCalledWith({  quantityTakeoffId: '1', value: 1, annotationId: '1' });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.height, true);
  });

  it('should update the height annotation id as null if do not have annotation', () => {
    createComponent();
    let heightUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'heightUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onHeightChange({ value: 3 });
    expect(heightUpdatedSpy).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the perimeter value and annotation id on perimeter change', () => {
    createComponent();
    let perimeterUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'perimeterUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';

    component.onPerimeterChange({ value: 8 });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.perimeter, true);
  });

  it('should update the perimeter annotation id as null if do not have annotation', () => {
    createComponent();
    let perimeterUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'perimeterUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onPerimeterChange({ value: 3 });
    expect(perimeterUpdatedSpy).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the element surface area value and annotation id on element surface area change', () => {
    createComponent();
    let elementSurfaceAreaUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'elementSurfaceAreaUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';

    component.onElementSurfaceAreaChange({ value: 1 });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.elementSurfaceArea, true);
  });

  it('should update the element surface area annotation id as null if do not have annotation', () => {
    createComponent();
    let elementSurfaceAreaUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'elementSurfaceAreaUpdated');
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onElementSurfaceAreaChange({ value: 3 });
    expect(elementSurfaceAreaUpdatedSpy).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should set updated value to the count control', () => {
    const quantity: QuantityValue = { quantityTakeoffId: '1', value: 1, annotationId: '1' };
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.updateQuantityTakeoffCount$ = of({ quantity });

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = EMPTY;

    createComponent();
    fixture.detectChanges();

    expect(component.count).toBe(quantity.value);
  });

  it('should set updated value to the width control', () => {
    const quantity: QuantityValue = {  quantityTakeoffId: '1', value: 2, annotationId: '2' };
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.updateQuantityTakeoffWidth$ = of({ quantity });

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = EMPTY;

    createComponent();
    fixture.detectChanges();

    expect(component.width).toBe(quantity.value);
  });

  it('should set updated value to the height control', () => {
    const quantity: QuantityValue = { quantityTakeoffId: '1', value: 3, annotationId: '3' };
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.updateQuantityTakeoffHeight$ = of({ quantity });

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = EMPTY;

    createComponent();
    fixture.detectChanges();

    expect(component.height).toBe(quantity.value);
  });

  it('should set updated value to the perimeter control', () => {
    const quantity: QuantityValue = { quantityTakeoffId: '1', value: 4, annotationId: '4' };
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesPerimeter$ = of(quantity);

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = EMPTY;

    createComponent();
    fixture.detectChanges();

    expect(component.perimeter).toBe(quantity.value);
  });

  it('should set updated value to the element surface area control', () => {
    const quantity: QuantityValue = { quantityTakeoffId: '1', value: 5, annotationId: '5' };
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesElementSurfaceArea$ = of(quantity);

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = EMPTY;

    createComponent();
    fixture.detectChanges();

    expect(component.elementSurfaceArea).toBe(quantity.value);
  });

  it('should clear state if the takeoff item type is updated', () => {
    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('window');
    const stateService = TestBed.inject(StateService);
    let resetCurrentTakeoffSpy = spyOn(stateService, 'resetCurrentTakeoff');

    let clearStateSpy = spyOn(takeoffItemQuantitiesFacade, 'clearState');

    createComponent();
    fixture.detectChanges();

    expect(component.isWindowItemType).toBeTruthy();
    expect(clearStateSpy).toHaveBeenCalled();
    expect(resetCurrentTakeoffSpy).toHaveBeenCalled();
  });

  it('should set current annotation id', () => {
    const annotationId = 'annotation-group-A';
    const stateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(<any>{ id: annotationId });

    createComponent();
    fixture.detectChanges();

    expect(component.currentAnnotationId).toBe(annotationId);
  });

  it('should set inactive field quantity as readonly', () => {
    const inActiveQuantityName = 'count';
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.getInActiveQuantityName$ = of(inActiveQuantityName);

    createComponent();

    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');
    fixture.detectChanges();

    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalled();
  });

  it('should set has annotation when the quantity is resolved', () => {
    const quantityName = 'count';
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.quantitiesResolved$ = of({ quantityName });

    createComponent();
    fixture.detectChanges();

    expect(component.hasAnnotation).toBeFalsy();
  });

  it('should set active quantity when field has focus', () => {
    let setActiveQuantitySpy = spyOn(takeoffItemQuantitiesFacade, 'setActiveQuantity');

    createComponent();
    fixture.detectChanges();

    const event = { element: { nativeElement: { id: ColumnNames.count } } };
    component.quantityFocusIn(event);
    expect(setActiveQuantitySpy).toHaveBeenCalledWith(ColumnNames.count, 'count');
  });

  it('should get length annotation type if quantity name is width', () => {
    createComponent();
    fixture.detectChanges();

    expect(component.getAnnotationTypeByQuantity(ColumnNames.width)).toBe('length');
  });

  it('should get length annotation type if quantity name is height', () => {
    createComponent();
    fixture.detectChanges();

    expect(component.getAnnotationTypeByQuantity(ColumnNames.height)).toBe('length');
  });

  it('should get area annotation type if quantity name is perimeter', () => {
    createComponent();
    fixture.detectChanges();

    expect(component.getAnnotationTypeByQuantity(ColumnNames.perimeter)).toBe('area');
  });

  it('should get area annotation type if quantity name is elementSurfaceArea', () => {
    createComponent();
    fixture.detectChanges();

    expect(component.getAnnotationTypeByQuantity(ColumnNames.elementSurfaceArea)).toBe('area');
  });

  it('should collapase the takeoff quantities accordion if it is expanded', () => {
    createComponent();
    component.takeoffQuantitiesExpanded = false;

    component.expandOrCollapseTakeoffQuantities();
    expect(component.takeoffQuantitiesExpanded).toBeTruthy();
  });

  it('should set quantity field as readOnly ', () => {
    createComponent();
    let heightUpdatedSpy = spyOn(takeoffItemQuantitiesFacade, 'heightUpdated');
    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';
    const event = { element: { nativeElement: { id: ColumnNames.height } }, readOnly: false };
    component.dxNumberBoxComponents = <any>[event];
    
    component.onHeightChange({ value: 1 });

    expect(heightUpdatedSpy).toHaveBeenCalledWith({ quantityTakeoffId: '1', value: 1, annotationId: '1' });
    expect(component.dxNumberBoxComponents[0].readOnly).toBeTruthy();
  });
});
