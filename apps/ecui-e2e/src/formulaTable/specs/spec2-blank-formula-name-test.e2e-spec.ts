import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { browser, protractor } from 'protractor';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const createFormulaPage = new CreateFormulaPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonCreateSystemFormulaData = require('../testData/data.json');

describe('Formula Name Field mandatory validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should not be allowed to tab out from the formula name field by leaving it blank', async () => {
    await createFormulaPage.clearFormulaNameInputField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the required field error message displayed under formula name field', async () => {
    expect(await createFormulaPage.getFormulaNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test03 - The user should not be allowed to access other components in the page when there is an error in the formula name field', async () => {
    expect(await createAssemblyPage.isAddVariableButtonEnabled()).toBe(false);
  });
});
