import { HttpClientModule } from '@angular/common/http';
import { ElementRef, QueryList, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { FormulaEngineService } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula, FormulaResult, FormulaTools, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitDto, UnitRepository, UnitTypeDto, UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SnackbarEntryMessageType, SnackbarService, SuggestionSelection, TextInputComponent, TextInputLogic, UiCommonModule, ViewRecGroupType } from '@hcworkspace/ecui/ui-common';
import { RepositoryById, RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationGroup, AnnotationGroupType, AreaTakeoffAnnotationGroup, LengthTakeoffAnnotationGroup, ManualCountTakeoffAnnotationGroup, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule } from '@ngrx/store';
import { EstimateItem, EstimateItemGroupRow } from '@hcworkspace/ecui/shared/estimates/feature';
import { Pass, PassType, PassValue, PassTable } from '@hcworkspace/ecui/shared/estimates/feature';
import { MockService } from 'ng-mocks';
import { EMPTY, of, throwError } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CancelRunData, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TakeoffCalculatorService } from '../../services/takeoff-calculator.service';
import { TakeoffCalculatorState } from './takeoff-calculator-state';
import {
  AnnotationsChange,
  PassesChange,
  TakeoffCalculatorComponent,
  TakeoffCalculatorResult,
  TakeoffCalculatorStatus,
} from './takeoff-calculator.component';
import { TakeoffVariable } from './takeoffVariable';
import { FormulaSearchType } from '@hcworkspace/ecui/shared/components';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/cost-library/data-access';

