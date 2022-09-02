import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../testData/data.json');

const initValue = generateUniqueName(1, 'numeric');

describe('Variable init field fundamental check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await createAssemblyPage.clickAddVariableButton();
    // await createAssemblyPage.selectDimensionalOption();
    await createAssemblyPage.clickAddVariableButton();
    // await createAssemblyPage.selectDimensionalOption();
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
    expect(await createAssemblyPage.isInitFieldBorderBottomRed()).toBe(true);
  });

  it('Test05 - Verify the invalid character error string displayed under the initial value field', async () => {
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
    await createAssemblyPage.clickVariableRowByIndex(0);
    await createAssemblyPage.clickVariableRowByIndex(1);
    expect(await createAssemblyPage.getInitialValue()).toBe(jsonCommon.textInput.decimalValue);
  });

  it('Test09 - The value entered in the initial value field in the Edit Formula Variable panel should get reflected in the init column of the current row in the Variables card', async () => {
    const varDetails: string[] = await createAssemblyPage.getVariableDetailsFromVariableRowByIndex(1);
    expect(varDetails[3]).toBe(jsonCommon.textInput.decimalValue);
  });
});
