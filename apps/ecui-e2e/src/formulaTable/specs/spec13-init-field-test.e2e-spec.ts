import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();

const jsonCommon = require('../../common/testData/data.json');

const initValue = generateUniqueName(1, 'numeric');

describe('Init field fundamental check', () => {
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

  it('Test01 - Initial value field in the Edit Formula Variable pane should be blank by default', async () => {
    expect(await createAssemblyPage.getInitialValue()).toBe('');
  });

  it('Test02 - Initial value field should accept numbers', async () => {
    await createAssemblyPage.enterInitialValue(initValue);
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    await createAssemblyPage.clickUnitSettingsTab();
    expect(await createAssemblyPage.getInitialValue()).toBe(initValue);
  });

  it('Test03 - The user should be allowed to enter floating values in the initial value field', async () => {
    await createAssemblyPage.editInitialValue(jsonCommon.textInput.decimalValue);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isInitFieldBorderBottomRed()).toBe(false);
  });

  it('Test04 - Initial value field should accept only numbers', async () => {
    await createAssemblyPage.editInitialValue(generateUniqueName(30, 'alphanumericCharacters'));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isInitFieldBorderBottomRed()).toBe(true);
  });

  it('Test05 - Verify the invalid character error string displayed under the initial value field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await createAssemblyPage.getInitFieldErrorString()).toBe(jsonCommon.errorString.numericInputField);
  });

  it('Test06 - The user should be allowed to access other components in the page when there is an error in the initial value field', async () => {
    expect(await createAssemblyPage.isAddVariableButtonEnabled()).toBe(true);
  });

  it('Test07 - Switching between different tabs in the Edit Formula Variable pane should retain the invalid character error in the initial value field', async () => {
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    await createAssemblyPage.clickUnitSettingsTab();
    expect(await createAssemblyPage.isInitFieldBorderBottomRed()).toBe(true);
  });

  it('Test08 - Switching between variable rows when the initial value is in error state should retain the previous valid entry in the initial value field', async () => {
    await createFormulaPage.clickVariableRowByIndex(0);
    await createFormulaPage.clickVariableRowByIndex(1);
    expect(await createAssemblyPage.getInitialValue()).toBe(jsonCommon.textInput.decimalValue);
  });

  it('Test09 - The value entered in the initial value field in the Edit Formula Variable panel should get reflected in the init column of the current row in the Variables card', async () => {
    const varDetails: string[] = await createFormulaPage.getVariableDetailsFromVariableRowByIndex(1);
    expect(varDetails[3]).toBe(jsonCommon.textInput.decimalValue);
  });
});
