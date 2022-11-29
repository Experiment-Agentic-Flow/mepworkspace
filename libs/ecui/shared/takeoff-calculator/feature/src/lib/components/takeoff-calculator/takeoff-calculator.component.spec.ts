import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffCalculatorComponent, TakeoffCalculatorStatus } from './takeoff-calculator.component';
import { TakeoffVariable } from './takeoffVariable';
import { Formula, FormulaResult, Variable, VariableValue } from '@hcworkspace/ecui/twine-persist';
import { TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { ElementRef, SimpleChange } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { EMPTY, of, throwError } from 'rxjs';
import { AssemblyFormulaRepositoryStub } from 'libs/ecui/shared/formulas/data-access/src/lib/services/assemblyformula-repository.spec';
import { FormulaEngineService } from '@hcworkspace/ecui/formula-engine/data-access';
import { TakeoffCalculatorState } from './takeoff-calculator-state';
import { EstimateItem } from 'libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitDto, UnitsFacade, UnitTypeDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';
import { TakeoffCalculatorService } from '../../services/takeoff-calculator.service';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('TakeoffCalculatorComponent', () => {
  let component: TakeoffCalculatorComponent;
  let fixture: ComponentFixture<TakeoffCalculatorComponent>;
  let annotationsFacade: AnnotationsFacade;
  let takeoffCalculatorService: TakeoffCalculatorService;
  let unitsFacade: UnitsFacade;

  beforeEach(waitForAsync(() => {
    const formulaRepositoryStub = <any>{
      getById() {
        return of([]);
      }
    };
    
    const formulaEngineServiceStub = <any>{
      evaluateFormula() { return of([]); },
      evaluateFormulas() { return of([]); },
      validateFormula() { return of([]); },
      validateFormulas() { return of([]); }
    };

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.annotationLength$ = EMPTY;
    annotationsFacade.annotationCount$ = EMPTY;
    annotationsFacade.selectedAnnotationGroup$ = EMPTY;
    annotationsFacade.annotationsSaved$ = EMPTY;
    annotationsFacade.annotationGroups$ = EMPTY;

    takeoffCalculatorService = MockService(TakeoffCalculatorService);
    spyOnAllFunctions(takeoffCalculatorService);

    unitsFacade = MockService(UnitsFacade);
    spyOnAllFunctions(unitsFacade);
    unitsFacade.allUnitOfMeasureAndMetadata$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule,
      ],
      declarations: [ TakeoffCalculatorComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }, 
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaEngineService, useFactory: () => formulaEngineServiceStub },
        { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: UnitsFacade, useFactory: () => unitsFacade },
        AssemblyFormulaRepositoryStub.provide(),
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffCalculatorComponent);
    component = fixture.componentInstance;
    const variable = new Variable();
    variable.id = '123';
    variable.name = 'test var';
    variable.initialValue = 0;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(3);
    takeoffVariable.variable = variable;
    component.variablesList = [];
    component.variablesList.push(takeoffVariable);

    const repositoryByKey = new RepositoryByKey<UnitWithCode>("code");   
    component.setUnitByCodeRepository = repositoryByKey;

    const estimateItem = new EstimateItem('12', '1');
    estimateItem.code = '1001',
    estimateItem.description = 'Sample Estimate Item',
    estimateItem.canvasLinks = {},
    component.setEstimateItem = estimateItem;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit onAddResult and onSubtractResult', () => {
    component.quantityResult.value= '12';
    const onAddSpy=  spyOn(component.onAdd,'emit');
    component.onAddClicked();
    expect(onAddSpy).toHaveBeenCalled();

    const onSubSpy=  spyOn(component.onSubtract,'emit');
    component.onSubtractClicked();
    expect(onSubSpy).toHaveBeenCalled();
  });

  it('should emit value on changed quantity result', () => {
    component.setResultValue = new FormulaResult("", "", NaN, "ft");

    component.setResultValue = new FormulaResult("", "", 2, "ft");
    component.setvariablesList = undefined;
    expect(component.setvariablesList).toBeUndefined();
    component.isActive = true;

    const variable = new Variable();
    variable.id = '1';
    variable.name = 'name';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    component.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
    component.takeoffCalculatorState.variablesList = [variable];
    component.setvariablesList = [variable];

    const spy = spyOn(component,'onValueChange');
    component.onChangeVariableValue(takeoffVariable);

    component.variablesList[0].textInputLogic = new TextInputLogic();
    component.variablesList[0].textInputLogic.setInitialValue(15);
    component.variablesList[0].variable = variable;
    component.isActive = true;
    component.onChangeVariableValue(component.variablesList[0]);
    //component.disableButtons;

    expect(spy).toHaveBeenCalled();
  })

  it('To cover TakeoffVariable and more',() => {
    const variable = new Variable();
    const takeoffVariable = new TakeoffVariable(variable);
    expect(takeoffVariable.toolTip).toEqual('');
    expect(takeoffVariable.id).toEqual('');

    takeoffVariable.textInputLogic.value = 'test';
    takeoffVariable.variable.note = 'note';
    expect(takeoffVariable.toolTip).toEqual('note');

    variable.minimum = 5;
    takeoffVariable.textInputLogic.value = '1';
    takeoffVariable.validateValue();

    component.status = TakeoffCalculatorStatus.Loading;
    expect(component.resultPlaceholder).toBeDefined();
    component.onAddClicked();
    component.status = TakeoffCalculatorStatus.Calculating;
    expect(component.resultPlaceholder).toBeDefined();
    component.onSubtractClicked();
    component.status = TakeoffCalculatorStatus.None;
    component.status = TakeoffCalculatorStatus.None;

    component.setResultValue = undefined;

    const vars = [new Variable(), new Variable()];
    vars[0].id = '1';
    vars[1].id = '2';
    component.setvariablesList = vars;
    component.isActive = true;

    component.variablesList[0].textInputLogic.errorCode = 'other';
    expect(component.disabledAddSubtract).toBeTruthy();
    component.onChangeVariableValue(component.variablesList[0]);
  });

  it('should scroll on focus',() => {
    const variable = new Variable();
    const takeoffVariable = new TakeoffVariable(variable);
    component.onFocus(takeoffVariable);

    takeoffVariable.textInputLogic.value = "25";
    takeoffVariable.textInputLogic.errorCode = "valueAboveMaxError";
    component.variablesList.push(takeoffVariable);
    component.variableField = { nativeElement: {scrollTop: 0, scrollHeight: 5}} as ElementRef;

    component.onFocus(takeoffVariable);
    expect(component.variableField.nativeElement.scrollTop).toEqual(5);
  });
  
  it('should updateCalculatorValueChange', () => {
    let values: VariableValue[] = [];
    let variables: Variable[] = [new Variable('id1', 'Wall length', 'ft'), new Variable('id2', 'Wall height', 'ft')];

    let result = component.updateCalculatorValueChange(values, variables, 'Wall length', 30);
    expect(result).toBe(true);
    expect(values.length).toBe(1);
    expect(values[0].value).toBe(30);

    result = component.updateCalculatorValueChange(values, variables, 'Wall length', 40);
    expect(result).toBe(true);
    expect(values.length).toBe(1);
    expect(values[0].value).toBe(40);

    result = component.updateCalculatorValueChange(values, variables, 'Pizza length', 50);
    expect(result).toBe(false);
    expect(values.length).toBe(1);
    expect(values[0].value).toBe(40);

    result = component.updateCalculatorValueChange(values, variables, 'Wall height', 10);
    expect(result).toBe(true);
    expect(values.length).toBe(2);
    expect(values[1].value).toBe(10);

    spyOn(component, 'updateCalculatorValueChange').and.returnValue(true as any);
    component.onTakeoffCalculatorValueChange({name: 'Wall height', value: 10, otherFieldsHasError: false});
  });

  it('calculateQuantityResult', () => {
    const eid = 'eid';

    const repositoryByKey = new RepositoryByKey<UnitWithCode>("code");   
    component.setUnitByCodeRepository = repositoryByKey;
    component.calculateQuantityResult(undefined);

    const variable1 = new Variable();
    variable1.name = "Length";
    variable1.unit = "ft";
    variable1.order = 0;
    const variable2 = new Variable();
    variable2.name = "Width";
    variable2.unit = "ft";
    variable2.order = 1;

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Formula1';
    formula.variables = [variable1, variable2];
    formula.unit = "sqft";
    formula.formulaDefinition = "Length * Width";
    let formulas = [formula];

    component.doCalculateQuantityResult(formulas, [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);

    const perimeter = new Formula();
    perimeter.id = 'f2';
    perimeter.name = 'Formula2';
    perimeter.variables = [variable1, variable2];
    perimeter.unit = "ft";
    perimeter.formulaDefinition = "2 * (Length + Width)";

    component.doCalculateQuantityResult([formula, perimeter], [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);

    spyOn(component.formulaEngineManager, 'evaluateFormula').and.returnValue(throwError('error') as any);
    component.doCalculateQuantityResult([formula], [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);
    spyOn(component.formulaEngineManager, 'evaluateFormulas').and.returnValue(throwError('error') as any);
    component.doCalculateQuantityResult([formula, perimeter], [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);

    component.takeoffCalculatorEstimateItem = new EstimateItem(eid, '1');
    component.takeoffCalculatorEstimateItem.assemblyMemberId = '1';

    component.takeoffCalculatorEstimateItem.childItems = [new EstimateItem(eid, '2')];
    formulas = [new Formula(), undefined];
    component.ensureFormulas(formulas);

    component.takeoffCalculatorEstimateItem = new EstimateItem(eid, '1');
    component.takeoffCalculatorEstimateItem.formulaId = '1';
    spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(throwError('error') as any);
    component.calculateQuantityResult([]);
  });


  it('catch error from getAssemblyFormulaById', () => {
    const estItem = new EstimateItem('1', '0');
    estItem.formulaId = '1';
    spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined) as any);
    spyOn(component, 'createAutoFormulaFromEstItem').and.throwError('error');
    component.setupTakeoffCalculatorOnEstmateItem(estItem);
    expect(component.takeoffCalculatorEstimateItem).toBeDefined();
  })

  it('ngOnChanges- On Error message change',()=>{
    component.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
    component.takeoffCalculatorState.setErrorMessage('');
    component.ngOnChanges({'errorMessage': new SimpleChange('','error',true)});
    expect(component.takeoffCalculatorState.errorMessage).toEqual('error');

    component.takeoffCalculatorState.setErrorMessage('');
    component.ngOnChanges({'variablesList': new SimpleChange('',[],true)});
    expect(component.takeoffCalculatorState.errorMessage).toEqual('');
  });

  it('on 2D Takeoff Click',()=>{
    const spy =  spyOn(component.takeoff2DButtonClicked, 'emit');
    component.onTakeoff2DClicked();
    expect(spy).toHaveBeenCalled();
  });

  it('should link with selected annotation length value when variable unit type is Length using variable unit code', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'name';
    variable.minimum = 0;
    variable.maximum = 5;
    variable.unit = 'sqft';
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    takeoffVariable.linked = false;
    component.canLinkVariable = true;
    component.selectedAnnotationGroup = { id: 'group-id', drawingId: 'drawing-id' } as AnnotationGroup;
    component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;
    const unit = new UnitDto();
    unit.code = 'sqft';
    unit.unitTypeId = '12';
    component.allUnits = [unit];

    const unitType = new UnitTypeDto('12', 'Length');
    component.allUnitTypes = [unitType];

    const annotationLength = 10;
    component.annotationLength = annotationLength;

    component.onLinkButtonClick(takeoffVariable);

    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(component.selectedAnnotationGroup.estimateLineItemId).toBe('next-takeoffId');
    expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(component.selectedAnnotationGroup);
  });

  it('should link with selected annotation length value when variable unit type is Length using variable unit name', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'sqft';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    takeoffVariable.linked = false;
    component.canLinkVariable = true;
    component.selectedAnnotationGroup = { id: 'group-id', drawingId: 'drawing-id' } as AnnotationGroup;
    component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;

    const unit = new UnitDto();
    unit.code = 'sqft';
    unit.unitTypeId = '12';
    component.allUnits = [unit];

    const unitType = new UnitTypeDto('12', 'Length');
    component.allUnitTypes = [unitType];

    const annotationLength = 10;
    component.annotationLength = annotationLength;

    component.onLinkButtonClick(takeoffVariable);

    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(component.selectedAnnotationGroup.estimateLineItemId).toBe('next-takeoffId');
    expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(component.selectedAnnotationGroup);
  });

  it('should link with selected annotation perimeter value when annotation type is Area', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'sqft';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    takeoffVariable.linked = false;
    component.canLinkVariable = true;

    const annotationLength = 10.34;
    component.selectedAnnotationGroup = { id: 'group-id', drawingId: 'drawing-id' } as AnnotationGroup;
    component.selectedAnnotationGroup.annotations = [{ length: annotationLength } as Annotation] as Annotation[];
    component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;

    const unit = new UnitDto();
    unit.code = 'sqft';
    unit.unitTypeId = '12';
    component.allUnits = [unit];

    const unitType = new UnitTypeDto('12', 'Length');
    component.allUnitTypes = [unitType];

    component.annotationLength = undefined;
    component.annotationCount = undefined;

    component.onLinkButtonClick(takeoffVariable);

    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(component.selectedAnnotationGroup.estimateLineItemId).toBe('next-takeoffId');
    expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(component.selectedAnnotationGroup);
  });

  it('should link with selected annotation length value when variable unit type is Count using variable unit name', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'Number';
    variable.unit = 'floor';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    takeoffVariable.linked = false;
    component.canLinkVariable = true;
    component.selectedAnnotationGroup = { id: 'group-id', drawingId: 'drawing-id' } as AnnotationGroup;
    component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;

    const unit = new UnitDto();
    unit.code = 'f';
    unit.aliasCodes = 'floor, FLR';
    unit.unitTypeId = '12';
    component.allUnits = [unit];

    const unitType = new UnitTypeDto('12', 'Length');
    component.allUnitTypes = [unitType];

    const annotationCount = 10;
    component.annotationLength = undefined;
    component.annotationCount = { counted: annotationCount, totalCount: annotationCount + 1 };

    component.onLinkButtonClick(takeoffVariable);

    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(component.selectedAnnotationGroup.estimateLineItemId).toBe('next-takeoffId');
    expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(component.selectedAnnotationGroup);
  });

  it('should link with selected annotation Area value when variable unit type is Area using variable unit name', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'acre';
    variable.unit = 'acre';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    takeoffVariable.linked = false;
    component.canLinkVariable = true;

    const annotationArea = 10.34;
    component.selectedAnnotationGroup = { id: 'group-id', drawingId: 'drawing-id' } as AnnotationGroup;
    component.selectedAnnotationGroup.annotations = [{ area: annotationArea } as Annotation] as Annotation[];
    component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;

    const unit = new UnitDto();
    unit.code = 'acre';
    unit.unitTypeId = '12';
    component.allUnits = [unit];

    const unitType = new UnitTypeDto('12', 'Area');
    component.allUnitTypes = [unitType];
    component.annotationCount = undefined;
    component.annotationLength = undefined;

    component.onLinkButtonClick(takeoffVariable);

    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(component.selectedAnnotationGroup.estimateLineItemId).toBe('next-takeoffId');
    expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(component.selectedAnnotationGroup);
  });

  it('should not link when selected annotation and variable unit type is not valid', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'acre';
    variable.minimum = 0;
    variable.maximum = 5;
    variable.unit = 'acre';
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    takeoffVariable.annotationId = 'a1';
    component.canLinkVariable = true;

    const unit = new UnitDto();
    unit.code = 'acre';
    unit.unitTypeId = '12';
    component.allUnits = [unit];

    const unitType = new UnitTypeDto('12', 'Area');
    component.allUnitTypes = [unitType];

    component.selectedAnnotationGroup = undefined;
    component.annotationCount = undefined;
    component.annotationLength = undefined;

    const emitSpy = spyOn(component.isInvalidLink, 'emit');
    component.onLinkButtonClick(takeoffVariable);

    expect(emitSpy).toHaveBeenCalledWith(true);
    expect(annotationsFacade.linkAnnotationGroup).not.toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(annotationsFacade.updateAnnotationGroup).not.toHaveBeenCalledWith(component.selectedAnnotationGroup);
  });

  it('should not link when selected annotation length is undefined', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'sqft';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    takeoffVariable.annotationId = 'a1';
    component.canLinkVariable = true;

    const unit = new UnitDto();
    unit.code = 'sqft';
    unit.unitTypeId = '12';
    component.allUnits = [unit];

    const unitType = new UnitTypeDto('12', 'Length');
    component.allUnitTypes = [unitType];

    component.selectedAnnotationGroup = undefined;
    component.annotationLength = undefined;
    component.annotationCount = undefined;

    const emitSpy = spyOn(component.isInvalidLink, 'emit');
    component.onLinkButtonClick(takeoffVariable);

    expect(emitSpy).toHaveBeenCalledWith(true);
    expect(annotationsFacade.linkAnnotationGroup).not.toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(annotationsFacade.updateAnnotationGroup).not.toHaveBeenCalledWith(component.selectedAnnotationGroup);
  });

  it('should unlink variable and dispatch unlink takeoffs from annotation facade', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'sqft';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.linked = true;
    takeoffVariable.variable = variable;
    takeoffVariable.annotationId = 'a1';
    component.canLinkVariable = true;
    component.variablesList = [takeoffVariable];
    component.takeoffCalculatorValues = [{ name: 'sqft', value: 1 } as VariableValue];
    component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;

    component.onLinkButtonClick(takeoffVariable);

    expect(annotationsFacade.unlinkTakeoffs).toHaveBeenCalledWith([{ takeoffId: 'next-takeoffId' }]);
  });

  it('should calculate quantity result since the list has linked variable values', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'sqft';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.linked = true;
    takeoffVariable.variable = variable;
    takeoffVariable.annotationId = 'valid-annotation-group-id';
    component.variablesList = [takeoffVariable];

    const onChangeVariableValueSpy = spyOn(component, 'onChangeVariableValue');
    component.updateLinkedVariableValues('valid-annotation-group-id');

    expect(onChangeVariableValueSpy).toHaveBeenCalledWith(takeoffVariable);
  });
});
