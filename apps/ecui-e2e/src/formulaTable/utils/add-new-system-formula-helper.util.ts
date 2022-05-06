import { browser } from 'protractor';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { SystemFormulaGlobals } from '../../globals/formula-global';
import { FormulaServiceUtil } from '../../serviceHelper/formula-service-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';

const createFormulaPage = new CreateFormulaPage();
const formulasPage = new FormulasPage();
const formulaServiceUtil = new FormulaServiceUtil();
const addVariableUtil = new AddVariablesUtil();
const createAssemblyPage = new CreateAssemblyPage();

export class AddNewSystemFormulaUtil {
  public async addMultipleSystemFormulas(numberOfSystemFormulasToBeAdded: number = 2) {
    for (let i = 0; i < numberOfSystemFormulasToBeAdded; i++) {
      await formulasPage.clickAddButton();
      await createFormulaPage.editFormulaName();
      await createFormulaPage.clickFormulaBreadCrumb();
    }
  }

  public async createNewFormulaAndAddDetailsToIt(): Promise<{}> {
    const variableName = generateUniqueName(4);
    const variableUnit = 'cm';
    const variableNote = generateUniqueName(4);
    const formulaUnit = 'in'

    await formulasPage.clickAddButton();
    await createFormulaPage.editFormulaName();
    await addVariableUtil.addVariable(variableUnit, variableName);
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    await createAssemblyPage.enterVariableNote(variableNote);
    await createFormulaPage.selectFormulaUnit(formulaUnit);
    await createAssemblyPage.editFormulaDefinition(variableName, false);

    SystemFormulaGlobals.formulaDetails = {
      "name": SystemFormulaGlobals.formulaName,
      "unit": formulaUnit,
      "variables": [{
        "name": variableName,
        "unit": variableUnit,
        "note": variableNote,
        "default": AssemblyGlobals.variableInit,
        "minimum": AssemblyGlobals.variableMin,
        "maximum": AssemblyGlobals.variableMax
      }],
      "formulaDefinition": AssemblyGlobals.headerFormula
    }
    return SystemFormulaGlobals.formulaDetails;
  }

}
