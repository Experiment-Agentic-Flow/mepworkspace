import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { browser, protractor } from 'protractor';
import { EstimateCreationPage } from '../../estimateCreationWizard/pages/estimate-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const estimateCreationPage = new EstimateCreationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

describe('Variable unit fundamental check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await createAssemblyPage.clickAddVariableButton();
    await createAssemblyPage.clickAddVariableButton();
    await createAssemblyPage.clickUnitSettingsTab();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - None of the unit should be in the selected state by default in the variable unit drop down', async () => {
    expect(await createAssemblyPage.getVariableUnit()).toBe('');
  });

  it('Test02 - The user should be allowed to access other components in the page when there is an error in the variable unit field ', async () => {
    await createAssemblyPage.enterVariableUnitSearchTerm();
    expect(await createAssemblyPage.isAddVariableButtonEnabled()).toBe(true);
  });

  it('Test03 - Switching between different tabs in the Edit Formula Variable pane should retain the error in the unit drop down', async () => {
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    await createAssemblyPage.clickUnitSettingsTab();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createFormulaPage.getVariableUnitFieldErrorString()).toBe(
      jsonEstimateCreationData.errorString.unitsInvalidInput
    );
  });

  it('Test04 - Previous applicable value has to be retained upon switching between variable rows when there is an error in the unit drop down', async () => {
    await createFormulaPage.clickVariableRowByIndex(0);
    await createFormulaPage.clickVariableRowByIndex(1);
    expect(await createAssemblyPage.getVariableUnit()).toBe('');
  });

  it('Test05 - Changes made to the variable unit in the Edit Formula Variable panel should get reflected in the unit column of the current row in the Variables card', async () => {
    await estimateCreationPage.clickUnitsCombobox();
    await estimateCreationPage.assignAnUnit('cm');
    const varDetails: string[] = await createFormulaPage.getVariableDetailsFromVariableRowByIndex(1);
    expect(varDetails[2]).toBe('cm');
  });
});
