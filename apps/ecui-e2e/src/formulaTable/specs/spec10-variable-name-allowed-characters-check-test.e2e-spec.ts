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

describe('Variable name field allowed characters check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await createAssemblyPage.clickAddVariableButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the folder name field', async () => {
    await createAssemblyPage.editVariableName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Variable name field should accept alphanumeric characters ', async () => {
    await createAssemblyPage.editVariableName(generateUniqueName(30, 'alphanumericCharacters'));
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Variable name field should accept all the special characters ', async () => {
    await createAssemblyPage.editVariableName(jsonCommon.textInput.specialCharacters);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });
});
