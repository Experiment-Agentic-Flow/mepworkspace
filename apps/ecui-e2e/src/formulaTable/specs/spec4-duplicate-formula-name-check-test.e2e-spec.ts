import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { browser, protractor } from 'protractor';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { SystemFormulaGlobals } from '../../globals/formula-global';
import { AddNewSystemFormulaUtil } from '../utils/add-new-system-formula-helper.util';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';
import { FormulasPage } from '../pages/formulas.page';

const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const createFormulaPage = new CreateFormulaPage();
const addFormulaUtil = new AddNewSystemFormulaUtil();
const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const formulasPage = new FormulasPage();

const jsonCreateSystemFormulaData = require('../testData/data.json');

describe('Duplicate formula name check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await addFormulaUtil.addMultipleSystemFormulas();
    await formulasPage.navigateToASystemFormulaByIndex(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate formula name error message is not displayed until the user tabs out of the formula name field', async () => {
    await createFormulaPage.editFormulaName(SystemFormulaGlobals.formulaName);
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the formula name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the duplicate formula name error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await createFormulaPage.getFormulaNameErrorString()).toBe(
      jsonCreateSystemFormulaData.duplicateFormulaNameErrorString
    );
  });

  it('Test04 - Duplicate formula name error message should disappear once the user rectifies the error', async () => {
    await createFormulaPage.editFormulaName();
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomBlue()).toBe(true);
  });
});
