import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxNumberBoxModule } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { QuantityNames } from '../../assets/default-data/quantity-names';
import { AddTakeoffItemQuantitiesComponent } from './add-takeoff-item-quantities.component';
import { Guid } from 'guid-typescript';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { By } from '@angular/platform-browser';
import { MepDynamicFormComponent } from '@hcworkspace/shared/user-interface/mep-dynamic-form';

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
      updateTakeoffQuantity$: of(undefined),
      quantitiesResolved$: EMPTY,
      getInActiveQuantityName$: EMPTY,
      activeQuantityChanged$: of(undefined)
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        FormsModule, ReactiveFormsModule, DxNumberBoxModule
      ],
      declarations: [AddTakeoffItemQuantitiesComponent, MockDirective(ClearButtonDirective), MockComponent(MepDynamicFormComponent)],
      providers: [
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
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('other');
    fixture = TestBed.createComponent(AddTakeoffItemQuantitiesComponent);
    component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should show the dynamic forms fields', () => {
    createComponent();
    fixture.componentInstance.takeoffItemForm = new FormGroup({});
    fixture.detectChanges();

    const dynamicForm = fixture.debugElement.query(By.css('#takeoffQuantitesDynamicForm'));

    expect(dynamicForm).toBeTruthy();
  });

  it('should update the count value and annotation id on count change', () => {
    createComponent();

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onQuantityValueChange({ value: 2 }, QuantityNames.count);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(QuantityNames.count, {
      quantityTakeoffId: '1',
      value: 2,
      annotationId: '1',
    });
  });

  it('should update the count annotation id as null if do not have annotation', () => {
    createComponent();

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 2 }, QuantityNames.count);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
  });

  it('should update the width value and annotation id on width change', () => {
    createComponent();

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '1';

    component.onQuantityValueChange({ value: 3 }, QuantityNames.width);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(QuantityNames.width, {
      quantityTakeoffId: '1',
      value: 3,
      annotationId: '1',
    });
  });

  it('should update the width annotation id as null if do not have annotation', () => {
    createComponent();

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 3 }, QuantityNames.width);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
  });

  it('should update the perimeter value and annotation id on perimeter change', () => {
    createComponent();

    component.hasAnnotation = true;
    component.currentAnnotationId = '1';

    component.onQuantityValueChange({ value: 8 }, QuantityNames.perimeter);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
  });

  it('should update the perimeter annotation id as null if do not have annotation', () => {
    createComponent();

    component.hasAnnotation = false;

    component.onQuantityValueChange({ value: 3 }, QuantityNames.perimeter);
    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalled();
  });

  it('should set updated value to the quantities control', () => {
    const quantity: QuantityValue = { quantityTakeoffId: '1', value: 1, annotationId: '1' };
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.updateTakeoffQuantity$ = of({ quantityName: 'count', quantity });

    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('other');

    createComponent();
    fixture.detectChanges();
    expect(component.fields.length).toBeGreaterThan(0);

    component.takeoffQuantitiesForm.addControl("width", new FormControl<number>(null));
    component.takeoffQuantitiesForm.controls["width"].enable();

    quantityTakeoffItemQuantitiesFacade.updateTakeoffQuantity$ = of({ quantityName: "width", quantity });
    component.currentAnnotationId = '1';
    component.ngOnInit();

    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(QuantityNames.width, {
      quantityTakeoffId: '1',
      value: 1,
      annotationId: '1',
    });
  });

  it('should clear state if the takeoff item type is updated', () => {
    createComponent();
    fixture.detectChanges();

    expect(component.isWindowItemType).toBeFalsy();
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
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: 'count',
      annotationType: QuantityAnnotationType.count,
    });

    createComponent();
    fixture.detectChanges();

    expect(component.hasAnnotation).toBeFalsy();
  });

  it('should set active quantity when field has focus', () => {
    createComponent();
    fixture.detectChanges();

    const event = { element: { nativeElement: { id: QuantityNames.count } } };
    component.quantityFocusIn(event, 'count');
    fixture.detectChanges();
    expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith(
      QuantityNames.count,
      QuantityAnnotationType.count
    );
  });

  it('should get length annotation type if quantity name is width', () => {
    createComponent();
    fixture.detectChanges();

    expect(component.getAnnotationTypeByQuantity(QuantityNames.width)).toBe('length');
  });

  it('should get area annotation type if quantity name is perimeter', () => {
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('other');
    createComponent();
    fixture.detectChanges();

    expect(component.getAnnotationTypeByQuantity(QuantityNames.perimeter)).toBe('area');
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
    const event = { element: { nativeElement: { id: QuantityNames.height } }, readOnly: false };

    component.onQuantityValueChange({ value: 1 }, QuantityNames.height);

    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(QuantityNames.height, {
      quantityTakeoffId: '1',
      value: 1,
      annotationId: '1',
    });
  });

  it('should reset quantity field as readOnly ', () => {
    createComponent();
    component.hasAnnotation = false;
    component.currentAnnotationId = '1';
    component.currentQuantityTakeoffId = '123';
    const event = { element: { nativeElement: { id: QuantityNames.height } }, readOnly: false };
    quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$ = of({
      count: undefined,
      height: { quantityTakeoffId: '1', value: 12, annotationId: '121' },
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
      horizontalMullions: undefined,
      length: undefined,
      netBottomSurfaceArea: undefined,
      netOppositeReferenceSideSurfaceArea: undefined,
      netReferenceSideSurfaceArea: undefined,
      netTopSurfaceArea: undefined,
      netVolume: undefined,
      oppositeReferenceSideOpeningSurfaceArea: undefined,
      oppositeReferenceSideSurfaceArea: undefined,
      referenceSideOpeningSurfaceArea: undefined,
      referenceSideSurfaceArea: undefined,
      sideSurfaceArea: undefined,
      surfaceArea: undefined,
      topSurfaceArea: undefined,
      treadSurfaceArea: undefined,
      verticalMullions: undefined,
      verticalSurfaceArea: undefined,
      elementSurfaceArea: undefined
    });

    component.onQuantityValueChange({ value: null }, QuantityNames.height);

    expect(quantityTakeoffItemQuantitiesFacade.quantityValueUpdated).toHaveBeenCalledWith(QuantityNames.height, {
      quantityTakeoffId: 'new-guid-1',
      value: null,
    });
    expect(component.currentQuantityTakeoffId).toEqual('1');
    expect(component.currentAnnotationId).toEqual('121');
  });

  it('should delete annotation on clearing quantity value', () => {
    createComponent();
    component.currentQuantityTakeoffId = '1';
    component.currentAnnotationId = '1';

    const setQuantityFieldAsReadOnlySpy = spyOn<any>(component, 'setQuantityFieldAsReadOnly');
    const quantityFocusInSpy = spyOn<any>(component, 'quantityFocusIn');
    const quantity = { element: { nativeElement: { id: QuantityNames.count } }, readOnly: true };

    component.onValueCleared(quantity, "count");

    expect(quantityTakeoffItemQuantitiesFacade.clearCommittedAnnotationGroup).toHaveBeenCalledWith('1');
    expect(canvasManager.hideAnnotationsByTakeoffIdsOnCanvas).toHaveBeenCalledWith([
      component.currentQuantityTakeoffId,
    ]);
    expect(setQuantityFieldAsReadOnlySpy).toHaveBeenCalledWith(QuantityNames.count, false);
    expect(quantityTakeoffItemQuantitiesFacade.clearCommittedAnnotationGroup).toHaveBeenCalledBefore(quantityTakeoffItemQuantitiesFacade.quantityValueCleared);
    expect(quantityFocusInSpy).toHaveBeenCalledWith(quantity, 'count');
  });

  it('should call quantity vallue change function on control change event', () => {
    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('other');
    createComponent();
    fixture.detectChanges();

    expect(component.fields.length).toBeGreaterThan(0);

    let changeSpy = spyOn(component, "onQuantityValueChange");
    component.fields[0].fieldGroup[0].props.change({value: 1} as any, "count");
    expect(changeSpy).toHaveBeenCalledOnceWith({value: 1} as any, "count");
  });

  it('should trigger quantityFocusIn function on control focus event', () => {
    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('other');
    createComponent();
    fixture.detectChanges();

    expect(component.fields.length).toBeGreaterThan(0);

    let focusSpy = spyOn(component, "quantityFocusIn");
    component.fields[0].fieldGroup[0].props.focus({value: 1} as any, "count");
    expect(focusSpy).toHaveBeenCalledOnceWith({value: 1} as any, "count");
  });

  it('should trigger onValueCleared function on control onValueCleared event', () => {
    const quantityTakeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$ = of('other');
    createComponent();
    fixture.detectChanges();

    expect(component.fields.length).toBeGreaterThan(0);

    let valueClearedSpy = spyOn(component, "onValueCleared");
    component.fields[0].fieldGroup[0].props.onValueCleared({value: 1} as any, "count");
    expect(valueClearedSpy).toHaveBeenCalledOnceWith({value: 1} as any, "count");
  });
});
