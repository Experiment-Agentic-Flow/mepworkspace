import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { browser, protractor } from 'protractor';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const leftNavigationPage = new LeftNavigationPage();
const createFormulaPage = new CreateFormulaPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Formula name field allowed characters check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the formula name field', async () => {
    await createFormulaPage.editFormulaName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createFormulaPage.getFormulaNameInputFieldText()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Formula name field should accept all the characters ', async () => {
    await createFormulaPage.editFormulaName(jsonCommon.textInput.freeText);
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomBlue()).toBe(true);
  });
});   