describe('TakeoffCalculatorComponent', () => {
  let component: TakeoffCalculatorComponent;
  let fixture: ComponentFixture<TakeoffCalculatorComponent>;
  let stateService: StateService;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let takeoffCalculatorService: TakeoffCalculatorService;
  const unitWithCodeNumber = UnitWithCode.createBasic('', 'Number', 'Number', '');
  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');


  function setCurrentAutoLinkVariable(takeoffVariable: TakeoffVariable) {
    component.variablesList.forEach(tv => tv.isCurrentAutoLink = false);
    if (takeoffVariable) {
      takeoffVariable.isCurrentAutoLink = true;
    }
  }

  function createUnitDto(code: string, name: string, unitTypeId?: string) {
    const dto = new UnitDto();
    dto.code = code;
    dto.name = name;
    dto.unitTypeId = unitTypeId;
    return dto;
  }

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes(
    [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')],
    [unitTypeDto],
    'Number'
  );

  const unitWithCodeLength = UnitWithCode.createBasic('ft', 'Feet', 'Length', '');
  const unitWithCodeArea = UnitWithCode.createBasic('sqft', 'Square Feet', 'Area', '');
  const unitWithCodeVolume = UnitWithCode.createBasic('cuft', 'cubic Feet', 'Volume', '');
  const unitWithCodeTime = UnitWithCode.createBasic('day', 'Day', 'Time', '');
  const unitWithCodeWeight = UnitWithCode.createBasic('kg', 'kilogram', 'Weight', '');
  const unitWithCodeMoney = UnitWithCode.createBasic('lsum', 'lump sum', 'Money', '');
  unitWithCodeLength.unitBase.dimensionLength = 1;
  unitWithCodeArea.unitBase.dimensionLength = 2;
  unitWithCodeVolume.unitBase.dimensionLength = 3;
  unitWithCodeTime.unitBase.dimensionTime = 1;
  unitWithCodeWeight.unitBase.dimensionWeight = 1;
  unitWithCodeMoney.unitBase.dimensionMoney = 1;

  // these are useful when you need a specific kind of takeoffVariable (autolink tests use these)
  let takeoffVariableCount: TakeoffVariable;
  let takeoffVariableLength: TakeoffVariable;
  let takeoffVariableArea: TakeoffVariable;
  let takeoffVariableVolume: TakeoffVariable;
  let takeoffVariableTime: TakeoffVariable;


  beforeEach(async () => {
    const formulaRepositoryStub = <any>{
      getById() {
        return of([]);
      },
      getFormulas() {
        return of([]);
      },

    };

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    const unitRepositoryStub = <any>{
      doUnitConversion: () => {
        return 0;
      },
      getRepositoryByKey: () => {
        return repositoryByKeyForUnits;
      },
      getUnits: () => {
        return of([]);
      },
      getBaseLengthUnit: () => {
        return 'ft';
      },
      getBaseAreaUnit: () => {
        return 'sqft';
      },
    };

    const assemblyFormulaRepositoryStub = <any>{
      getFormulas() { return of([]) },
      getAssemblyFormulaById() { return of(undefined) },
      getAssemblyMemberFormulaById() { return of(undefined) },
      reset() {},
    };

    const formulaEngineServiceStub = <any>{
      evaluateFormula() {
        return of([]);
      },
      evaluateFormulas() {
        return of([]);
      },
      validateFormula() {
        return of([]);
      },
      validateFormulas() {
        return of([]);
      },
    };

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      canvasTool$: EMPTY,
      cancelRunSuccess$: EMPTY,
      setCanvasTool: jasmine.createSpy('setCanvasTool'),
      selectAnnotationsByTakeoffIds: jasmine.createSpy('selectAnnotationsByTakeoffIds'),
    });

    stateService = MockService(StateService);
    //stateService.annotationLength$ = EMPTY;
    //stateService.annotationCount$ = EMPTY;
    stateService.getAnnotationGroupCount = () => {
      return 1;
    };
    stateService.getAnnotationGroupLength = () => {
      return 1;
    };
    stateService.getAnnotationGroupArea = () => {
      return 1;
    };
    stateService.annotationsSaved$ = EMPTY;
    stateService.annotationGroups$ = EMPTY;
    stateService.currentAnnotation$ = EMPTY;

    stateService.linkAnnotationGroup = jasmine.createSpy('linkAnnotationGroup');
    stateService.unlinkTakeoffs = jasmine.createSpy('unlinkTakeoffs');

    stateService.getDrawingAreaUnit = () => { return "sqft"; };
    stateService.getDrawingLengthUnit = () => { return "ft"; };
    stateService.getDrawingCountUnit = () => { return "each"; };

    takeoffCalculatorService = MockService(TakeoffCalculatorService);
    takeoffCalculatorService.changes$ = EMPTY;

    spyOnAllFunctions(takeoffCalculatorService);

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [TakeoffCalculatorComponent],
      providers: [
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaEngineService, useFactory: () => formulaEngineServiceStub },
        { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
        { provide: StateService, useFactory: () => stateService },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => graphicalTakeoffApi },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: AssemblyFormulaRepository, useFactory: () => assemblyFormulaRepositoryStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    createComponent();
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
    component.allUnits = [unitWithCodeNumber, unitWithCodeLength, unitWithCodeArea, unitWithCodeVolume, unitWithCodeTime, unitWithCodeWeight, unitWithCodeMoney ];

    const repositoryByKey = new RepositoryByKey<UnitWithCode>('code');
    component.setUnitByCodeRepository = repositoryByKey;

    // recreate these every time since tests may tweak them
    takeoffVariableCount = new TakeoffVariable(new Variable("idcount", "Number of Slabs", "each"));
    takeoffVariableLength = new TakeoffVariable(new Variable("idlength", "Length of Slab", "ft"));
    takeoffVariableArea = new TakeoffVariable(new Variable("idarea", "Slab Area", "sqft"));
    takeoffVariableVolume = new TakeoffVariable(new Variable("idvolume", "Volume of Slab", "cuft"));
    takeoffVariableTime = new TakeoffVariable(new Variable("idtime", "How Many Days", "day"));

    const estimateItem = new EstimateItem('12', '1');
    (estimateItem.code = '1001'),
      (estimateItem.description = 'Sample Estimate Item'),
      (component.set_estimateItem = estimateItem);
    fixture.detectChanges();
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffCalculatorComponent);
    component = fixture.componentInstance;
  }

    describe('component creation', () => {
  it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    })
  });;

    describe('onNextItemClicked', () => {
  it('should onNextItemClicked', () => {
      const emit = spyOn(component.moveToNextPrevItem, 'emit');
      component.onNextItemClicked(new MouseEvent('click'));
      expect(emit).toHaveBeenCalledWith({previous: false, moveToZero: false});
    })
  });;

    describe('onPreviousItemClicked', () => {
  it('should onPreviousItemClicked', () => {
      const emit = spyOn(component.moveToNextPrevItem, 'emit');
      component.onPreviousItemClicked(new MouseEvent('click'));
      expect(emit).toHaveBeenCalledWith({previous: true, moveToZero: false});
    })
  });;

    describe('onNextItemClicked', () => {
  it('should onNextItemClicked with shift key', () => {
      const emit = spyOn(component.moveToNextPrevItem, 'emit');
      component.onNextItemClicked(new MouseEvent('click', {shiftKey: true}));
      expect(emit).toHaveBeenCalledWith({previous: false, moveToZero: true});
    })
  });;

    describe('onPreviousItemClicked', () => {
  it('should onPreviousItemClicked with shift key', () => {
      const emit = spyOn(component.moveToNextPrevItem, 'emit');
      component.onPreviousItemClicked(new MouseEvent('click', {shiftKey: true}));
      expect(emit).toHaveBeenCalledWith({previous: true, moveToZero: true});
    })
  });;

    describe('onAddOrSubtractOrUpdateClicked', () => {
  it('should clear the new pass when is called onAddOrSubtractOrUpdateClicked', () => {
      const onUpdateSpy = spyOn(component.updateQuantity, 'emit');

      component.passTable = new PassTable();
      component.passTable.createNewPass(PassType.New, 'remark', [new PassValue('test', 'ft', 5)], new PassValue('', 'ft', 10));
      
      let existingPass = component.passTable.passes.last();
      component.passTable.currentPassIndex = component.passTable.passes.indexOf(existingPass);

      component.onUpdateClicked();

      expect(existingPass.values[0].value).toBe(0);
      expect(existingPass.values[0].unit).toBe('ft');
      expect(existingPass.result.value).toBe(0);
      expect(existingPass.result.unit).toBe('ft');
      expect(existingPass.remark).toBe('');

      expect(onUpdateSpy).toHaveBeenCalled();    
    })
  });;

    describe('onAddOrSubtractOrUpdateClicked', () => {
  it('should emit onAddResult and onSubtractResult', () => {
      component.calculationResultLogic.setValueDirect(12);
      const onAddSpy = spyOn(component.addToQuantity, 'emit');
      component.onAddClicked();
      expect(onAddSpy).toHaveBeenCalled();

      component.calculationResultLogic.setValueDirect(12);
      const onSubSpy = spyOn(component.subtractFromQuantity, 'emit');
      component.onSubtractClicked();
      expect(onSubSpy).toHaveBeenCalled();

      const onUpdateSpy = spyOn(component.updateQuantity, 'emit');
      component.onUpdateClicked();
      expect(onUpdateSpy).toHaveBeenCalled();
    })
  });;

    describe('onAddOrSubtractOrUpdateClicked', () => {
  it('should not emit onAddResult and onSubtractResult if the result is 0' , () => {
      component.calculationResultLogic.setValueDirect(0);
      const onAddSpy = spyOn(component.addToQuantity, 'emit');
      component.onAddClicked();
      expect(onAddSpy).not.toHaveBeenCalled();

      component.calculationResultLogic.setValueDirect(0);
      const onSubSpy = spyOn(component.subtractFromQuantity, 'emit');
      component.onSubtractClicked();
      expect(onSubSpy).not.toHaveBeenCalled();

      // test with assy member results
      component.calculationResultLogic.setValueDirect(0);
      component.takeoffCalculatorState.assemblyMemberCalculationResults = [new FormulaResult("1", "one", 0, "sqft")];
      component.onAddClicked();
      expect(onAddSpy).not.toHaveBeenCalled();

      component.calculationResultLogic.setValueDirect(0);
      component.takeoffCalculatorState.assemblyMemberCalculationResults = [new FormulaResult("1", "one", 0, "sqft")];
      component.onSubtractClicked();
      expect(onSubSpy).not.toHaveBeenCalled();
    })
  });;

    describe('onChangeVariableValue', () => {
  it('should emit value on changed quantity result', () => {
      component.setResultValue(new FormulaResult('', '', NaN, 'ft'));

      component.setResultValue(new FormulaResult('', '', 2, 'ft'));
      component.setVariablesList(undefined);
      //expect(component.set_variablesList).toBeUndefined();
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
      component.setVariablesList([variable]);

      const spy = spyOn(component, 'onValueChange');
      component.onChangeVariableValue(takeoffVariable);

      component.variablesList[0].textInputLogic = new TextInputLogic();
      component.variablesList[0].textInputLogic.setInitialValue(15);
      component.variablesList[0].variable = variable;
      component.isActive = true;
      component.onChangeVariableValue(component.variablesList[0]);
      //component.disableButtons;

      expect(spy).toHaveBeenCalled();
    })
  });;

  describe ('validateValue', () => {
    const variable = new Variable();
    const takeoffVariable = new TakeoffVariable(variable);
    variable.minimum = 5;
    variable.maximum = 10;

    it('should check for value too small', () => {
      takeoffVariable.textInputLogic.setValueDirect(1);
      takeoffVariable.validateValue();
      expect(takeoffVariable.textInputLogic.errorCode).toBe(TakeoffVariable.valueBelowMinWarnCode);
    });

    it('should check for value too big', () => {
      takeoffVariable.textInputLogic.setValueDirect(15);
      takeoffVariable.validateValue();
      expect(takeoffVariable.textInputLogic.errorCode).toBe(TakeoffVariable.valueAboveMaxWarnCode); 
    });
    it('should check for value n0t a number', () => {
      takeoffVariable.textInputLogic.setValueDirect(NaN);
      takeoffVariable.validateValue();
      expect(takeoffVariable.textInputLogic.errorCode).toBe(TakeoffVariable.valueNotANumberCode); 
    });
  });

    describe('general', () => {
  it('To cover TakeoffVariable and more', () => { // COVERAGE_ONLY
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

      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
      expect(component.resultPlaceholder).toBeDefined();
      component.onAddClicked();
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.Calculating;
      expect(component.resultPlaceholder).toBeDefined();
      component.onSubtractClicked();
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;

      component.setResultValue = undefined;

      const vars = [new Variable(), new Variable()];
      vars[0].id = '1';
      vars[1].id = '2';
      component.setVariablesList(vars);
      component.isActive = true;

      component.variablesList[0].textInputLogic.errorCode = 'other';
      expect(component.disabledAddSubtract).toBeTruthy();
      component.onChangeVariableValue(component.variablesList[0]);

      component.takeoffCalculatorEstimateItem = new EstimateItem('eid', '1');
      component.takeoffCalculatorEstimateItem.isAssemblyHeader = true;

      component.takeoffCalculatorEstimateItem.childItems = [new EstimateItem('eid', '2')];
      component.takeoffCalculatorState.assemblyHeaderError = 'error';
      expect(component.disabledAddSubtract).toBeTruthy();
    })
  });;

    describe('getFormulaById', () => {
  it('should getFormulaForPass', () => {
      let formula1 = new Formula();
      let formula2 = new Formula();

      formula1.id = "1";
      formula2.id = Formula.composeAutoFormulaId("sqft");

      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula1) as any);

      component.getFormulaById(formula1.id).subscribe(formula => {
        expect(formula.id).toEqual("1");
      });

      component.getFormulaById(formula2.id).subscribe(formula => {
        expect(Formula.isAutoFormulaId(formula.id)).toBe(true);
      });
    })
  });;

    describe('getFormulaById', () => {
  it('should get formulas for existing pass via getFormulaById', () => {
      const formulaId = Formula.composeAutoFormulaId('ft');

      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = formulaId;
      existingPass.result.unit = 'ft';
      const newPass = new Pass(PassType.New, 2);

      const passTable = new PassTable();
      passTable.passes = [existingPass, newPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'item-id');
      estimateItem.takeoffUnit = 'ft';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBeDefined();
      expect(result[0].id).toBe(formulaId);
      expect(result[0].unit).toBe('ft');
    })
  });;

  describe('getFormulasFromRepository', () => {
    it('should get formula for non-assembly estimate item with formulaId', () => {
      const formula = new Formula();
      formula.id = 'formula-123';
      formula.name = 'Test Formula';
      formula.unit = 'ft';

      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula));

      const estimateItem = new EstimateItem('estimate-id', 'item-id');
      estimateItem.formulaId = 'formula-123';
      estimateItem.takeoffUnit = 'ft';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(formula);
    });

    it('should get formula for non-assembly estimate item without formulaId (auto formula)', () => {
      const estimateItem = new EstimateItem('estimate-id', 'item-id');
      estimateItem.takeoffUnit = 'ft';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBeDefined();
      expect(Formula.isAutoFormulaId(result[0].id)).toBe(true);
    });

    it('should get formulas for assembly header with child items', () => {
      const headerFormula = new Formula();
      headerFormula.id = 'header-formula-id';
      headerFormula.name = 'Header Formula';

      const memberFormula = new Formula();
      memberFormula.id = 'member-formula-id';
      memberFormula.name = 'Member Formula';

      const assemblyFormulaRepo = TestBed.inject(AssemblyFormulaRepository);
      spyOn(assemblyFormulaRepo, 'getAssemblyFormulaById').and.returnValue(of(headerFormula));
      spyOn(assemblyFormulaRepo, 'getAssemblyMemberFormulaById').and.returnValue(of(memberFormula));

      const estimateItem = new EstimateItem('estimate-id', 'header-id');
      estimateItem.isAssemblyHeader = true;
      estimateItem.assemblyHeaderId = 'header-id';

      const childItem = new EstimateItem('estimate-id', 'member-id');
      childItem.isAssemblyMember = true;
      childItem.assemblyHeaderId = 'header-id';
      childItem.assemblyMemberId = 'member-id';

      estimateItem.childItems = [childItem];

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(2);
      expect(result[0]).toBe(headerFormula);
      expect(result[1]).toBe(memberFormula);
    });

    it('should get formula for assembly member', () => {
      const memberFormula = new Formula();
      memberFormula.id = 'member-formula-id';
      memberFormula.name = 'Member Formula';

      const assemblyFormulaRepo = TestBed.inject(AssemblyFormulaRepository);
      spyOn(assemblyFormulaRepo, 'getAssemblyMemberFormulaById').and.returnValue(of(memberFormula));

      const estimateItem = new EstimateItem('estimate-id', 'member-id');
      estimateItem.isAssemblyMember = true;
      estimateItem.assemblyHeaderId = 'header-id';
      estimateItem.assemblyMemberId = 'member-id';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(memberFormula);
    });

    it('should use selected formula when useSelectedFormula is true', () => {
      const selectedFormula = new Formula();
      selectedFormula.id = 'selected-formula-id';
      selectedFormula.name = 'Selected Formula';

      component.useSelectedFormula = true;
      component.formula = selectedFormula;

      const estimateItem = new EstimateItem('estimate-id', 'item-id');
      estimateItem.takeoffUnit = 'ft';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(selectedFormula);
    });

    it('should get formula by id when editing existing pass with formulaId', () => {
      const formula = new Formula();
      formula.id = 'existing-formula-id';
      formula.name = 'Existing Formula';

      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula));

      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = 'existing-formula-id';
      existingPass.result.unit = 'ft';
      const newPass = new Pass(PassType.New, 2);

      const passTable = new PassTable();
      passTable.passes = [existingPass, newPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'item-id');
      estimateItem.takeoffUnit = 'ft';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(formula);
    });

    it('should create auto formula when editing existing pass without formulaId', () => {
      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = '';
      existingPass.result.unit = 'sqft';

      const passTable = new PassTable();
      passTable.passes = [existingPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'item-id');
      estimateItem.takeoffUnit = 'sqft';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBeDefined();
      expect(Formula.isAutoFormulaId(result[0].id)).toBe(true);
      expect(result[0].unit).toBe('sqft');
    });

    it('should get assembly member formula when editing existing pass for assembly member', () => {
      const memberFormula = new Formula();
      memberFormula.id = 'member-formula-id';
      memberFormula.name = 'Member Formula';

      const assemblyFormulaRepo = TestBed.inject(AssemblyFormulaRepository);
      spyOn(assemblyFormulaRepo, 'getAssemblyMemberFormulaById').and.returnValue(of(memberFormula));

      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = '';
      existingPass.result.unit = 'ft';

      const passTable = new PassTable();
      passTable.passes = [existingPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'member-id');
      estimateItem.isAssemblyMember = true;
      estimateItem.assemblyHeaderId = 'header-id';
      estimateItem.assemblyMemberId = 'member-id';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(memberFormula);
      expect(assemblyFormulaRepo.getAssemblyMemberFormulaById).toHaveBeenCalledWith('header-id', 'member-id');
    });

    it('should get assembly header formula when editing existing pass for assembly header', () => {
      const headerFormula = new Formula();
      headerFormula.id = 'header-formula-id';
      headerFormula.name = 'Header Formula';

      const assemblyFormulaRepo = TestBed.inject(AssemblyFormulaRepository);
      spyOn(assemblyFormulaRepo, 'getAssemblyFormulaById').and.returnValue(of(headerFormula));

      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = '';
      existingPass.result.unit = 'ft';

      const passTable = new PassTable();
      passTable.passes = [existingPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'header-id');
      estimateItem.isAssemblyHeader = true;
      estimateItem.assemblyHeaderId = 'header-id';
      estimateItem.childItems = [];

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(headerFormula);
      expect(assemblyFormulaRepo.getAssemblyFormulaById).toHaveBeenCalledWith('header-id');
    });

    it('should get multiple formulas for assembly header with multiple child items', () => {
      const headerFormula = new Formula();
      headerFormula.id = 'header-formula-id';

      const member1Formula = new Formula();
      member1Formula.id = 'member1-formula-id';

      const member2Formula = new Formula();
      member2Formula.id = 'member2-formula-id';

      const assemblyFormulaRepo = TestBed.inject(AssemblyFormulaRepository);
      spyOn(assemblyFormulaRepo, 'getAssemblyFormulaById').and.returnValue(of(headerFormula));
      spyOn(assemblyFormulaRepo, 'getAssemblyMemberFormulaById').and.returnValues(
        of(member1Formula),
        of(member2Formula)
      );

      const estimateItem = new EstimateItem('estimate-id', 'header-id');
      estimateItem.isAssemblyHeader = true;
      estimateItem.assemblyHeaderId = 'header-id';

      const childItem1 = new EstimateItem('estimate-id', 'member1-id');
      childItem1.isAssemblyMember = true;
      childItem1.assemblyHeaderId = 'header-id';
      childItem1.assemblyMemberId = 'member1-id';

      const childItem2 = new EstimateItem('estimate-id', 'member2-id');
      childItem2.isAssemblyMember = true;
      childItem2.assemblyHeaderId = 'header-id';
      childItem2.assemblyMemberId = 'member2-id';

      estimateItem.childItems = [childItem1, childItem2];

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(3);
      expect(result[0]).toBe(headerFormula);
      expect(result[1]).toBe(member1Formula);
      expect(result[2]).toBe(member2Formula);
    });

    it('should get assembly member formula when editing existing pass without formulaId for assembly member', () => {
      const memberFormula = new Formula();
      memberFormula.id = 'member-formula-id';
      memberFormula.name = 'Member Formula';

      const assemblyFormulaRepo = TestBed.inject(AssemblyFormulaRepository);
      spyOn(assemblyFormulaRepo, 'getAssemblyMemberFormulaById').and.returnValue(of(memberFormula));

      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = ''; // No formula ID
      existingPass.result.unit = 'ft';
      const newPass = new Pass(PassType.New, 2);

      const passTable = new PassTable();
      passTable.passes = [existingPass, newPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'member-id');
      estimateItem.isAssemblyMember = true;
      estimateItem.assemblyHeaderId = 'header-id';
      estimateItem.assemblyMemberId = 'member-id';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(memberFormula);
      expect(assemblyFormulaRepo.getAssemblyMemberFormulaById).toHaveBeenCalledWith('header-id', 'member-id');
    });

    it('should get assembly header formula when editing existing pass without formulaId for assembly header', () => {
      const headerFormula = new Formula();
      headerFormula.id = 'header-formula-id';
      headerFormula.name = 'Header Formula';

      const assemblyFormulaRepo = TestBed.inject(AssemblyFormulaRepository);
      spyOn(assemblyFormulaRepo, 'getAssemblyFormulaById').and.returnValue(of(headerFormula));

      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = ''; // No formula ID
      existingPass.result.unit = 'ft';
      const newPass = new Pass(PassType.New, 2);

      const passTable = new PassTable();
      passTable.passes = [existingPass, newPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'header-id');
      estimateItem.isAssemblyHeader = true;
      estimateItem.assemblyHeaderId = 'header-id';
      estimateItem.childItems = [];

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBe(headerFormula);
      expect(assemblyFormulaRepo.getAssemblyFormulaById).toHaveBeenCalledWith('header-id');
    });

    it('should create auto formula from pass result unit when editing existing pass without formulaId for non-assembly item', () => {
      const existingPass = new Pass(PassType.Add, 1);
      existingPass.formulaId = ''; // No formula ID
      existingPass.result.unit = 'sqft';
      const newPass = new Pass(PassType.New, 2);

      const passTable = new PassTable();
      passTable.passes = [existingPass, newPass];
      passTable.currentPassIndex = 0;
      component.passTable = passTable;

      const estimateItem = new EstimateItem('estimate-id', 'item-id');
      estimateItem.takeoffUnit = 'sqft';

      let result: Formula[];
      component.getFormulasFromRepository(estimateItem).subscribe((formulas) => {
        result = formulas;
      });

      expect(result.length).toBe(1);
      expect(result[0]).toBeDefined();
      expect(Formula.isAutoFormulaId(result[0].id)).toBe(true);
      expect(result[0].unit).toBe('sqft');
    });
  });

    describe('showFormulaSelect', () => {
  it('should showFormulaSelect', () => {
      component.takeoffCalculatorEstimateItem = undefined;
      expect(component.showFormulaSelect).toBe(false);
      component.takeoffCalculatorEstimateItem = new EstimateItem("1", "2");;
      expect(component.showFormulaSelect).toBe(true);
    })
  });;

    describe('isAssemblyEstimateItem', () => {
  it('should isAssemblyEstimateItem', () => {
      component.takeoffCalculatorEstimateItem = undefined;
      expect(component.isAssemblyEstimateItem).toBe(false);
      component.takeoffCalculatorEstimateItem = new EstimateItem("1", "2");
      expect(component.isAssemblyEstimateItem).toBe(false);
      let assys = [
        { member: false, header: true },
        { member: true, header: false },
        { member: true, header: true },
      ];
      assys.forEach(assy => {
        component.takeoffCalculatorEstimateItem.isAssemblyMember = assy.member;
        component.takeoffCalculatorEstimateItem.isAssemblyHeader = assy.header;
        expect(component.isAssemblyEstimateItem).toBe(true);
      });
    })
  });;

  describe('noCalculatorFormulaLoaded', () => {

    it('should disable noCalculatorFormulaLoaded when loading', () => {
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
      expect(component.noCalculatorFormulaLoaded).toBe(false);
    });

    it('should enable noCalculatorFormulaLoaded when not loading and no formula and no estimateIItem', () => {
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
      component.formula = undefined;
      component.takeoffCalculatorEstimateItem = undefined;
      expect(component.noCalculatorFormulaLoaded).toBe(true);
    });

    it('should disable noCalculatorFormulaLoaded when not loading but there is a formula', () => {
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
      component.formula = { id: '1' } as Formula;
      component.takeoffCalculatorEstimateItem = undefined;
      expect(component.noCalculatorFormulaLoaded).toBe(false);
    });

    it('should disable noCalculatorFormulaLoaded when not loading but there is a normal estimateIItem', () => {
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
      component.formula = undefined;
      component.takeoffCalculatorEstimateItem = new EstimateItem("1", "2");
      expect(component.noCalculatorFormulaLoaded).toBe(false);
    });

    it('should enable noCalculatorFormulaLoaded when we have a Combine Total Item', () => {
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
      const group = new EstimateItemGroupRow("1", "2");
      group.groupType = ViewRecGroupType.CombinedTotal;
      component.takeoffCalculatorEstimateItem = group;
      expect(component.noCalculatorFormulaLoaded).toBe(true);
    });
  });
 
    describe('disableFormulaSelect', () => {
  it('should disableFormulaSelect', () => {
      component.takeoffCalculatorEstimateItem = new EstimateItem("1", "2");
      component.passTable = new PassTable();
      component.passTable.addPass(PassType.Add, "", [], {name: "west", unit: "ft", value: 10});
      component.passTable.addPass(PassType.New, "", [], {name: "east", unit: "ft", value: 10});
      component.passTable.currentPassIndex = 0;

      expect(component.disableFormulaSelect).toBe(true);
      component.passTable.currentPassIndex = 1;
      expect(component.disableFormulaSelect).toBe(false);
    })
  });;  

    describe('onFocusVariable', () => {
  it('should scroll on focus', () => {
      const variable = new Variable();
      const takeoffVariable = new TakeoffVariable(variable);
      component.onFocusVariable(takeoffVariable);

      takeoffVariable.textInputLogic.value = '25';
      takeoffVariable.textInputLogic.errorCode = 'valueAboveMaxError';
      component.variablesList.push(takeoffVariable);
      component.variableField = { nativeElement: { scrollTop: 0, scrollHeight: 5 } } as ElementRef;

      component.onFocusVariable(takeoffVariable);
      expect(component.variableField.nativeElement.scrollTop).toEqual(5);
    })
  });;

     describe('updateCalculatorValueChange', () => {
  it('should updateCalculatorValueChange', () => {
      let values: VariableValue[] = [];
      let variables: Variable[] = [new Variable('id1', 'Wall length', 'ft'), new Variable('id2', 'Wall height', 'ft')];

      let result = component.updateCalculatorValueChange(values, variables, 'Wall length', 30, '', '', '');
      expect(result).toBe(true);
      expect(values.length).toBe(1);
      expect(values[0].value).toBe(30);

      result = component.updateCalculatorValueChange(values, variables, 'Wall length', 40, '', '', '');
      expect(result).toBe(true);
      expect(values.length).toBe(1);
      expect(values[0].value).toBe(40);

      result = component.updateCalculatorValueChange(values, variables, 'Pizza length', 50, '', '', '');
      expect(result).toBe(false);
      expect(values.length).toBe(1);
      expect(values[0].value).toBe(40);

      result = component.updateCalculatorValueChange(values, variables, 'Wall height', 10, '', '', '');
      expect(result).toBe(true);
      expect(values.length).toBe(2);
      expect(values[1].value).toBe(10);

      spyOn(component, 'updateCalculatorValueChange').and.returnValue(true as any);

      component.onValueChange('Wall height', 10, '', '', '', false);

      expect(component.isTakeoffCalcValueChanged).toBeTruthy();
    })
  });;

    describe('calculateQuantityResult', () => {
  it('calculateQuantityResult', () => {
      const eid = 'eid';

      const repositoryByKey = new RepositoryByKey<UnitWithCode>('code');
      component.setUnitByCodeRepository = repositoryByKey;
      component.calculateQuantityResult(undefined);

      const variable1 = new Variable();
      variable1.name = 'Length';
      variable1.unit = 'ft';
      variable1.order = 0;
      const variable2 = new Variable();
      variable2.name = 'Width';
      variable2.unit = 'ft';
      variable2.order = 1;

      const formula = new Formula();
      formula.id = 'f1';
      formula.name = 'Formula1';
      formula.variables = [variable1, variable2];
      formula.unit = 'sqft';
      formula.formulaDefinition = 'Length * Width';
      let formulas = [formula];

      component.doCalculateQuantityResult(formulas, [
        new VariableValue('Length', 1, 'ft'),
        new VariableValue('Width', 1, 'ft'),
      ]);

      const perimeter = new Formula();
      perimeter.id = 'f2';
      perimeter.name = 'Formula2';
      perimeter.variables = [variable1, variable2];
      perimeter.unit = 'ft';
      perimeter.formulaDefinition = '2 * (Length + Width)';

      component.doCalculateQuantityResult(
        [formula, perimeter],
        [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]
      );

      spyOn(component.formulaEngineManager, 'evaluateFormula').and.returnValue(throwError('error') as any);
      component.doCalculateQuantityResult(
        [formula],
        [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]
      );
      spyOn(component.formulaEngineManager, 'evaluateFormulas').and.returnValue(throwError('error') as any);
      component.doCalculateQuantityResult(
        [formula, perimeter],
        [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]
      );

      component.takeoffCalculatorEstimateItem = new EstimateItem(eid, '1');
      component.takeoffCalculatorEstimateItem.assemblyMemberId = '1';

      component.takeoffCalculatorEstimateItem.childItems = [new EstimateItem(eid, '2')];
      formulas = [new Formula(), undefined];
      component.ensureFormulas(formulas);

      component.takeoffCalculatorEstimateItem = new EstimateItem(eid, '1');
      component.takeoffCalculatorEstimateItem.formulaId = '1';
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(throwError('error') as any);
      component.calculateQuantityResult([]);
    })
  });;

    describe('set_estimateItem', () => {
  it('should set_estimateItem', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'Length';
      formula.variables = [new Variable('1', 'Length', 'ft'), new Variable('2', 'Width', 'ft')];
      formula.formulaDefinition = 'Length * Width';
      formula.unit = 'sf';
      component.initializeFromFormula(formula);

      const estimate = new Estimate('1', 'My Estimate');
      estimate.formulaRepository = new RepositoryById<Formula>();
      estimate.formulaRepository.add(formula);

      estimate.estimateItems = new RepositoryById<EstimateItem>();
      const estItem = new EstimateItem(estimate, '222');
      estItem.description = 'original description';
      estimate.estimateItems.add(estItem);

      estItem.formulaName = 'Length';
      expect(estItem.formulaId).toBe("1");
      expect(estItem.formulaName).toBe("Length");

      component.set_estimateItem = estItem;
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
      expect(component.takeoffCalculatorEstimateItem.description).toBe("original description");
      expect(component.takeoffCalculatorEstimateItem.formulaId).toBe("1");
      expect(component.takeoffCalculatorEstimateItem.formulaName).toBe("Length");
      expect(component.takeoffCalculatorEstimateItem.id).toBe("222");

      estItem.takeoffUnit = 'ft';
      component.set_estimateItem = estItem;
      expect(component.takeoffCalculatorEstimateItem.takeoffUnit).toBe('ft');

      estItem.takeoffUnit = 'sf';
      component.set_estimateItem = estItem;
      expect(component.takeoffCalculatorEstimateItem.takeoffUnit).toBe('sf');

      estItem.description = "im an item";
      component.set_estimateItem = estItem;
      expect(component.takeoffCalculatorEstimateItem.description).toBe("im an item");

      const estItem2 = new EstimateItem(estimate, '222');
      estItem2.formulaName = 'Length';
      estItem2.description = 'im an item';
      estItem2.takeoffUnit = 'sf';
      expect(estItem2.id).toBe("222");
      expect(estItem2.formulaId).toBe("1");
      //estItem2 is the same as estItem
      estItem2.takeoffQuantity = 7; //except this, which is a not setting change
      component.set_estimateItem = estItem2;
      //so it should not be set
      expect(component.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(0);

      estItem.formulaName = "Garfunkel";
      component.set_estimateItem = estItem;
      expect(component.takeoffCalculatorEstimateItem.formulaName).toBe("");

      estItem.formulaId = "2";
      component.set_estimateItem = estItem;
      expect(component.takeoffCalculatorEstimateItem.formulaId).toBe("2");

      component.set_estimateItem = undefined;
      expect(component.takeoffCalculatorEstimateItem).toBe(undefined);

    })
  });;

    describe('ngOnChanges', () => {
  it('ngOnChanges- On Error message change', () => {
      component.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
      component.takeoffCalculatorState.setErrorMessage('');
      component.ngOnChanges({ errorMessage: new SimpleChange('', 'error', true) });
      expect(component.takeoffCalculatorState.errorMessage).toEqual('error');

      component.takeoffCalculatorState.setErrorMessage('');
      component.ngOnChanges({ variablesList: new SimpleChange(undefined, [], true) });
      expect(component.takeoffCalculatorState.errorMessage).toEqual('');
    })
  });;

    describe('onTakeoff2DClicked', () => {
  it('on 2D Takeoff Click', () => {
      const spy = spyOn(component.takeoff2DButtonClicked, 'emit');
      component.onTakeoff2DClicked();
      expect(spy).toHaveBeenCalled();
    })
  });;

  xit('should link with selected annotation length value when variable unit type is Length using variable unit code', () => {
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
    //takeoffVariable.linked = false;
    component.canLinkVariables = true;

    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [{ takeoffId: 'takeoff-id' }],
    } as TakeoffAnnotationGroup;
    component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;
    const unitWithCode = UnitWithCode.createBasic('sqft', 'Square Feet', 'Length', '');
    component.allUnits = [unitWithCode, unitWithCodeNumber];

    const annotationLength = 10;
    //component.annotationLength = annotationLength;

    //let onLinkingVariableEmitSpy = spyOn(component.onLinkingVariable,'emit');
    let doUnitConversionSpy = spyOn(component.unitRepository, 'doUnitConversion').and.returnValue(annotationLength);
    component.onLinkButtonClick(takeoffVariable);

    //expect(onLinkingVariableEmitSpy).toHaveBeenCalled();
    expect(doUnitConversionSpy).toHaveBeenCalledWith(annotationLength, 'ft', variable.unit);
    expect(component.takeoffCalculatorEstimateItem.takeoffId).toBe('takeoff-id');
    expect(stateService.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'takeoff-id');
  });

  xit('should link with selected annotation length value when variable unit type is Length using variable unit name', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'sqft';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    //takeoffVariable.linked = false;
    component.canLinkVariables = true;
    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [{ takeoffId: null }],
    } as TakeoffAnnotationGroup;
    component.takeoffCalculatorEstimateItem = { takeoffId: 'next-takeoffId' } as EstimateItem;

    const unitWithCode = UnitWithCode.createBasic('sqft', 'Square Feet', 'Length', '');
    component.allUnits = [unitWithCode, unitWithCodeNumber];

    const annotationLength = 10;
    //component.annotationLength = annotationLength;

    //let onLinkingVariableEmitSpy = spyOn(component.onLinkingVariable,'emit');
    let doUnitConversionSpy = spyOn(component.unitRepository, 'doUnitConversion').and.returnValue(annotationLength);
    component.onLinkButtonClick(takeoffVariable);

    //expect(onLinkingVariableEmitSpy).toHaveBeenCalled();
    expect(doUnitConversionSpy).toHaveBeenCalledWith(annotationLength, 'ft', variable.unit);
    expect(stateService.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
  });

  xit('should link with selected annotation perimeter value when annotation type is Area', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'sqft';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    //takeoffVariable.linked = false;
    component.canLinkVariables = true;

    const annotationLength = 10.34;
    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [
      {
        length: annotationLength,
        area: undefined,
        groupType: AnnotationGroupType.areaTakeoff,
        },
      ],
    } as AreaTakeoffAnnotationGroup;
    component.takeoffCalculatorEstimateItem = { takeoffId: 'next-takeoffId' } as EstimateItem;

    const unitWithCode = UnitWithCode.createBasic('sqft', 'Square Feet', 'Length', '');
    component.allUnits = [unitWithCode, unitWithCodeNumber];

    //component.annotationLength = undefined;
    //component.annotationCount = undefined;

    //let spy = spyOn(component.onLinkingVariable,'emit');
    let doUnitConversionSpy = spyOn(component.unitRepository, 'doUnitConversion').and.returnValue(annotationLength);
    component.onLinkButtonClick(takeoffVariable);

    //expect(spy).toHaveBeenCalled();
    expect(doUnitConversionSpy).toHaveBeenCalledWith(annotationLength, 'ft', variable.unit);
    expect(stateService.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
  });

  xit('should link with selected annotation length value when variable unit type is Count using variable unit name', () => {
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
    //takeoffVariable.linked = false;
    component.canLinkVariables = true;
    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [{ takeoffId: null, groupType: AnnotationGroupType.manualCountTakeoff }],
    } as ManualCountTakeoffAnnotationGroup;
    component.takeoffCalculatorEstimateItem = { takeoffId: 'next-takeoffId' } as EstimateItem;

    const unitWithCode = UnitWithCode.createBasic('sqft', 'Square Feet', 'Length', '');
    component.allUnits = [unitWithCode, unitWithCodeNumber];

    const annotationCount = 10;
    //component.annotationLength = undefined;
    //component.annotationCount = { counted: annotationCount, totalCount: annotationCount + 1 };

    //let onLinkingVariableEmitSpy = spyOn(component.onLinkingVariable,'emit');
    let doUnitConversionSpy = spyOn(component.unitRepository, 'doUnitConversion');
    component.onLinkButtonClick(takeoffVariable);

    //expect(onLinkingVariableEmitSpy).toHaveBeenCalled();
    expect(doUnitConversionSpy).not.toHaveBeenCalled();
    expect(stateService.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
  });

  xit('should link with selected annotation Area value when variable unit type is Area using variable unit name', () => {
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
    //takeoffVariable.linked = false;
    component.canLinkVariables = true;

    const annotationArea = 10.34;
    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [{ area: annotationArea, groupType: AnnotationGroupType.areaTakeoff }],
    } as AreaTakeoffAnnotationGroup;
    component.takeoffCalculatorEstimateItem = { takeoffId: 'next-takeoffId' } as EstimateItem;

    const unitWithCode = UnitWithCode.createBasic('sqft', 'Square Feet', 'Length', '');
    component.allUnits = [unitWithCode, unitWithCodeNumber];

    //component.annotationCount = undefined;
    //component.annotationLength = undefined;

    //let onLinkingVariableEmitSpy = spyOn(component.onLinkingVariable,'emit');
    let doUnitConversionSpy = spyOn(component.unitRepository, 'doUnitConversion').and.returnValue(annotationArea);
    component.onLinkButtonClick(takeoffVariable);

    //expect(onLinkingVariableEmitSpy).toHaveBeenCalled();
    expect(doUnitConversionSpy).toHaveBeenCalledWith(annotationArea, 'sqft', variable.unit);
    expect(stateService.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
  });

  xit('should not link when selected annotation and variable unit type is not valid', () => {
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
    component.canLinkVariables = true;

    const unitWithCode = UnitWithCode.createBasic('sqft', 'Square Feet', 'Length', '');
    component.allUnits = [unitWithCode, unitWithCodeNumber];

    const annotationCount = 10;
    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [{takeoffId: null }],
    } as LengthTakeoffAnnotationGroup;
    //component.annotationCount = { counted: annotationCount, totalCount: annotationCount + 1 };
    //component.annotationLength = undefined;

    //const emitSpy = spyOn(component.isInvalidLink, 'emit');
    component.onLinkButtonClick(takeoffVariable);

    //expect(emitSpy).toHaveBeenCalledWith(true);
    expect(stateService.linkAnnotationGroup).not.toHaveBeenCalledWith('group-id', 'next-takeoffId');
  });

  xit('should not link when selected annotation length is undefined', () => {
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
    component.canLinkVariables = true;

    const unitWithCode = UnitWithCode.createBasic('sqft', 'Square Feet', 'Length', '');
    component.allUnits = [unitWithCode, unitWithCodeNumber];

    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [{takeoffId: null }],
    } as LengthTakeoffAnnotationGroup;
    //component.annotationLength = undefined;
    //component.annotationCount = undefined;

    //const emitSpy = spyOn(component.isInvalidLink, 'emit');
    component.onLinkButtonClick(takeoffVariable);

    //expect(emitSpy).toHaveBeenCalledWith(true);
    expect(stateService.linkAnnotationGroup).not.toHaveBeenCalledWith('group-id', 'next-takeoffId');
  });

    describe('onLinkButtonClick', () => {
  it('should not link when variable text input has error', () => {
      const variable = new Variable();
      variable.id = '1';
      variable.unit = 'floor';
      variable.minimum = 0;
      variable.maximum = 5;
      const takeoffVariable = new TakeoffVariable(variable);
      takeoffVariable.textInputLogic = new TextInputLogic();
      takeoffVariable.textInputLogic.setInitialValue(2);
      takeoffVariable.textInputLogic.errorCode = 'error';
      takeoffVariable.variable = variable;
      //takeoffVariable.linked = false;
      component.canLinkVariables = true;
      const annotationLength = 10.34;
      component.selectedAnnotationGroup = {
        id: 'group-id',
        drawingId: 'drawing-id',
        annotations: [{length: annotationLength }],
      } as LengthTakeoffAnnotationGroup;
      component.takeoffCalculatorEstimateItem = { id: 'next-takeoffId' } as EstimateItem;

      //component.annotationLength = undefined;
      //component.annotationCount = undefined;

      //let emitSpy = spyOn(component.onLinkingVariable, 'emit');
      //let doUnitConversionSpy = spyOn(component.unitRepository, 'doUnitConversion').and.returnValue(annotationLength);
      component.onLinkButtonClick(takeoffVariable);

      //expect(doUnitConversionSpy).toHaveBeenCalledWith(annotationLength, 'ft', variable.unit);
      //expect(emitSpy).not.toHaveBeenCalled();
      expect(stateService.linkAnnotationGroup).not.toHaveBeenCalledWith('group-id', 'next-takeoffId');
    })
  });;

  xit('should unlink and set quantity result as 0 and check for unlinked variables in the list', () => {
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
    //takeoffVariable.linked = true;
    takeoffVariable.annotationId = 'a1';
    takeoffVariable.drawingId = 'd1';
    component.canLinkVariables = true;

    component.selectedAnnotationGroup = {
      id: 'group-id',
      drawingId: 'drawing-id',
      annotations: [{ takeoffId: 'linked-takeoff-id' }],
    } as TakeoffAnnotationGroup;
    component.takeoffCalculatorEstimateItem.id = 'est-id';
    component.takeoffCalculatorEstimateItem.takeoffId = 'takeoff-id';

    //let onLinkingVariableEmitSpy = spyOn(component.onLinkingVariable, 'emit');
    component.onLinkButtonClick(takeoffVariable);

    expect(stateService.linkAnnotationGroup).not.toHaveBeenCalledWith('group-id', 'next-takeoffId');
    expect(takeoffVariable.linked).toBeFalsy();
    expect(takeoffVariable.annotationId).toBeNull();
    expect(takeoffVariable.drawingId).toBeNull();
    expect(component.calculationResultLogic.value).toBe('');
    //expect(onLinkingVariableEmitSpy).toHaveBeenCalledWith(true);
  });

  // it('should set annotation length value from store', () => {
  //   const stateService = TestBed.inject(StateService);
  //   stateService.annotationLength$ = of(10);
  //   createComponent();

  //   fixture.detectChanges();

  //   expect(component.annotationLength).toBe(10);
  // })

  // it('should set annotation count value from store', () => {
  //   const stateService = TestBed.inject(StateService);
  //   stateService.annotationCount$ = of({counted: 10, totalCount: 11});
  //   createComponent();

  //   fixture.detectChanges();

  //   expect(component.annotationCount).toEqual({counted: 10, totalCount: 11});
  // })

    describe('ngOnInit', () => {
  it('should set annotation groups and assign selected annotation group if undefined', () => {
      const mockAnnotationGroups = [
        {
          id: 'test-1-group-id',
          estimateLineItemId: '1',
          annotations: [
            {
              id: 'annotation-1',
              multiDrawingLink: {
                linkGroupId: 'PENDING',
              },
              takeoffId: '1',
            },
            {
              id: 'annotation-2',
              multiDrawingLink: {
                linkGroupId: 'PENDING',
              },
              takeoffId: '2',
            },
          ],
        } as AnnotationGroup,
      ];

      const mockAnnotationsSaved = {
        annotationGroupIds: ['test-1-group-id', 'test-2-group-id'],
        correlationId: '1',
        replacedAnnotationGroups: [],
        drawingId: '2'      
      };

      const stateService = TestBed.inject(StateService);
      stateService.annotationGroups$ = of(mockAnnotationGroups);
      stateService.annotationsSaved$ = of(mockAnnotationsSaved);

      component.selectedAnnotationGroup = undefined;

      createComponent();
      component.canLinkVariables = true;

      fixture.detectChanges();

      expect(component.annotationGroups).toBe(mockAnnotationGroups);
      expect(component.selectedAnnotationGroup).toBe(mockAnnotationGroups[0]);
    })
  });;

    describe('general', () => {
  it('should set variable link status', () => {
      const variable = new Variable();
      variable.id = '1';
      variable.name = 'X';
      variable.minimum = 0;
      variable.maximum = 5;
      const takeoffVariable = new TakeoffVariable(variable);
      takeoffVariable.textInputLogic = new TextInputLogic();
      takeoffVariable.textInputLogic.setInitialValue(2);
      //takeoffVariable.linked = true;
      takeoffVariable.variable = variable;
      takeoffVariable.annotationId = 'a1';
      component.variablesList = [takeoffVariable];

      component.selectedAnnotationGroup = {
        id: 'group-id',
        drawingId: 'drawing-id',
        annotations: [{ takeoffId: 'linked-takeoff-id' }],
      } as TakeoffAnnotationGroup;
      component.takeoffCalculatorEstimateItem.id = 'est-id';
      component.takeoffCalculatorEstimateItem.takeoffId = 'takeoff-id';

      // const mockCanvasLink = { variableName: 'X', annotationId: '1' } as CanvasLink;

      // component.setVariableLinkStatus = { [mockCanvasLink.variableName]: mockCanvasLink };

      expect(component.variablesList[0].linked).toBeTruthy();
      //expect(component.linkedVariable).toEqual(component.variablesList[0]);
      expect(component.takeoffCalculatorEstimateItem.takeoffId).not.toBe(component.takeoffCalculatorEstimateItem.id);
    })
  });;

  // it('should set unlink details if defined', () => {
  //   createComponent();
  //   const unlinkDetails = { itemId: 'ei-id', annotationGroupId: 'ag-id'};
  //   let expected = { value: '{"unlinkItemId":"ei-id","deletedAnnotationGroupId":"ag-id"}' };

  //   component.setUnlinkDetails = unlinkDetails;

  //   expect(takeoffCalculatorService.clear).toHaveBeenCalledWith(component.unlinkKey);
  //   expect(takeoffCalculatorService.store).toHaveBeenCalledWith(component.unlinkKey, expected);
  // });

  xit('should not set unlink details if not defined', () => {
    // createComponent();
    // component.setUnlinkDetails = undefined;
    // expect(takeoffCalculatorService.clear).not.toHaveBeenCalled();
    // expect(takeoffCalculatorService.store).not.toHaveBeenCalled();
  });

    describe('isAutoFormulaLoaded', () => {
  it('should return false if estimate item has variable with formula unit', () => {
      component.takeoffCalculatorEstimateItem = new EstimateItem('ei1', 'e1');
      component.takeoffCalculatorEstimateItem.takeoffUnit = 'sqft';
      component.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
      component.takeoffCalculatorState.autoFormulaLoaded = false;

      const itemUnitChangedSpy = spyOn(component.takeoffCalculatorState, 'itemUnitChanged');

      expect(component.isAutoFormulaLoaded()).toBeFalsy();
      expect(itemUnitChangedSpy).toHaveBeenCalledWith('sqft');
    })
  });;

    describe('isAutoFormulaLoaded', () => {
  it('should return true if estimate item has no variable with formula unit', () => {
      component.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
      component.takeoffCalculatorState.autoFormulaLoaded = true;

      expect(component.isAutoFormulaLoaded()).toBeTruthy();
    })
  });;

  describe('passNextPrev', () => {
    it('should move between passes through the pass navigation buttons', () => {
      expect(component.passTable.currentPass.type).toBe(PassType.New);

      component.onPassPreviousClicked();
      component.onPassNextClicked();

      component.passTable.passes = [new Pass(PassType.Add, 1), new Pass(PassType.Add, 2), new Pass(PassType.Add, 3)];

      component.passTable.currentPassIndex = 1;
      component.onPassPreviousClicked();
      expect(component.passTable.currentPassIndex).toBe(0);
      component.onPassNextClicked();
      expect(component.passTable.currentPassIndex).toBe(1);
    });

    it('should restore the active formula after moving to another saved pass', () => {
      let getByIdFormula: Formula;
      let formula1 = new Formula();
      formula1.id = "1";
      formula1.name = 'formula 1';
      formula1.variables = [new Variable('v1', 'Length', 'ft')];
      formula1.unit = 'ft';
      let formula2 = new Formula();
      formula2.id = "2";
      formula2.name = 'formula 2';
      formula2.variables = [new Variable('v2', 'Width', 'ft')];
      formula2.unit = 'ft';

      component.formula = formula2;
      component.variablesList = [new TakeoffVariable(new Variable('v2', 'Width', 'ft'))];
      component.takeoffCalculatorValues = [new VariableValue('Width', 20, 'ft')];

      getByIdFormula = formula1;
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(getByIdFormula) as any);

      component.passTable = new PassTable();
      component.passTable.addPass(PassType.Add, "", [], {name: "west", unit: "ft", value: 10});
      component.passTable.addPass(PassType.Add, "", [], {name: "east", unit: "ft", value: 20});
      component.passTable.addPass(PassType.New, "", [], {name: "", unit: "ft", value: 30});

      component.passTable.currentPassIndex = 0;
      let pass = component.passTable.currentPass;
      pass.formulaId = formula1.id;
      component.passTable.currentPassIndex = 1;
      pass = component.passTable.currentPass;
      pass.formulaId = formula2.id;

      component.passTable.currentPassIndex = 0;
      component.passNextPrev(true);
      expect(component.formula.id).toBe(formula2.id);
    });

    it('should restore the destination pass formula when passNextPrev lands on a pass with formulaId', () => {
      const formula1 = new Formula();
      formula1.id = 'formula-1';
      formula1.name = 'Formula 1';
      formula1.variables = [new Variable('v1', 'Length', 'ft')];
      formula1.unit = 'ft';

      const formula2 = new Formula();
      formula2.id = 'formula-2';
      formula2.name = 'Formula 2';
      formula2.variables = [new Variable('v2', 'Width', 'ft')];
      formula2.unit = 'ft';

      component.variablesList = [new TakeoffVariable(new Variable('v1', 'Length', 'ft'))];
      component.takeoffCalculatorValues = [new VariableValue('Length', 10, 'ft')];
      component.passTable = new PassTable();
      component.passTable.addPass(PassType.Add, '', [new PassValue('Length', 'ft', 10)], { name: '', unit: 'ft', value: 10 });
      component.passTable.addPass(PassType.Add, '', [new PassValue('Length', 'ft', 20)], { name: '', unit: 'ft', value: 20 });
      component.passTable.addPass(PassType.New, '', [], { name: '', unit: 'ft', value: 0 });
      component.passTable.passes[0].formulaId = formula1.id;
      component.passTable.passes[1].formulaId = formula2.id;
      component.passTable.currentPassIndex = 0;

      const getFormulaByIdSpy = spyOn(TestBed.inject(FormulaRepository), 'getById').and.callFake((formulaId: string) => of(formulaId === formula2.id ? formula2 : formula1));

      component.passNextPrev(true);

      expect(getFormulaByIdSpy).toHaveBeenCalledWith(formula2.id);
      expect(component.passTable.currentPass).toBe(component.passTable.passes[1]);
      expect(component.formulaId).toBe(formula2.id);
      expect(component.formulaName).toBe(formula2.name);
    });

    it('should bypass formula restoration when passNextPrev lands on a pass without formulaId', () => {
      const pass1 = new Pass(PassType.Add, 1);
      pass1.formulaId = 'formula-1';
      pass1.values = [new PassValue('Length', 'ft', 10)];
      pass1.result = new PassValue('', 'ft', 10);

      const pass2 = new Pass(PassType.Add, 2);
      pass2.formulaId = '';
      pass2.values = [new PassValue('Length', 'ft', 20)];
      pass2.result = new PassValue('', 'ft', 20);

      const newPass = new Pass(PassType.New, 3);

      component.variablesList = [new TakeoffVariable(new Variable('v1', 'Length', 'ft'))];
      component.takeoffCalculatorValues = [new VariableValue('Length', 10, 'ft')];
      component.passTable = new PassTable();
      component.passTable.passes = [pass1, pass2, newPass];
      component.passTable.currentPassIndex = 0;

      const getFormulaByIdSpy = spyOn(TestBed.inject(FormulaRepository), 'getById');

      component.passNextPrev(true);

      expect(getFormulaByIdSpy).not.toHaveBeenCalled();
      expect(component.passTable.currentPassIndex).toBe(1);
      expect(component.passTable.currentPass).toBe(pass2);
    });

    it('should reload the new pass through changedCurrentPass when passNextPrev lands on the last pass', () => {
      const formula = new Formula();
      formula.id = 'formula-1';
      formula.name = 'Formula 1';
      formula.variables = [new Variable('v1', 'Length', 'ft')];
      formula.unit = 'ft';

      const estimateItem = new EstimateItem('estimate-id', 'estimate-item-1');
      estimateItem.description = 'Estimate item';
      estimateItem.takeoffUnit = 'ft';
      estimateItem.formulaId = formula.id;
      estimateItem.passesByNumber = {};

      const savedPass = new Pass(PassType.Add, 1);
      savedPass.formulaId = formula.id;
      savedPass.values = [new PassValue('Length', 'ft', 10)];
      savedPass.result = new PassValue('', 'ft', 10);

      const newPass = new Pass(PassType.New, 2);
      newPass.values = [new PassValue('Length', 'ft', 20)];
      newPass.result = new PassValue('', 'ft', 20);

      component.enableTakeoff2D = false;
      component.takeoffCalculatorEstimateItem = estimateItem;
      component.variablesList = [new TakeoffVariable(new Variable('v1', 'Length', 'ft'))];
      component.takeoffCalculatorValues = [new VariableValue('Length', 10, 'ft')];
      component.passTable = new PassTable();
      component.passTable.passes = [savedPass, newPass];
      component.passTable.currentPassIndex = 0;
      component.takeoffQuantityLogic.setValueDirect(999);

      const getByIdSpy = spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula));

      component.passNextPrev(true);

      expect(getByIdSpy).toHaveBeenCalledWith(formula.id);
      expect(component.passTable.currentPassIndex).toBe(1);
      expect(component.passTable.currentPass).toBe(newPass);
      expect(component.passTable.passes).toEqual([savedPass, newPass]);
      expect(component.takeoffQuantityLogic.value).toBe('10');
    });
  });


    describe('initializeFromFormula', () => {
  it('should initializeFromFormula', () => {
      let formula1 = new Formula();
      formula1.id = "id1";
      formula1.id = "name1";
      formula1.variables = [ new Variable("v1", "variableName", "ft")];
      component.initializeFromFormula(formula1);
      expect(component.formulaId).toBe(formula1.id);
      expect(component.formulaSelectLogic.value).toBe(formula1.name);
      expect(component.takeoffCalculatorValues.length).toBe(formula1.variables.length);
      expect(component.takeoffCalculatorState.autoFormulaLoaded).toBe(false);

    })
  });;


    describe('applyVariableValueChanges', () => {
  it('should change variables', () => {
      const v1 = new Variable('id1', 'Slab length', 'ft');
      const tv1 = new TakeoffVariable(v1);
      const pv1 = new PassValue('Slab length', 'ft', 0);

      component.applyVariableValueChanges([pv1]);

      component.variablesList = [tv1];

      component.applyVariableValueChanges([pv1]);

      pv1.value = 10;
      component.applyVariableValueChanges([pv1]);

      expect(tv1.textInputLogic.floatingPointValue).toBe(10);
    })
  });;

    describe('onUnlinkButtonClick', () => {
  it('should LinkUnlink', () => { // COVERAGE_ONLY
      const v = new Variable('1', 'Wall Length', 'ft');
      component.canLinkVariables = true;
      component.onUnlinkButtonClick(new TakeoffVariable(v));
      component.onShowLinkButtonClick(new TakeoffVariable(v));
    })
  });;

    describe('setSelectedAnnotationGroup', () => {
  it('should set selected annotation group', () => {
      const annotationGroup = { id: 'b-123', drawingId: 'd-123' } as AnnotationGroup;
      component.setSelectedAnnotationGroup(annotationGroup);
      expect(component.selectedAnnotationGroup).toBe(annotationGroup);
    })
  });;

    describe('setPasses', () => {
  it('should set passes', () => {
      const passKey = Pass.passNumberFieldNamePrefix + '1';
      const passes = {};
      passes[passKey] = new Pass(PassType.Add, 1);

      component.setPasses(passes);
      expect(component.passTable.passes.length).toBe(2); // we add a New Pass, so it's 2
    })
  });;

    describe('onRemovePassClicked', () => {
  it('should onRemovePassClicked', () => {
      const spy = spyOn(component, 'showSnackBar');
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
      component.onRemovePassClicked();
      expect(spy).toHaveBeenCalled();

      const spyBusy = spyOn(component, 'showBusyCalculatingSnackBar');
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.Calculating;
      component.onRemovePassClicked();
      expect(spyBusy).toHaveBeenCalled();
    })
  });;

    describe('onReplacePassClicked', () => {
  it('should onReplacePassClicked', () => {
      const spy = spyOn(component, 'showSnackBar');
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
      component.onReplacePassClicked();
      expect(spy).toHaveBeenCalled();

      const spyBusy = spyOn(component, 'showBusyCalculatingSnackBar');
      component.takeoffCalculatorState.status = TakeoffCalculatorStatus.Calculating;
      component.onReplacePassClicked();
      expect(spyBusy).toHaveBeenCalled();
    })
  });;

    describe('showBusyCalculatingSnackBar', () => {
  it('should showBusyCalculatingSnackBar', () => {
      const spy = spyOn(component.snackbarService, 'show');

      component.showBusyCalculatingSnackBar();
      expect(spy).toHaveBeenCalled();
    })
  });;

    describe('passesLoaded', () => {
  it('should set takeoffQuantityLogic when passesLoaded is called', () => {
      // Setup
      component.takeoffCalculatorEstimateItem.takeoffUnit = 'sqft';
      const mockTotal = 10.5;
      const existingPass = new Pass(PassType.Add, 1);
      existingPass.result = new PassValue('', 'sqft', mockTotal);
      let passesArray: Pass[] = [existingPass];
      
      component.passTable = new PassTable();
      component.passTable.createNewPass(PassType.New, "", [new PassValue("", "sqft", 5)], new PassValue("", "sqft", 5));
      
      // Act
      component.passesLoaded(passesArray, component.getExistingNewPass(), true);
      
      // Assert
      expect(component.passTable.passes.last().values[0].value).toEqual(5);
      expect(component.takeoffQuantityLogic.value).toEqual(mockTotal.toString());
    })
  });;

    describe('passesLoaded', () => {
  it('should set takeoffQuantityLogic when passesLoaded is called and empty takeoffUnit', () => {
      // Setup
      component.takeoffCalculatorEstimateItem.takeoffUnit = '';
      const mockTotal = 10.5;
      const existingPass = new Pass(PassType.Add, 1);
      existingPass.result = new PassValue('', '', mockTotal);
      let passesArray: Pass[] = [existingPass];
      
      // Act
      component.passesLoaded(passesArray, null, true);
      
      // Assert
      expect(component.takeoffQuantityLogic.value).toEqual(mockTotal.toString());
    })
  });;

  describe('passesLoaded', () => {
    it('should preserve an existing new pass and recalculate the total when setPasses rebuilds the pass table', () => {
      const existingNewPass = new Pass(PassType.New, 2);
      existingNewPass.values = [new PassValue('saved', 'sqft', 5)];
      existingNewPass.result = new PassValue('', 'sqft', 8);

      var firstPass = new Pass(PassType.Add, 1);
      firstPass.values = [new PassValue('first', 'sqft', 3)];
      firstPass.result = new PassValue('', 'sqft', 3);
      component.passTable = new PassTable();
      component.passTable.passes = [new Pass(PassType.Add, 1), existingNewPass];
      component.passTable.currentPassIndex = 1;
      component.resultUnit = 'sqft';

      component.setPasses([new Pass(PassType.Add, 1)]);

      expect(component.passTable.passes.last().type).toBe(PassType.New);
      expect(component.passTable.passes.last().values[0].value).toBe(5);
      expect(component.passTable.passes.last().result.value).toBe(8);
      expect(component.takeoffQuantityLogic.value).toBe('');
      expect(component.calculationResultLogic.value).toBe('8');
    });

    it('should load the current pass formula when the selected pass has a formulaId', () => {
      const formula = new Formula();
      formula.id = 'formula-1';
      formula.name = 'Formula One';
      formula.variables = [new Variable('v1', 'Length', 'ft')];
      formula.unit = 'sqft';
      const pass = new Pass(PassType.Add, 1);
      pass.formulaId = formula.id;
      component.initialPassIndex = 0;

      const getFormulaSpy = spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula));

      component.passesLoaded([pass], null, false);

      expect(getFormulaSpy).toHaveBeenCalledWith(formula.id);
      expect(component.formulaId).toBe(formula.id);
    });

    it('should restore pass values into variablesList and takeoffCalculatorValues after loading a pass formula', () => {
      const formula = new Formula();
      formula.id = 'formula-restore';
      formula.name = 'Formula Restore';
      formula.unit = 'ft';
      formula.variables = [new Variable('v1', 'Length', 'ft')];
      formula.variables[0].order = 0;

      const pass = new Pass(PassType.Add, 1);
      pass.formulaId = formula.id;
      pass.values = [new PassValue('Length', 'ft', 42, 'Length label', 'drawing-1', 'annotation-1')];
      pass.result = new PassValue('', 'ft', 42);

      component.initialPassIndex = 0;
      component.variablesList = [];
      component.takeoffCalculatorValues = [];
      component.resultUnit = 'ft';
      component.takeoffCalculatorEstimateItem = new EstimateItem('estimate-id', '1');
      component.takeoffCalculatorEstimateItem.takeoffUnit = 'ft';

      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula));
      spyOn(component.takeoffCalculatorState, 'formulaLoaded').and.callFake(() => {
        component.takeoffCalculatorState.variablesList = [new Variable('v1', 'Length', 'ft')];
      });

      component.passesLoaded([pass], null, false);

      expect(component.formulaName).toBe(formula.name);
      expect(component.variablesList[0].textInputLogic.floatingPointValue).toBe(42);
      expect(component.variablesList[0].drawingId).toBe('drawing-1');
      expect(component.variablesList[0].annotationId).toBe('annotation-1');
      expect(component.takeoffCalculatorValues[0].value).toBe(42);
      expect(component.takeoffCalculatorValues[0].valueName).toBe('Length label');
      expect(component.takeoffCalculatorValues[0].drawingId).toBe('drawing-1');
      expect(component.takeoffCalculatorValues[0].annotationId).toBe('annotation-1');
      expect(component.takeoffQuantityLogic.value).toBe('42');
    });

    it('should fall back to variable initialization when the selected pass formula is missing', () => {
      const pass = new Pass(PassType.Add, 1);
      pass.formulaId = 'missing-formula';
      pass.result = new PassValue('', 'ft', 7);
      component.initialPassIndex = 0;

      const variable = new Variable('v1', 'Length', 'ft');
      variable.initialValue = 7;
      const takeoffVariable = new TakeoffVariable(variable);
      takeoffVariable.textInputLogic = new TextInputLogic();
      component.variablesList = [takeoffVariable];

      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined));

      component.passesLoaded([pass], null, false);

      expect(component.takeoffCalculatorValues.length).toBe(1);
      expect(component.takeoffCalculatorValues[0].value).toBe(7);
      expect(component.variablesList[0].textInputLogic.floatingPointValue).toBe(7);
      expect(component.takeoffQuantityLogic.value).toBe('');
    });

    it('should load the estimate item formula when the current pass is new without a formulaId', () => {
      component.takeoffCalculatorEstimateItem = new EstimateItem('estimate-id', '1');
      component.takeoffCalculatorEstimateItem.takeoffUnit = 'sqft';

      const getFormulaByIdSpy = spyOn(TestBed.inject(FormulaRepository), 'getById');

      component.passesLoaded([], null, false);

      expect(getFormulaByIdSpy).not.toHaveBeenCalled();
      expect(component.passTable.currentPass).toBe(component.passTable.passes.last());
      expect(component.passTable.currentPass.type).toBe(PassType.New);
      expect(component.formulaId).toBe(Formula.composeAutoFormulaId('sqft'));
    });

    it('should fall back when the current pass is new and there is no estimate item', () => {
      const variable = new Variable('v1', 'Length', 'ft');
      variable.initialValue = 9;
      const takeoffVariable = new TakeoffVariable(variable);
      takeoffVariable.textInputLogic = new TextInputLogic();
      component.variablesList = [takeoffVariable];

      const existingPass = new Pass(PassType.Add, 1);
      existingPass.result = new PassValue('', 'ft', 9);

      component.takeoffCalculatorEstimateItem = undefined;
      component.passesLoaded([existingPass], null, false);

      expect(component.takeoffCalculatorValues.length).toBe(1);
      expect(component.takeoffCalculatorValues[0].value).toBe(9);
      expect(component.passTable.currentPass.type).toBe(PassType.New);
      expect(component.takeoffQuantityLogic.value).toBe('');
    });

    it('should skip formula loading for a non-new pass without formulaId', () => {
      const pass = new Pass(PassType.Add, 1);
      pass.result = new PassValue('', 'ft', 11);
      component.initialPassIndex = 0;

      const variable = new Variable('v1', 'Length', 'ft');
      variable.initialValue = 11;
      const takeoffVariable = new TakeoffVariable(variable);
      takeoffVariable.textInputLogic = new TextInputLogic();
      component.variablesList = [takeoffVariable];

      const getFormulaSpy = spyOn(TestBed.inject(FormulaRepository), 'getById');

      component.passesLoaded([pass], null, false);

      expect(getFormulaSpy).not.toHaveBeenCalled();
      expect(component.takeoffCalculatorValues.length).toBe(1);
      expect(component.takeoffCalculatorValues[0].value).toBe(11);
      expect(component.passTable.currentPass).toBe(pass);
      expect(component.takeoffQuantityLogic.value).toBe('');
    });
  });

  describe('onFormulaSelectSelected and onFormulaSelectEntered and updateAllFormulas', () => {
    let formula1 = new Formula();
    let formula2 = new Formula();
    let formula3 = new Formula();
    formula1.id = "test1Id";
    formula1.name = "test1";
    formula2.id = "test2Id";
    formula2.name = "test2";
    formula3.id = Formula.autoformulaIdPrefix;
    formula3.name = "test3";

    beforeEach(() => {
      component.passTable = new PassTable();
      component.passTable.createNewPass(PassType.New, '', [], new PassValue('', 'sqft', 0));
      component.passTable.currentPassIndex = 0;
      component.resultUnit = 'sqft';
      component.takeoffCalculatorValues = [new VariableValue('Length', 12, 'ft')];
      spyOn(component.takeoffCalculatorState, 'calculateQuantityResult');
    });

      describe('onFormulaSelectSelected', () => {
  it('should onFormulaSelectSelected', () => {

        component.allFormulas = [formula1, formula2];
        
        component.formulaSelectSearchProvider.setItems(component.allFormulas, false);

        let selected = new SuggestionSelection();
        component.takeoffCalculatorEstimateItem = new EstimateItem('eid', '1');
        component.takeoffCalculatorEstimateItem.takeoffUnit = "sqft";
        component.takeoffCalculatorEstimateItem.formulaId = formula1.id;
        
        selected.suggestion = new FormulaSearchType(formula1, formula1.name);
        component.useSelectedFormula = false;
        component.onFormulaSelectSelected(selected);
        expect(component.useSelectedFormula).toBe(true);
        expect(component.passTable.passes.last().formulaId).toBe(formula1.id);

        selected.suggestion = new FormulaSearchType(formula3, formula3.name);
        component.useSelectedFormula = false;
        component.onFormulaSelectSelected(selected);
        expect(component.useSelectedFormula).toBe(true);
        expect(component.passTable.passes.last().formulaId).toBe(formula3.id);
        expect(component.passTable.passes.last().values).toEqual(component.takeoffCalculatorValues);
        expect(component.passTable.passes.last().result.unit).toBe('sqft');
      })
  });;


      describe('onFormulaSelectEntered', () => {
  it('should onFormulaSelectEntered', () => {
        component.takeoffCalculatorEstimateItem = new EstimateItem('eid', '1');
        component.takeoffCalculatorEstimateItem.takeoffUnit = "sqft";
        component.takeoffCalculatorEstimateItem.formulaId = formula1.id;

        component.formulasForSelect = [formula1, formula2, formula3];

        component.formulaSelectLogic.value = formula1.name;
        component.useSelectedFormula = false;
        component.onFormulaSelectEntered();
        expect(component.useSelectedFormula).toBe(true);
        expect(component.passTable.passes.last().formulaId).toBe(formula1.id);

        component.formulaSelectLogic.value = formula3.name;
        component.useSelectedFormula = false;
        component.onFormulaSelectEntered();
        expect(component.useSelectedFormula).toBe(true);
        expect(component.passTable.passes.last().formulaId).toBe(formula3.id);

        component.formulaSelectLogic.value = "not a name";
        component.onFormulaSelectEntered();
        expect(component.formulaSelectLogic.errorCode).toBe("noMatchesFound");
      })
  });;

      describe('updateFormulaSelect', () => {
  it('should updateFormulaSelect', () => {
        component.allFormulas = [formula1, formula2];
        
        component.updateFormulaSelect(formula3, undefined, false);
    
        expect(component.formulasForSelect.length).toBe(3);
        expect(component.formulasForSelect[0].id).toBe(formula3.id);

        component.allFormulas = [formula1];
        
        component.updateFormulaSelect(formula2, formula3, false);
    
        expect(component.formulasForSelect.length).toBe(2);
        expect(component.formulasForSelect[0].id).toBe(formula3.id);

      })
  });;
  });

  describe('onFocusVariable', () => {
    const tvArea2 = new TakeoffVariable(new Variable("idarea2", "Wall Area", "sqft"));

    beforeEach(() => {
      component.variablesList = [takeoffVariableTime, takeoffVariableArea, tvArea2, takeoffVariableLength];
      component.autoLinkEnabled = true;
    });

    it('should manage changes to variable state when onFocusVariable when autoLinkEnabled is true', () => {
      component.selectedAnnotationGroup = undefined;

      takeoffVariableArea.isCurrentAutoLink = true;
      component.onFocusVariable(tvArea2);
      expect(takeoffVariableArea.isCurrentAutoLink).toBeFalse();
      expect(tvArea2.isCurrentAutoLink).toBeTrue();

        takeoffVariableArea.isCurrentAutoLink = true;
        component.currentCanvasTool = { name: AnnotationGroupType.lengthTakeoff };
        component.onFocusVariable(takeoffVariableTime);
        expect(takeoffVariableTime.isCurrentAutoLink).toBeFalse();
        expect(takeoffVariableArea.isCurrentAutoLink).toBeFalse();
        expect(tvArea2.isCurrentAutoLink).toBeFalse();
    });

      it('should manage the case where the user switches variables in middle of creating an annotation', () => {
      const spySnack = spyOn(component, "showSnackBar");
        component.currentAnnotationGroupInProgress = { id: 'group-id-123' } as AnnotationGroup;
        takeoffVariableArea.isCurrentAutoLink = true;
        takeoffVariableArea.autoLinkInProgressAnnotationId = 'group-id-123';
        component.onFocusVariable(tvArea2);
        expect(takeoffVariableArea.isCurrentAutoLink).toBeFalse();
        expect(takeoffVariableArea.autoLinkInProgressAnnotationId).toBeFalsy(); 
        expect(tvArea2.isCurrentAutoLink).toBeTrue(); 
        expect(tvArea2.autoLinkInProgressAnnotationId).toBe('group-id-123'); 
    })
      expect(spySnack).toHaveBeenCalledWith('takeoffCalculator.autoLinkAnnotationInProgressSwitched', 'Area', SnackbarEntryMessageType.Warning);
    });

    it('should manage the case where the user switches variables to a different typed variable in middle of creating an annotation', () => {
      const spySnack = spyOn(component, "showSnackBar");
      component.currentAnnotationGroupInProgress = { id: 'group-id-123' } as AnnotationGroup;
      takeoffVariableArea.isCurrentAutoLink = true;
      takeoffVariableArea.autoLinkInProgressAnnotationId = 'group-id-123';
      component.onFocusVariable(takeoffVariableLength);
      expect(takeoffVariableArea.isCurrentAutoLink).toBeFalse();
      expect(takeoffVariableArea.autoLinkInProgressAnnotationId).toBeFalsy(); 
      expect(takeoffVariableLength.isCurrentAutoLink).toBeTrue(); 
      expect(takeoffVariableLength.autoLinkInProgressAnnotationId).toBeFalsy(); 
      expect(spySnack).toHaveBeenCalledWith('takeoffCalculator.autoLinkAnnotationInProgressCancelled', 'Area', SnackbarEntryMessageType.Warning);
    });

    it('should manage the case where the user sets focus to the same variable they are working on', () => {
      const spySnack = spyOn(component, "showSnackBar");

      component.currentAnnotationGroupInProgress = { id: 'group-id-123' } as AnnotationGroup;
      takeoffVariableArea.isCurrentAutoLink = true;
      takeoffVariableArea.autoLinkInProgressAnnotationId = 'group-id-123';
      takeoffVariableLength.isCurrentAutoLink = false;
      takeoffVariableLength.autoLinkInProgressAnnotationId = undefined;    
      component.onFocusVariable(takeoffVariableArea);
      expect(spySnack).toHaveBeenCalledTimes(0);
    });
  });;


    describe('onUnlinkButtonClick', () => {
  it('should proceess onUnlinkButtonClick when autoLinkEnabled is true', () => {
      component.autoLinkEnabled = true;
      component.canLinkVariables = true;
      takeoffVariableLength.isCurrentAutoLink = false;
      component.onUnlinkButtonClick(takeoffVariableLength);
      expect(takeoffVariableLength.isCurrentAutoLink).toBeTrue(); 

      takeoffVariableTime.isCurrentAutoLink = false;
      component.onUnlinkButtonClick(takeoffVariableTime);
      expect(takeoffVariableTime.isCurrentAutoLink).toBeFalse(); 
    })
  });;

    describe('initializeTakeoffVariables', () => {
  it('should clear autolink settings on variables stuff when initializeTakeoffVariables called when autoLinkEnabled is true', () => {
      takeoffVariableLength.autoLinkInProgressAnnotationId = "id";
      takeoffVariableLength.isCurrentAutoLink = true;
      
      component.variablesList = [takeoffVariableLength];
      component.initializeTakeoffVariables(component.variablesList);
      component.clearAutoLinkFromAllVariables();    

      expect(takeoffVariableLength.autoLinkInProgressAnnotationId).toBeUndefined(); 
      expect(takeoffVariableLength.isCurrentAutoLink).toBeFalse(); 
    })
  });;

    describe('ngOnChanges', () => {
  it('should process ngOnChanges for autoLinkEnabled', () => {
      component.autoLinkEnabled = false;
      component.ngOnChanges({ autoLinkEnabled: new SimpleChange(undefined, true, true) });
      expect(component.autoLinkEnabled).toEqual(true);
    })
  });;

    describe('ngOnChanges', () => {
  it('should process ngOnChanges for autoUpdateEnabled', () => {
      component.autoUpdateEnabled = false;
      component.ngOnChanges({ autoUpdateEnabled: new SimpleChange(undefined, true, true) });
      expect(component.autoUpdateEnabled).toEqual(true);
    })
  });;  

    describe('onEnteringVariableValue', () => {
  it('should manage changes to variable state when onEnteringVariableValue when autoLinkEnabled is true', () => {
      const variable = new Variable();
      const takeoffVariable = new TakeoffVariable(variable);
      const event = {} as KeyboardEvent;

      takeoffVariable.isCurrentAutoLink = true;
      takeoffVariable.autoLinkInProgressAnnotationId = "123";
      takeoffVariable.textInputLogic.isPendingNumber = true;
      component.autoLinkEnabled = false;
      component.onEnteringVariableValue(event, takeoffVariable);
      expect(takeoffVariable.isCurrentAutoLink).toBe(true);
      expect(takeoffVariable.autoLinkInProgressAnnotationId).toBe("123");
      expect(takeoffVariable.textInputLogic.isPendingNumber).toBe(true);

      component.autoLinkEnabled = true;
      component.onEnteringVariableValue(event, takeoffVariable);
      expect(takeoffVariable.isCurrentAutoLink).toBe(false);
      expect(takeoffVariable.autoLinkInProgressAnnotationId).toBeFalsy();
      expect(takeoffVariable.textInputLogic.isPendingNumber).toBe(false);
    })
  });;


    describe('getVariableAutoLinkIcon', () => {
  it('should getVariableAutoLinkIcon when autoLinkEnabled is true', () => {
      const takeoffVariable = new TakeoffVariable(new Variable("idlength", "Length of Slab", "ft"));
      takeoffVariable.annotationId = "123";
      takeoffVariable.isCurrentAutoLink = true;

      expect(component.getVariableAutoLinkIcon(takeoffVariable)).toBe(takeoffVariable.linkedIcon);
      
      takeoffVariable.annotationId = undefined; // not linked
      expect(component.getVariableAutoLinkIcon(takeoffVariable)).toBe('');

      component.selectedAnnotationGroup = undefined;
      component.currentCanvasTool = undefined;
      expect(component.getVariableAutoLinkIcon(takeoffVariable)).toBe('');

      component.selectedAnnotationGroup = undefined;
      component.currentCanvasTool = { name: AnnotationGroupType.manualCountTakeoff};
      expect(component.getVariableAutoLinkIcon(takeoffVariable)).toBe(TakeoffVariable.autoLinkIcon);

      component.selectedAnnotationGroup = undefined;
      component.currentCanvasTool = { name: AnnotationGroupType.manualCountTakeoff};

      takeoffVariable.autoLinkCanvasToolMismatch = true;
      expect(component.getVariableAutoLinkIcon(takeoffVariable)).toBe(TakeoffVariable.linkBrokenIcon);
    })
  });;

    describe('canVariableUseCanvasTool', () => {
  it('should check different variables against canVariableUseCanvasTool', () => {
      let canvasTool = { name: AnnotationGroupType.polygonWorkspace } as CanvasTool;
      expect(component.canVariableUseCanvasTool(takeoffVariableArea, canvasTool)).toBe(false);

      canvasTool.name = AnnotationGroupType.lengthTakeoff;
      expect(component.canVariableUseCanvasTool(takeoffVariableArea, canvasTool)).toBe(false);

      canvasTool.name = AnnotationGroupType.manualCountTakeoff;
      expect(component.canVariableUseCanvasTool(takeoffVariableArea, canvasTool)).toBe(false);

      canvasTool.name = AnnotationGroupType.autoCountTakeoff;
      expect(component.canVariableUseCanvasTool(takeoffVariableArea, canvasTool)).toBe(false);

      canvasTool.name = AnnotationGroupType.areaTakeoff;
      expect(component.canVariableUseCanvasTool(takeoffVariableArea, canvasTool)).toBe(true);

      expect(component.canVariableUseCanvasTool(takeoffVariableTime, canvasTool)).toBe(false);
    })
  });;

    describe('takeoffVariableIsAutoLinkable', () => {
  it('should should check different variables against takeoffVariableIsAutoLinkable', () => {
      const tvNotRealUnit = new TakeoffVariable(new Variable("4", "4", "not a real unit"));

      expect(component.takeoffVariableIsAutoLinkable(takeoffVariableLength)).toBe(true);
      expect(component.takeoffVariableIsAutoLinkable(takeoffVariableTime)).toBe(false);
      expect(component.takeoffVariableIsAutoLinkable(takeoffVariableVolume)).toBe(false);
      expect(component.takeoffVariableIsAutoLinkable(tvNotRealUnit)).toBe(false);
      expect(component.takeoffVariableIsAutoLinkable(takeoffVariableArea)).toBe(true);

      takeoffVariableArea.annotationId ="123";
      expect(component.takeoffVariableIsAutoLinkable(takeoffVariableArea)).toBe(false);
    })
  });;

    describe('annotationWasCommitted', () => {
  it('should update current variable when annotationWasCommitted or annotationWasUpdated', () => {
      const annotationValue = { value: 1, unit: "ft", annotationUnitTypeName: UnitTypeTypeName.Length  };
      spyOn(component, "getAnnotationValueByUnit").and.returnValue(annotationValue);

      component.variablesList = [takeoffVariableLength];
      component.initializeTakeoffVariables(component.variablesList);

      let annotationGroup = { id: 'group-id-123' } as AnnotationGroup;

      component.canLinkVariables  = true;
      component.autoLinkEnabled = true;
      takeoffVariableLength.isCurrentAutoLink = true;

      component.annotationWasCommitted(annotationGroup);
      expect(takeoffVariableLength.annotationId).toBe('group-id-123');

      annotationValue.value = 2;
      component.annotationWasUpdated(annotationGroup);
      let variableValue = component.takeoffCalculatorValues.find((v) => v.name == takeoffVariableLength.variable.name);
      expect(variableValue.value).toBe(2);
    })
  });;

    describe('autoLinkPlaceholderKey', () => {
  it('should generate autoLinkPlaceholderKey from canvasTool', () => {
      let canvasTool = { name: AnnotationGroupType.polygonWorkspace } as CanvasTool;
      expect(component.autoLinkPlaceholderKey(canvasTool)).toBe("");

      canvasTool.name = AnnotationGroupType.areaTakeoff;
      expect(component.autoLinkPlaceholderKey(canvasTool)).toContain("autoLinkAreaVariablePlaceholder");

      canvasTool.name = AnnotationGroupType.lengthTakeoff;
      expect(component.autoLinkPlaceholderKey(canvasTool)).toContain("autoLinkLengthVariablePlaceholder");

      canvasTool.name = AnnotationGroupType.manualCountTakeoff;
      expect(component.autoLinkPlaceholderKey(canvasTool)).toContain("autoLinkCountVariablePlaceholder");

      canvasTool.name = AnnotationGroupType.autoCountTakeoff;
      expect(component.autoLinkPlaceholderKey(canvasTool)).toContain("autoLinkCountVariablePlaceholder");
    })
  });;

    describe('currentAnnotationGroupChanging', () => {
  it('should setup the current correct variable state currentAnnotationChanging when autoLinkEnabled is true', () => {
      component.variablesList = [takeoffVariableLength, takeoffVariableArea, takeoffVariableTime];

      const result: { value: number, unit: string, annotationUnitTypeName: string } = { value: 1, unit: "ft", annotationUnitTypeName: UnitTypeTypeName.Length  };
      const currentAnnotation = { id: 'group-id-123' } as AnnotationGroup;
      let spy = spyOn(component, "getAnnotationValueByUnit").and.returnValue(result);

      // no autolink variables
      component.currentAnnotationGroupChanging(currentAnnotation);
      expect(spy).toHaveBeenCalledTimes(0);

      setCurrentAutoLinkVariable(takeoffVariableLength);

      component.currentAnnotationGroupChanging(currentAnnotation);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(takeoffVariableLength.autoLinkInProgressAnnotationId).toBe(currentAnnotation.id);
      expect(takeoffVariableLength.textInputLogic.isPendingNumber).toBeFalsy();

      setCurrentAutoLinkVariable(takeoffVariableArea);

      result.value = undefined;
      result.unit = "sqft";
      result.annotationUnitTypeName = UnitTypeTypeName.Area;
      component.currentCanvasTool = { name: AnnotationGroupType.areaTakeoff };
      component.currentAnnotationGroupChanging(currentAnnotation);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(takeoffVariableArea.textInputLogic.isPendingNumber).toBe(true);
      expect(takeoffVariableArea.autoLinkInProgressAnnotationId).toBe(currentAnnotation.id);

      setCurrentAutoLinkVariable(takeoffVariableTime);

      result.value = undefined;
      result.unit = "day";
      result.annotationUnitTypeName = UnitTypeTypeName.Time;
      component.currentAnnotationGroupChanging(currentAnnotation);
      expect(spy).toHaveBeenCalledTimes(3);
      expect(takeoffVariableTime.textInputLogic.isPendingNumber).toBeFalsy();
      expect(takeoffVariableTime.autoLinkInProgressAnnotationId).toBeFalsy();
    })
  });;


    describe('canvasToolChanged', () => {
  it('should setup the state of the current variable when canvasToolChanged', () => {
      component.variablesList = [takeoffVariableLength, takeoffVariableArea, takeoffVariableTime];

      let canvasTool = { name: AnnotationGroupType.areaTakeoff } as CanvasTool;

      setCurrentAutoLinkVariable(takeoffVariableLength);

      component.canvasToolChanged(undefined);
      expect(takeoffVariableLength.autoLinkPlaceholderKey).toContain("autoLinkVariableNoToolPlaceholder");

      component.canvasToolChanged(canvasTool);
      expect(takeoffVariableLength.autoLinkPlaceholderKey).toContain("autoLinkAreaVariablePlaceholder");
      expect(takeoffVariableLength.autoLinkCanvasToolMismatch).toBeFalsy();    

      setCurrentAutoLinkVariable(takeoffVariableArea);

      canvasTool.name = AnnotationGroupType.lengthTakeoff;
      component.canvasToolChanged(canvasTool);
      expect(takeoffVariableArea.autoLinkCanvasToolMismatch).toBeTruthy();        
    })
  });;

    describe('annotationRunWasCancelled', () => {
  it('should restore takeoffVariable state when annotationRunWasCancelled', () => {
      component.variablesList = [takeoffVariableLength];

      let cancelRunData = { groupId: "123456" } as CancelRunData;
      
      takeoffVariableLength.isCurrentAutoLink = true;
      takeoffVariableLength.autoLinkInProgressAnnotationId = "123456";
      component.annotationRunWasCancelled(cancelRunData);
      expect(takeoffVariableLength.autoLinkInProgressAnnotationId).toBeFalsy();
    })
  });;

    describe('onAutoUpdateClicked', () => {
  it('should set boolean and emit when onAutoUpdateClicked', () => {
      const spy = spyOn(component.autoUpdateEnabledChanged, "emit");

      component.autoUpdateEnabled = false;
      component.onAutoUpdateClicked();
      expect(component.autoUpdateEnabled).toBeTrue();
      expect(spy).toHaveBeenCalled();
    })
  });;
  
    describe('onAutoLinkClicked', () => {
  it('should make the first autolinkable variable the current one when onAutoLinkClicked to turn on autolink', () => {
      const spy = spyOn(component.autoLinkEnabledChanged, "emit");

      component.variablesList = [takeoffVariableTime, takeoffVariableLength];

      component.autoLinkEnabled = false;
      component.onAutoLinkClicked();
      expect(takeoffVariableTime.isCurrentAutoLink).toBeFalse();
      expect(takeoffVariableLength.isCurrentAutoLink).toBeTrue();
      expect(component.autoLinkEnabled).toBeTrue();
      expect(spy).toHaveBeenCalled();
    })
  });;

    describe('onAutoLinkClicked', () => {
  it('should make the current autolink variable not current when onAutoLinkClicked to turn off autolink', () => {
      const spy = spyOn(component.autoLinkEnabledChanged, "emit");

      component.variablesList = [takeoffVariableTime, takeoffVariableLength];
      component.autoLinkEnabled = true;
      takeoffVariableLength.isCurrentAutoLink = true;

      component.onAutoLinkClicked();
      expect(takeoffVariableLength.isCurrentAutoLink).toBeFalse();
      expect(component.autoLinkEnabled).toBeFalse();
      expect(spy).toHaveBeenCalled();
    })
  });;

    describe('getVariableIsReadonly', () => {
  it('should return true from getVariableIsReadonly when the autolink variable is in progress ', () => {
      takeoffVariableLength.isCurrentAutoLink = true;
      takeoffVariableLength.autoLinkInProgressAnnotationId = "abc";
      expect(component.getVariableIsReadonly(takeoffVariableLength)).toBeTrue();
      takeoffVariableLength.autoLinkInProgressAnnotationId = "";
      expect(component.getVariableIsReadonly(takeoffVariableLength)).toBeFalse();
    })
  });;

    describe('getVariablePlaceholder', () => {
  it('should return blank or a placeholder from getVariablePlaceholder depending on if the variable is the current autolink variable or not', () => {
      takeoffVariableLength.isCurrentAutoLink = false;
      expect(component.getVariablePlaceholder(takeoffVariableLength)).toBe('');
      takeoffVariableLength.isCurrentAutoLink = true;
      expect(component.getVariablePlaceholder(takeoffVariableLength)).toBe(takeoffVariableLength.autoLinkPlaceholderKey);
    })
  });;

    describe('showVariableLinkButton', () => {
  it('should showVariableLinkButton depending on if the variable is the current autolink variable or not', () => {
      takeoffVariableLength.isLinkable = false;
      component.showLinkButtons = false;
      expect(component.showVariableLinkButton(takeoffVariableLength)).toBe(false);

      takeoffVariableLength.isLinkable = false;
      component.showLinkButtons = true;
      expect(component.showVariableLinkButton(takeoffVariableLength)).toBe(false);

      takeoffVariableLength.isLinkable = true;
      component.showLinkButtons = true;
      takeoffVariableLength.annotationId = "abc";
      expect(component.showVariableLinkButton(takeoffVariableLength)).toBe(true);

      takeoffVariableLength.annotationId = "";
      expect(component.showVariableLinkButton(takeoffVariableLength)).toBe(!component.autoLinkEnabled);
    })
  });;

  describe('changedCurrentPass', () => {
    it('should recalculate takeoff quantity from the current passes when 2D takeoff is disabled', () => {
      const pass = new Pass(PassType.Add, 1);
      pass.result = new PassValue('', 'sqft', 4);
      component.passTable = new PassTable();
      component.passTable.passes = [pass];
      component.passTable.currentPassIndex = 0;
      component.takeoffCalculatorEstimateItem = new EstimateItem('estimate-id', '1');
      component.takeoffCalculatorEstimateItem.takeoffUnit = 'sqft';
      component.enableTakeoff2D = false;

      component.changedCurrentPass();

      expect(component.takeoffQuantityLogic.value).toBe('4');
    });

    it('should not recalculate takeoff quantity when 2D takeoff is enabled', () => {
      const pass = new Pass(PassType.Add, 1);
      pass.result = new PassValue('', 'sqft', 4);
      component.passTable = new PassTable();
      component.passTable.passes = [pass];
      component.passTable.currentPassIndex = 0;
      component.takeoffCalculatorEstimateItem = new EstimateItem('estimate-id', '1');
      component.takeoffCalculatorEstimateItem.takeoffUnit = 'sqft';
      component.enableTakeoff2D = true;
      component.takeoffQuantityLogic.setValueDirect(7);

      component.changedCurrentPass();

      expect(component.takeoffQuantityLogic.value).toBe('7');
    });
  });

    describe('general', () => {
  it('should coverage', () => { // COVERAGE_ONLY
      //component.applyVariableValueChanges([ pv1 ]);

      expect(component.numberOfPassesTitle).toBeTruthy();
      expect(component.numberOfOutOfSyncPassesTitle).toBeTruthy();
      expect(component.currentPassTitle).toBeTruthy();

      component.passPanelExpancCollapeClicked();
      expect(component.passPanelIsExpanded).toBeTruthy();

      const res = new TakeoffCalculatorResult();
      expect(res).toBeTruthy();

      const pc = new PassesChange('1', {});

      expect(pc.estimateItemId).toBe('1');

      const ac = new AnnotationsChange('1', [], []);
      expect(ac.takeoffId).toBe('1');

      expect(component.stateService.getDrawingAreaUnit()).toBe("sqft");
      expect(component.stateService.getDrawingLengthUnit()).toBe("ft");
      expect(component.stateService.getDrawingCountUnit()).toBe("each");
      expect(component.trimAnnotationValue(1.12345)).toBe(1.123);

      component.getAnnotationValueByUnit(undefined, 'ft');
      component.getAnnotationValueByUnitTypeName(undefined, 'ft', 'Length');

      component.onChangeRemark();
      component.passRemarkLogic.errorCode = 'error';

      expect(component.isNearlyEqual(1, 1.000001)).toBe(true);
      expect(component.isNearlyEqual(1, 1.02)).toBe(false);
    })
  });;

  describe('focusFirstVariableFieldIfNeeded', () => {
    beforeEach(() => {
      //Setup variables list with one variable
      const variable = new Variable('1', 'Test Var', 'ft');
      const takeoffVariable = new TakeoffVariable(variable);
      component.variablesList = [takeoffVariable];
      component.canLinkVariables = false;
      component.hideVariables = false;
      component['focusFirstVariable'] = true;
    }); 

      describe('ngAfterViewChecked', () => {
  it('should call requestFocusOnElement and set focusFirstVariable to false when conditions are met', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;

        const mockInputElement = {
          nativeElement: {}
        };
        
        const mockFirstInputComponent = {
          input: mockInputElement
        };
        
        component.variableInputs = {
          length: 1,
          first: mockFirstInputComponent,
          toArray: () => [mockFirstInputComponent]
        } as QueryList<TextInputComponent>;
        
        // Even though focusHelper is private, we can access it using reflection and spy on its methods
        const focusHelper = (component as any).focusHelper;
        spyOn(focusHelper, 'requestFocusOnElement');
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(focusHelper.requestFocusOnElement).toHaveBeenCalledWith(mockInputElement.nativeElement);
        expect(component['focusFirstVariable']).toBe(false); // Should be set to false after focus is requested
      })
  });;

      describe('ngAfterViewChecked', () => {
  it('should not call requestFocusOnElement when component is still loading', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
        
        const mockInputElement = {
          nativeElement: {}
        };
        
        const mockFirstInputComponent = {
          input: mockInputElement
        };
        
        component.variableInputs = {
          length: 1,
          first: mockFirstInputComponent,
          toArray: () => [mockFirstInputComponent]
        } as QueryList<TextInputComponent>;
        
        // Access the focusHelper via reflection and spy on it
        const focusHelper = (component as any).focusHelper;
        spyOn(focusHelper, 'requestFocusOnElement');
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(focusHelper.requestFocusOnElement).not.toHaveBeenCalled();
        expect(component['focusFirstVariable']).toBe(true); // Should remain true since focus was skipped
      })
  });;

      describe('ngAfterViewChecked', () => {
  it('should not call requestFocusOnElement when noCalculatorFormulaLoaded is true', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        Object.defineProperty(component, 'noCalculatorFormulaLoaded', { get: () => true });
        
        const mockInputElement = {
          nativeElement: {}
        };
        
        const mockFirstInputComponent = {
          input: mockInputElement
        };
        
        component.variableInputs = {
          length: 1,
          first: mockFirstInputComponent,
          toArray: () => [mockFirstInputComponent]
        } as QueryList<TextInputComponent>;
        
        // Access the focusHelper via reflection and spy on it
        const focusHelper = (component as any).focusHelper;
        spyOn(focusHelper, 'requestFocusOnElement');
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(focusHelper.requestFocusOnElement).not.toHaveBeenCalled();
        expect(component['focusFirstVariable']).toBe(true);
      })
  });;

      describe('ngAfterViewChecked', () => {
  it('should not set focusFirstVariable to false when hideVariables is true', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        component.hideVariables = true;
        
        const mockInputElement = {
          nativeElement: {}
        };
        
        const mockFirstInputComponent = {
          input: mockInputElement
        };
        
        component.variableInputs = {
          length: 1,
          first: mockFirstInputComponent,
          toArray: () => [mockFirstInputComponent]
        } as QueryList<TextInputComponent>;
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(component['focusFirstVariable']).toBe(true);
      })
  });;

      describe('ngAfterViewChecked', () => {
  it('should not set focusFirstVariable to false when canLinkVariables is true', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        component.canLinkVariables = true;
        
        const mockInputElement = {
          nativeElement: {}
        };
        
        const mockFirstInputComponent = {
          input: mockInputElement
        };
        
        component.variableInputs = {
          length: 1,
          first: mockFirstInputComponent,
          toArray: () => [mockFirstInputComponent]
        } as QueryList<TextInputComponent>;
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(component['focusFirstVariable']).toBe(true);
      })
  });;

      describe('ngAfterViewChecked', () => {
  it('should not attempt to focus if variableInputs is undefined', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        component.variableInputs = undefined;
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(component['focusFirstVariable']).toBe(true); // Should remain true as no focus was attempted
      })
  });;
    
      describe('ngAfterViewChecked', () => {
  it('should not attempt to focus if variableInputs.first is null', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        
        // Create a QueryList with a null first element but with length > 0
        component.variableInputs = {
          length: 1,
          first: null,
          toArray: () => []
        } as QueryList<TextInputComponent>;
        
        const focusHelper = (component as any).focusHelper;
        spyOn(focusHelper, 'requestFocusOnElement');
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(focusHelper.requestFocusOnElement).not.toHaveBeenCalled();
        expect(component['focusFirstVariable']).toBe(true); // Should remain true as no focus was attempted
      })
  });;
    
      describe('ngAfterViewChecked', () => {
  it('should not attempt to focus when there are no variables (empty QueryList) and reset focusFirstVariable flag', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        component.variablesList = []; // No variables in the list
        
        // Create an empty QueryList with length property = 0
        component.variableInputs = {
          length: 0,
          first: undefined,
          toArray: () => []
        } as QueryList<TextInputComponent>;
        
        const focusHelper = (component as any).focusHelper;
        spyOn(focusHelper, 'requestFocusOnElement');
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(focusHelper.requestFocusOnElement).not.toHaveBeenCalled();
        expect(component['focusFirstVariable']).toBe(false); // Should be reset to false even though no focus was attempted
      })
  });;

      describe('ngAfterViewChecked', () => {
  it('should not attempt to focus if focusFirstVariable is false', () => {
        // Arrange
        component.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        component['focusFirstVariable'] = false;
        
        const mockInputElement = {
          nativeElement: {}
        };
        
        const mockFirstInputComponent = {
          input: mockInputElement
        };
        
        component.variableInputs = {
          length: 1,
          first: mockFirstInputComponent,
          toArray: () => [mockFirstInputComponent]
        } as QueryList<TextInputComponent>;
        
        // Create a spy to verify the method was called but no focus was requested
        const focusFirstVariableFieldIfNeededSpy = spyOn<any>(component, 'focusFirstVariableFieldIfNeeded').and.callThrough();
        
        // Act
        component.ngAfterViewChecked();
        
        // Assert
        expect(focusFirstVariableFieldIfNeededSpy).toHaveBeenCalled();
        expect(component['focusFirstVariable']).toBe(false); // Should remain false
      })
  });;
  });

  describe('setupTakeoffCalculatorOnEstimateItem', () => {
    let estimateItem: EstimateItem;

    beforeEach(() => {
      estimateItem = new EstimateItem('12', '1');
      estimateItem.takeoffUnit = 'ft';
      
      component.passTable = new PassTable();
      const pass = new Pass(PassType.New, 1);
      pass.result = new PassValue('', 'ft', 0);
      component.passTable.passes.push(pass);
      component.passTable.currentPassIndex = 0;
    });

    it('catch error from getAssemblyFormulaById', () => {
      const estItem = new EstimateItem('1', '0');
      estItem.formulaId = '1';
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined) as any);
      spyOn(component, 'createAutoFormulaFromEstItem').and.throwError('error');
      component.setupTakeoffCalculatorOnEstimateItem(estItem);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    });

    it('should set empty formulaId for assembly header in last pass', () => {
      // Arrange
      estimateItem.isAssemblyHeader = true;
      estimateItem.assemblyHeaderId = 'header123';
      
      const mockFormula = new Formula();
      mockFormula.id = 'headerFormulaId';
      mockFormula.name = 'Header Formula';
      mockFormula.unit = 'ft';
      mockFormula.variables = [];
      
      spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyFormulaById').and.returnValue(of(mockFormula));
      
      // Act
      component.setupTakeoffCalculatorOnEstimateItem(estimateItem);
      
      // Assert
      const lastPass = component.passTable.passes.last();
      expect(lastPass.formulaId).toBe(''); // Should be empty for assembly header
    });

    it('should set empty formulaId for assembly member in last pass', () => {
      // Arrange
      estimateItem.isAssemblyMember = true;
      estimateItem.assemblyHeaderId = 'header123';
      estimateItem.assemblyMemberId = 'member456';
      
      const mockFormula = new Formula();
      mockFormula.id = 'memberFormulaId';
      mockFormula.name = 'Member Formula';
      mockFormula.unit = 'ft';
      mockFormula.variables = [];
      
      spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyMemberFormulaById').and.returnValue(of(mockFormula));
      
      // Act
      component.setupTakeoffCalculatorOnEstimateItem(estimateItem);
      
      // Assert
      const lastPass = component.passTable.passes.last();
      expect(lastPass.formulaId).toBe(''); // Should be empty for assembly member
    });

    it('should set formulaId for regular item in last pass', () => {
      // Arrange
      estimateItem.isAssemblyHeader = false;
      estimateItem.isAssemblyMember = false;
      estimateItem.formulaId = 'regularFormulaId';
      
      const mockFormula = new Formula();
      mockFormula.id = 'regularFormulaId';
      mockFormula.name = 'Regular Formula';
      mockFormula.unit = 'ft';
      mockFormula.variables = [];
      
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(mockFormula));
      
      // Act
      component.setupTakeoffCalculatorOnEstimateItem(estimateItem);
      
      // Assert
      const lastPass = component.passTable.passes.last();
      expect(lastPass.formulaId).toBe('regularFormulaId'); // Should be set for regular items
    });

    it('should set auto formulaId for regular item without formulaId in last pass', () => {
      // Arrange
      estimateItem.isAssemblyHeader = false;
      estimateItem.isAssemblyMember = false;
      estimateItem.formulaId = '';
      
      const autoFormulaId = Formula.composeAutoFormulaId('ft');
      const mockFormula = new Formula();
      mockFormula.id = autoFormulaId;
      mockFormula.name = 'ft';
      mockFormula.unit = 'ft';
      mockFormula.variables = [];
      
      spyOn<any>(component, 'createAutoFormulaFromEstItem').and.returnValue(mockFormula);
      
      // Act
      component.setupTakeoffCalculatorOnEstimateItem(estimateItem);
      
      // Assert
      const lastPass = component.passTable.passes.last();
      expect(lastPass.formulaId).toBe(autoFormulaId); // Should be set for regular items with auto formula
    });
  });
});