import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AssemblyMember, AssemblyMemberItem, BrowserListItem, Item, LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { CompiledFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { UnitDto, UnitOfMeasureAndMetadata, UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { WbsHierarchy, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AutoCompleteComponent, BsComponentModalComponent, TabComponent, TabsComponent, TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { EditFormulaDefinitionComponent } from '../edit-formula-definition/edit-formula-definition.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { EditAssemblyMemberComponent } from './edit-member.component';
import { FormulaDefinitionChanges } from '@hcworkspace/ecui/shared/formulas/model';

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
      deleteAssemblyMemberById(id: any) {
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
        MockComponent(EditFormulaDefinitionComponent),
      ],
      imports: [
        AutoCompleteComponent,
        TabComponent,
        TabsComponent,
        BsComponentModalComponent,
        TextInputComponent,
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
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditAssemblyMemberComponent);
    component = fixture.componentInstance;
    component.assemblyMember = new AssemblyMember();
    component.autoSelectGeneralTab = false;
    fixture.detectChanges();
  });

  describe('initializeFromAssemblyMember', () => {
    it('should initialize description logic and clear errors when assembly member is set', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.code = '01';
      assemblyMember.description = 'item1';
      assemblyMember.unit = 'unit';
      assemblyMember.formulaDefinition = 'formula';
      component.setAssemblyMember = assemblyMember;
      component.autoSelectGeneralTab = true;
      component.set_variables = [];
      component.initializeFromAssemblyMember(assemblyMember);
      fixture.detectChanges();

      expect(component.itemDescriptionLogic.value).toBe('item1');
      expect(component.itemDescriptionLogic.errorCode).toBe('');
      expect(component.warningMessage).toBe('');
    });

    it('should re-initialize correctly when assembly member code is undefined', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.code = undefined;
      assemblyMember.description = 'item1';
      component.initializeFromAssemblyMember(assemblyMember);

      expect(component.itemDescriptionLogic.value).toBe('item1');
      expect(component.itemDescriptionLogic.errorCode).toBe('');
      expect(component.warningMessage).toBe('');
    });
  });

  describe('onDescriptionChange', () => {
    it('should emit fieldChanged with description field name and current value when description changes', () => {
      component.itemDescriptionLogic = new TextInputLogic();
      component.itemDescriptionLogic.value = 'name';
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.onDescriptionChange();

      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'description', value: 'name' }));
    });
  });

  describe('isDisabled', () => {
    it('should return undefined when itemLogic has a value', () => {
      component.itemLogic.value = 'formula';
      expect(component.isDisabled).toBe(undefined);
    });

    it('should return true when both itemLogic and itemDescriptionLogic have no value', () => {
      component.itemLogic.value = undefined;
      component.itemDescriptionLogic.value = undefined;
      expect(component.isDisabled).toBe(true);
    });
  });

  describe('onFormulaDefinitionChanged', () => {
    it('should emit formula definition changes when the assembly member id matches', () => {
      const changes = new FormulaDefinitionChanges('2');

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
      const spy = jest.spyOn(component.fieldChanged,'emit');
      component.onFormulaDefinitionChanged(changes, undefined);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(component.warningMessage).toBe("costLibrary.createAssembly.unitTypeMisMatchErrorMessage");

      changes.id = "2";
      component.onFormulaDefinitionChanged(changes, "1");
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should emit unit changes when a unit is supplied', () => {
      const changes = new FormulaDefinitionChanges('2');

      component.assemblyMember.id = '2';
      component.assemblyMember.unit = 'acre'
      component.assemblyMember.formulaDefinition = "10 * 2";

      changes.unit = "test";
      const spy = jest.spyOn(component.fieldChanged,'emit');
      component.onFormulaDefinitionChanged(changes, undefined);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'unit', value: 'test' }));
      expect(component.warningMessage).toBe('');
    });
  });

  describe('showChangeMemberBrowserPopup', () => {
    it('should show Add assembly item popup and hide', () => {
      component.changeMemberBrowserPopup = undefined;

      component.showChangeMemberBrowserPopup();
      component.closeChangeMemberBrowserPopup({takeoffItems: []}, false);
      expect(component.itemLogic.focused).toBeFalsy();
      expect(component.addItemFromDialog).toBeFalsy();

      component.changeMemberBrowserPopup = new BsComponentModalComponent();
      component.library = new LibraryData();
      component.showChangeMemberBrowserPopup();

      component.library.wbsHierarchies = [];
      component.library.wbsTypes = [new WbsType()];
      component.library.wbsTypes[0].id = '1';
      component.library.wbsTypes[0].code = '001';
      component.library.wbsTypes[0].name = 'new';
      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);

      component.library.wbsHierarchies.push(wbsHierarchy);
      const spy1 = jest.spyOn(component.changeMemberBrowserPopup, 'show');
      component.showChangeMemberBrowserPopup();
      expect(spy1).toHaveBeenCalled();
      expect(component.attributeWbsTypeIds).toEqual(['1']);

      // Requires ids
      const item1 = new BrowserListItem();
      item1.id = 'ei1';
      item1.code = '10:0001';
      // Hide it
      const spy2 = jest.spyOn(component.changeMemberBrowserPopup, 'hide');

      component.closeChangeMemberBrowserPopup({takeoffItems: [item1]}, true);
      expect(spy2).toHaveBeenCalled();
      expect(component.itemLogic.focused).toBeFalsy();
    });
  });

  describe('validateItemDescriptionBlur', () => {
    it('should set an error when the description is too long on blur', () => {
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
  });

  describe('validateItemDescriptionKey', () => {
    it('should set an error when the description is too long on key', () => {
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
});
