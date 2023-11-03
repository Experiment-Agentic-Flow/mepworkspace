import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DxNumberBoxModule } from 'devextreme-angular';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ColumnNames } from '../takeoff-item-grid/configuration/takeoff-item-grid-config';
import { AddTakeoffItemQuantitiesComponent } from './add-takeoff-item-quantities.component';
import { Guid } from 'guid-typescript';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';

describe('AddTakeoffItemQuantitiesComponent', () => {
  let component: AddTakeoffItemQuantitiesComponent;
  let fixture: ComponentFixture<AddTakeoffItemQuantitiesComponent>;

  let canvasManager: CanvasManager;
  let quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade;
  let quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade;
  let stateService: StateService;

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    quantityTakeoffItemQuantitiesFacade = MockService(QuantityTakeoffItemQuantitiesFacade, {
      takeoffItemQuantitiesDetails$: of(undefined),
      updateQuantityTakeoffCount$: of(undefined),
      updateQuantityTakeoffWidth$: of(undefined),
      updateQuantityTakeoffHeight$: of(undefined),
      updateQuantityTakeoffPerimeter$: of(undefined),
      updateQuantityTakeoffElementSurfaceArea$: of(undefined),
      quantitiesResolved$: EMPTY,
      getInActiveQuantityName$: EMPTY,
    });
    spyOnAllFunctions(quantityTakeoffItemQuantitiesFacade);

    quantityTakeoffItemDetailsFacade = MockService(QuantityTakeoffItemDetailsFacade, {
      quantityTakeoffItemDetails$: of(null),
      takeoffItemDescription$: of('test'),
      takeoffItemTypeUpdated$: EMPTY,
    });
    spyOnAllFunctions(quantityTakeoffItemDetailsFacade);

    stateService = MockService(StateService, {
      currentAnnotation$: EMPTY,
    });
    
    let guidIndex = 0;
    spyOn(Guid, 'create').and.callFake(() => ({ toString: () => `new-guid-${++guidIndex}` } as Guid));

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule, DxNumberBoxModule],
      declarations: [AddTakeoffItemQuantitiesComponent, MockDirective(ClearButtonDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: QuantityTakeoffItemQuantitiesFacade, useValue: quantityTakeoffItemQuantitiesFacade },
        { provide: QuantityTakeoffItemDetailsFacade, useValue: quantityTakeoffItemDetailsFacade },
        { provide: StateService, useValue: stateService },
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
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onQuantityValueChange({ value: 2 }, ColumnNames.count);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(ColumnNames.count, { quantityTakeoffId: '1', value: 2, annotationId: '1' });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.count, true);
  });

  it('should update the count annotation id as null if do not have annotation', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 2 }, ColumnNames.count);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the width value and annotation id on width change', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onQuantityValueChange({ value: 3 }, ColumnNames.width);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(ColumnNames.width, { quantityTakeoffId: '1', value: 3, annotationId: '1' });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.width, true);
  });

  it('should update the width annotation id as null if do not have annotation', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 3 }, ColumnNames.width);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the height value and annotation id on height change', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onQuantityValueChange({ value: 1 }, ColumnNames.height);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(ColumnNames.height, { quantityTakeoffId: '1', value: 1, annotationId: '1' });
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.height, true);
  });

  it('should update the height annotation id as null if do not have annotation', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 3 }, ColumnNames.height);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the perimeter value and annotation id on perimeter change', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';

    component.onQuantityValueChange({ value: 8 }, ColumnNames.perimeter);
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.perimeter, true);
  });

  it('should update the perimeter annotation id as null if do not have annotation', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 3 }, ColumnNames.perimeter);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
    expect(setQuantityFieldAsReadOnlySpy).not.toHaveBeenCalled();
  });

  it('should update the element surface area value and annotation id on element surface area change', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';

    component.onQuantityValueChange({ value: 1 }, ColumnNames.elementSurfaceArea);
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.elementSurfaceArea, true);
  });

  it('should update the element surface area annotation id as null if do not have annotation', () => {
    createComponent();
    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 3 }, ColumnNames.elementSurfaceArea);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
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
    const quantity: QuantityValue = { quantityTakeoffId: '1', value: 2, annotationId: '2' };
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
    quantityTakeoffItemQuantitiesFacade.updateQuantityTakeoffPerimeter$ = of({quantity});

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = EMPTY;

    createComponent();
    fixture.detectChanges();

    expect(component.perimeter).toBe(quantity.value);
  });

  it('should set updated value to the element surface area control', () => {
    const quantity: QuantityValue = { quantityTakeoffId: '1', value: 5, annotationId: '5' };
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.updateQuantityTakeoffElementSurfaceArea$ = of({quantity});

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = EMPTY;

    createComponent();
    fixture.detectChanges();

    expect(component.elementSurfaceArea).toBe(quantity.value);
  });

  it('should clear state if the takeoff item type is updated', () => {
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('window');

    createComponent();
    fixture.detectChanges();

    expect(component.isWindowItemType).toBeTruthy();
    expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
    expect(quantityTakeoffItemQuantitiesFacade.clearState).toHaveBeenCalled();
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
    createComponent();
    fixture.detectChanges();

    const event = { element: { nativeElement: { id: ColumnNames.count } } };
    component.quantityFocusIn(event);
    fixture.detectChanges();
    expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith(
      ColumnNames.count,
      QuantityAnnotationType.count
    );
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
    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';
    const event = { element: { nativeElement: { id: ColumnNames.height } }, readOnly: false };
    component.dxNumberBoxComponents = <any>[event];

    component.onQuantityValueChange({ value: 1 }, ColumnNames.height);

    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith( ColumnNames.height, { quantityTakeoffId: '1', value: 1, annotationId: '1' });
    expect(component.dxNumberBoxComponents[0].readOnly).toBeTruthy();
  });

  it('should reset quantity field as readOnly ', () => {
    createComponent();
    component.hasAnnotation = false;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '123';
    const event = { element: { nativeElement: { id: ColumnNames.height } }, readOnly: false };
    quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$ = of({count: undefined, height: {quantityTakeoffId: '1', value: 12, annotationId: '121'}, elementSurfaceArea: undefined, perimeter: undefined, width: undefined})
    component.dxNumberBoxComponents = <any>[event];

    component.onQuantityValueChange({ value: null }, ColumnNames.height);

    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(ColumnNames.height, { quantityTakeoffId: "new-guid-1", value: null });
    expect(component.dxNumberBoxComponents[0].readOnly).toBeFalsy();
    expect(component.currentQuantityTakeoffId).toEqual('1');
    expect(component.currentAnnotationId).toEqual('121');
  });

  it("should delete annotation on clearing quantity value",()=>{
    createComponent();
    component.currentQuantityTakeoffId = '1';
    component.currentAnnotationId = '1';

    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');
    const quantityFocusInSpy = spyOn<any>(component, 'quantityFocusIn');
    const quantity = { element: { nativeElement: { id: ColumnNames.count } }, readOnly: true };

    component.onValueCleared(quantity);

    expect(quantityTakeoffItemQuantitiesFacade.clearCommittedAnnotationGroup).toHaveBeenCalledWith('1');
    expect(canvasManager.hideAnnotationsByTakeoffIdsOnCanvas).toHaveBeenCalledWith([component.currentQuantityTakeoffId]);
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(ColumnNames.count, false);
    expect(quantityFocusInSpy).toHaveBeenCalledWith(quantity);
  });
});
