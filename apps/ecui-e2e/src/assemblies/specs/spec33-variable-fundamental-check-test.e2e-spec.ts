import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { EstimateCreationPage } from '../../estimateCreationWizard/pages/estimate-creation.page';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const estimateCreationPage = new EstimateCreationPage();

const jsonAssemblyData = require('../testData/data.json');
const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

describe('Variable unit fundamental check', () => {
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

  it('Test01 - None of the unit should be in the selected state by default in the variable unit drop down', async () => {
    expect(await createAssemblyPage.getVariableUnit()).toBe('');
  });

  it('Test02 - The user should be allowed to access other components in the page when there is an error in the variable unit field ', async () => {
    await createAssemblyPage.enterVariableUnitSearchTerm();
    await createAssemblyPage.clickAddVariableButton();
    expect(await createAssemblyPage.isAddVariableButtonEnabled()).toBe(true);
  });

  it('Test03 - Switching between different tabs in the Edit Formula Variable pane should retain the error in the unit drop down', async () => {
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    await createAssemblyPage.clickUnitSettingsTab();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.getUnitsFieldErrorString()).toBe(
      jsonEstimateCreationData.errorString.unitsInvalidInput
    );
  });

  it('Test04 - Previous applicable value has to be retained upon switching between variable rows when there is an error in the unit drop down', async () => {
    await createAssemblyPage.clickVariableRowByIndex(0);
    await createAssemblyPage.clickVariableRowByIndex(1);
    expect(await createAssemblyPage.getVariableUnit()).toBe('');
  });

  it('Test05 - Changes made to the variable unit in the Edit Formula Variable panel should get reflected in the unit column of the current row in the Variables card', async () => {
    await estimateCreationPage.clickUnitsCombobox();
    await estimateCreationPage.assignAnUnit('cm');
    const varDetails: string[] = await createAssemblyPage.getVariableDetailsFromVariableRowByIndex(1);
    expect(varDetails[2]).toBe('cm');
  });
});
