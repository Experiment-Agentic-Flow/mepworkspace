import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimateCreationPage } from '../../estimateCreationWizard/pages/estimate-creation.page';
import { CreateFormulaPage } from '../../formulaTable/pages/createFormula.page';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { CommonGlobals } from '../../globals/common-global';
import { CreateAssemblyPage } from '../pages/createAssembly.page';

const createAssemblyPage = new CreateAssemblyPage();
const estimateCreationPage = new EstimateCreationPage();
const createFormulaPage = new CreateFormulaPage();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

export class AddVariablesUtil {
  public async addVariable(variableUnit?: string, variableName: string = generateUniqueName(4)) {
    await createAssemblyPage.clickAddVariableButton();
    // await createAssemblyPage.selectDimensionalOption();
    await createAssemblyPage.editVariableName(variableName);
    AssemblyGlobals.variableMax = Number.parseInt(generateUniqueName(3, 'numeric'), 10);
    AssemblyGlobals.variableInit = AssemblyGlobals.variableMax - Number.parseInt(generateUniqueName(1, 'numeric'), 10);
    AssemblyGlobals.variableMin = AssemblyGlobals.variableInit - Number.parseInt(generateUniqueName(1, 'numeric'), 10);
    await createAssemblyPage.clickUnitSettingsTab();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ARROW_DOWN);
    if (variableUnit === null) {
      for (let i = 0; i < Number.parseInt(generateUniqueName(1, 'numeric'), 10); i++) {
        await browser.driver
          .switchTo()
          .activeElement()
          .sendKeys(protractor.Key.ARROW_DOWN);
      }
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.ENTER);
    }
    else {
      await estimateCreationPage.assignAnUnit(variableUnit);
    }
    await createAssemblyPage.clickVariableMinField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(AssemblyGlobals.variableMin, protractor.Key.TAB, AssemblyGlobals.variableInit, protractor.Key.TAB, AssemblyGlobals.variableMax);
  }

  public async addMultipleVariables(numberOfVariables: number = 3, variableUnit?: string) {
    for (let i = 0; i < numberOfVariables; i++) {
      await this.addVariable(variableUnit);
      await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    }
  }
}
