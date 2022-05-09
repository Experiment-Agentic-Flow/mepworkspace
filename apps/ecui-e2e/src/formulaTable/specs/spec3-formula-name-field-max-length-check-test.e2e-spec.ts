import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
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

describe('Formula name field max length check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Formula name field has to accept upto 300 characters', async () => {
    await createFormulaPage.editFormulaName(generateUniqueName(300));
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Formula name field must be no more than 300 characters long', async () => {
    await createFormulaPage.editFormulaName(generateUniqueName(310));
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the max length error string displayed under the formula name field', async () => {
    expect(await createFormulaPage.getFormulaNameErrorString()).toBe(jsonCommon.errorString.maxLength300char);
  });

  it('Test04 - On clearing the 301st character max length error message has to disappear from the formula name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomBlue()).toBe(true);
  });
});
