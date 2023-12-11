import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_TRANSPILER } from '@ngneat/transloco';
import { EditAssemblyMemberComponent } from './edit-member.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UnitOfMeasureAndMetadata, UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { of } from 'rxjs';
import { WbsHierarchy, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AssemblyMemberItem, LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import { AutoCompleteComponent, EditFormulaDefinitionComponent, FormulaDefinitionChanges, InputLabelComponent, TabComponent, TabsComponent, TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common';
import { UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { AssemblyMember, Item } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { MockComponent } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/estimates/feature';
import { CompiledFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';

describe('EditAssemblyMemberComponent', () => {
  let component: EditAssemblyMemberComponent;
  let fixture: ComponentFixture<EditAssemblyMemberComponent>;
  const units = new UnitOfMeasureAndMetadata();
  let unit = new UnitDto();
  unit.code = 'sqft';
  units.uom = new Array<UnitDto>();
  units.uom.push(unit);
  unit = new UnitDto();
  unit.code = 'meter';
  units.uom.push(unit);
  const unitsFromUnitRepository = units.uom.map(dto => new UnitWithCode(dto.code, undefined));
//   const unitsFacadeStub = <any>{
//     get allUnitOfMeasureAndMetadata$() {
//       return of(units);
//     },
//     loadAllUnitOfMeasureAndMetadata() {}
//   };

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(unitsFromUnitRepository);
    }
  };

  const formulaEngineManagerStub = <any>{
    validateFormula(formula: any) {
      return of([new CompiledFormulaResult()]);
    },
    assemblyFormulaRepository: <any>{
      deleteAssembly(assembly: any) {
        return;
      },
      deleteAssemblyMemberById(id: any){
        return;
      }
    },
    deleteAssemblyMemberById: <any>{
      deleteAssembly(assembly: any) {
        return;
      }
    }
  };


  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        EditAssemblyMemberComponent, 
        BsComponentModalComponent, 
        TabsComponent, 
        TextInputComponent, 
        TabComponent, 
        MockComponent(EditFormulaDefinitionComponent), 
        InputLabelComponent,
        AutoCompleteComponent,
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, FormsModule 
      ],
      providers: [
        //{ provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditAssemblyMemberComponent);
    component = fixture.componentInstance;
    component.assemblyMember = new AssemblyMember();
    component.autoSelectGeneralTab = false;
    fixture.detectChanges();
  });


  it('should create', () => {
    const assemblyMember = new AssemblyMember();
    assemblyMember.code = '01';
    assemblyMember.description = 'item1';
    assemblyMember.unit = 'unit';
    assemblyMember.formulaDefinition = 'formula';
    component.assemblyMember = assemblyMember;
    component.setAssemblyMember = assemblyMember;
    component.autoSelectGeneralTab = true;
    component.set_variables = [];
    component.initializeFromAssemblyMember(assemblyMember);
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.itemDescriptionLogic.value).toBe('item1');

    assemblyMember.code = undefined;
    component.initializeFromAssemblyMember(assemblyMember);
    expect(component.itemDescriptionLogic.value).toBe('item1');
  });

  it('On variable name and note change', () => {
    component.itemDescriptionLogic = new TextInputLogic();
    component.itemDescriptionLogic.value = 'name';
    const spy = spyOn(component.fieldChanged, 'emit');

    //component.onChange('name');

    component.onDescriptionChange();
    expect(spy).toHaveBeenCalled();

    // component.formulaDefinitionLogic.value = 'formula';
    // component.onFormulaDefinitionChange();
    // expect(spy).toHaveBeenCalled();

    component.itemLogic.value = 'fromula';
    expect(component.isDisabled).toBe(undefined)

    component.itemLogic.value = undefined;
    component.itemDescriptionLogic.value = undefined;
    expect(component.isDisabled).toBe(true);
  });

  //   it('should update the formula field', () => {
  //   let definition = 'l * b';
  //   //component.formula = 'l * b';
  //   component.formulaDefinitionLogic.value = definition;
  //   component.onFormulaDefinitionChange();
  //   expect(component.formulaToValidate.formulaDefinition).toBe(definition);

  //   let result = new CompiledFormulaResult();

  //   component.processValidateResult(result);
  //   expect(component.assemblyMember.formulaDefinition).toBe(definition);
  // });

  // it('onUnitSelected', () => {
  //   let u1 = new UnitDto();
  //   u1.name = 'sqft';
  //   u1.unit = 'sqft';
  //   let u2 = new UnitDto();
  //   u1.name = 'm2';
  //   u2.unit = 'm2';

  //   let selection = new SuggestionSelection();
  //   const v = new UnitDto();
  //   v.name = 'sqft';
  //   v.unit = 'sqft';
  //   selection.suggestion = new UnitSearchType(v, v.code);
  //   component.unitSearchProvider.setItems([u1, u2]);

  //   component.onUnitSelected(selection);
  //   expect(component.unitLogic.hasError).toBeFalsy();
  // });

  // it('onUnitEntered', () => {
  //   let u1 = new UnitDto();
  //   u1.unit = 'sqft';
  //   let u2 = new UnitDto();
  //   u2.unit = 'm2';
  //   component.unitSearchProvider.setItems([u1, u2]);
  //   component.onUnitEntered();

  //   component.unitLogic.value = 'sqft';
  //   component.onUnitEntered();
  //   expect(component.unitLogic.hasError).toBeFalsy();

  //   component.unitLogic.value = 'aaa';
  //   component.onUnitEntered();
  //   expect(component.unitLogic.hasError).toBeTruthy();
  // });

  it('onFormulaDefinitionChanged definition', () => {
    const changes =  new FormulaDefinitionChanges('2');

    component.assemblyMember.id = '100';
    component.assemblyMember.unit = 'acre'
    component.assemblyMember.formulaDefinition = "10 * 2";
    component.assemblyMember.items = [];
    const assemblyMemberItem = new AssemblyMemberItem();
    assemblyMemberItem.itemId = "1";
    component.assemblyMember.items.push(assemblyMemberItem);

    component.library = new LibraryData();
    component.library.items = [];

    const item = new Item();
    item.id = "1";
    item.takeoffUnit = "ft";
    component.library.items.push(item);

    // diff id
    changes.id = "100";
    changes.formulaDefinition = "5 * 5";
    component.onFormulaDefinitionChanged(changes, undefined);

    changes.unit = "cuyd";
    const spy = spyOn(component.fieldChanged,'emit');
    component.onFormulaDefinitionChanged(changes, undefined);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(component.warningMessage).toBe("en.costLibrary.createAssembly.unitTypeMisMatchErrorMessage");

    changes.id = "2";
    component.onFormulaDefinitionChanged(changes, "1");
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('onFormulaDefinitionChanged unit', () => {
    const changes =  new FormulaDefinitionChanges('2');

    component.assemblyMember.id = '2';
    component.assemblyMember.unit = 'acre'
    component.assemblyMember.formulaDefinition = "10 * 2";

    changes.unit = "test";
    const spy = spyOn(component.fieldChanged,'emit');
    component.onFormulaDefinitionChanged(changes, undefined);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('should show Add assembly item popup and hide', () => {
    component.estimateAddItemPopup = undefined;

    component.showAddItemPopup();
    component.hideAddItemPopup([[], []], 'cancel');
    expect(component.itemLogic.focused).toBeFalsy();
    expect(component.addItemFromDialog).toBeFalsy();

    component.estimateAddItemPopup = new BsComponentModalComponent();
    component.library = new LibraryData();
    component.showAddItemPopup();

    component.library.wbsHierarchies = [];
    component.library.wbsTypes = [new WbsType('1','001','new')];
    let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);

    component.library.wbsHierarchies.push(wbsHierarchy);
    const spy1 = spyOn(component.estimateAddItemPopup, 'show');
    component.showAddItemPopup();
    expect(spy1).toHaveBeenCalled();

    // Requires ids
    const item1 = new AddEstimateTakeoffItem();
    item1.id = 'ei1';
    item1.code = '10:0001';
    // Hide it
    const spy2 = spyOn(component.estimateAddItemPopup, 'hide');

    component.hideAddItemPopup([[item1], []], 'ok');
    expect(spy2).toHaveBeenCalled();
    expect(component.itemLogic.focused).toBeFalsy();
    //expect(component.addItemFromDialog).toBeFalsy();
  });

  it('else part with ngOnInit', () => {
    //const spy = spyOnProperty(unitsFacadeStub, 'allUnitOfMeasureAndMetadata$').and.returnValue(of(undefined));
    //const spy = spyOnProperty(unitRepositoryStub, 'getUnits').and.returnValue(of(undefined));
    //component.ngOnInit()
    //expect(spy).toHaveBeenCalled();
  });

  // it('get tooltip',()=>{
  //   component.itemDescriptionLogic.value = 'desc';
  //   component.itemLogic.value = 'item';
  //   component.unitLogic.value = 'unit';
  //   //component.formulaDefinitionLogic.value = 'formula';
  //
  //   //expect(component.toolTipFormula).toEqual('formula');
  //   expect(component.toolTipItem).toEqual('item');
  //   expect(component.toolTipItemDescription).toEqual('desc');
  //   expect(component.toolTipUnitLogic).toEqual('unit');
  // });

  it('validate item description on blur', () => {
    component.itemDescriptionLogic.value = '';
    component.validateItemDescriptionBlur();
    component.itemDescriptionLogic.validatorBlur();
    expect(component.itemDescriptionLogic.errorCode).toBe('');

    component.itemDescriptionLogic.value = 'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
    component.validateItemDescriptionBlur();
    expect(component.itemDescriptionLogic.errorCode).toBe('fieldMustBeFewerChars');
    expect(component.itemDescriptionLogic.validateBlur()).toBeFalsy();

    component.itemDescriptionLogic.value = 'abc';
    component.validateItemDescriptionBlur();
    expect(component.itemDescriptionLogic.errorCode).toBe('');
  });

  it('validate item description on key', () => {
    component.itemDescriptionLogic.value = '';
    component.validateItemDescriptionKey();
    expect(component.itemDescriptionLogic.errorCode).toBe('');

    component.itemDescriptionLogic.value = 'description';
    component.validateItemDescriptionKey();
    expect(component.itemDescriptionLogic.errorCode).toBe('');

    component.itemDescriptionLogic.value = 'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
    component.validateItemDescriptionKey();
    component.ngOnDestroy();
    expect(component.itemDescriptionLogic.errorCode).toBe('fieldMustBeFewerChars');
    expect(component.itemDescriptionLogic.validateKey()).toBeFalsy();
  });
});
