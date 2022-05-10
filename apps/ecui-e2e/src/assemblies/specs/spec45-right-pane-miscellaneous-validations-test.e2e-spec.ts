import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { AddMemberUtil } from '../utils/add-member-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { browser, protractor } from 'protractor';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const addVariableUtil = new AddVariablesUtil();
const createCLItems = new CreateCLItems();
const addMemberUtil = new AddMemberUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../testData/data.json');

describe('Right Pane Miscellaneous Validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 1);
    await createNewAssembliesUtil.createNewAssembly();
    await addMemberUtil.openAddToAssemblyDialog();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addMemberUtil.selectItemsFromTheRightPaneAndAddToAssembly();
    await addVariableUtil.addVariable('cm');
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Switching back to a member from a variable should always display the general tab in the right pane irrespective of the tab in which the user was previously in', async () => {
    await createAssemblyPage.selectMemberRowByIndex(0);
    expect(await createAssemblyPage.isEditMemberGeneralTabHighlighted()).toBe(true);
  });

  it('Test02 - Switching back to a variable from a member should always display the general tab in the right pane irrespective of the tab in which the user was previously in', async () => {
    await createAssemblyPage.clickVariableRowByIndex(0);
    expect(await createAssemblyPage.isEditFormulaVariableGeneralTabHighlighted()).toBe(true);
  });

  it('Test03 - Blank right pane should be displayed when the user deselects a toggle card in which he is currently in', async () => {
    await createAssemblyPage.clickVariablesCheckBox();
    expect(await createAssemblyPage.isRightPaneEmpty()).toBe(true);
  });

});
