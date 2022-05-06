import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { AddMemberUtil } from '../utils/add-member-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const addVariableUtil = new AddVariablesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../testData/data.json');

const updatedVariableName = generateUniqueName(4);

describe('Delete Variable Fundamental Checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createNewAssembliesUtil.createNewAssembly();
    await addVariableUtil.addVariable('cm');
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await createAssemblyPage.clickAddVariableButton();
    // await createAssemblyPage.selectDimensionalOption();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the more button should display the delete option', async () => {
    await createAssemblyPage.clickVariableMoreButton(1);
    expect(await createAssemblyPage.isVariableMoreMenuDisplayed(1)).toBe(true);
  });

  it('Test02 - If the user tries to delete a variable for which init, min and max values are not yet defined, then the variable should get deleted without the confirmation dialog.', async () => {
    await createAssemblyPage.clickVariableMoreButtonDeleteOption(1);
    expect(await createAssemblyPage.getVariableRowCount()).toBe(1);
  });

  it('Test03 - Right pane should show the details of the next variable in the list as soon as the user deletes the current variable', async () => {
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(AssemblyGlobals.variableName);
  });

  it('Test04 - Confirmation dialog should be displayed when the user tries to delete a variable which has min/max/init value defined for it', async () => {
    await createAssemblyPage.clickVariableMoreButton(0);
    await createAssemblyPage.clickVariableMoreButtonDeleteOption(0);
    expect(await createAssemblyPage.isVariableDeleteConfirmationModalDisplayed()).toBe(true);
  });

  it('Test05 - Verify the title of Confirm Delete Variable modal', async () => {
    expect(await createAssemblyPage.getConfirmDeleteVariableModalTitle()).toBe(
      jsonAssemblyData.confirmDeleteVariable.title
    );
  });

  it('Test06 - Verify the description of Confirm Delete Variable modal when the user tries to delete a variable which has min/max/init value defined for it', async () => {
    expect(await createAssemblyPage.getConfirmDeleteVariableModalDescription()).toBe(
      jsonAssemblyData.confirmDeleteVariable.description1
    );
  });

  it('Test07 - Right pane should go blank as soon as the user deletes the last available member in the list', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete, protractor.Key.ENTER);
    expect(await createAssemblyPage.isRightPaneEmpty()).toBe(true);
  });
});
