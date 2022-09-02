import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { CLCreationGlobals } from '../../globals/cost-library-creation-global';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { NavigateToCLUtil } from '../../costLibraryCards/utils/navigation-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';

const itemsPage = new ItemsPage();
const assembliesPage = new AssembliesPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonSystemLevelTableData = require('../../systemLevelTable/testData/data.json');

describe('Assembly default validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.clickAddWBSButton();
    await itemsPage.addWBSToACostLibrary(jsonSystemLevelTableData.sampleData.wbses[0]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to see add WBS option when the user is in assemblies page', async () => {
    await assembliesPage.clickAssembliesRadioButton();
    expect(await assembliesPage.isAddWBSButtonDisplayed()).toBe(true);
  });

  it('Test02 - WBS chips added should be common to both items and assemblies', async () => {
    await assembliesPage.clickAssembliesRadioButton();
    expect(await itemsPage.getWbsChipText(0)).toBe(jsonSystemLevelTableData.sampleData.wbses[0]);
  });

  it('Test03 - The user should be able to add new WBS in the assemblies page', async () => {
    await itemsPage.clickAddWBSButton();
    await itemsPage.addWBSToACostLibrary(jsonSystemLevelTableData.sampleData.wbses[1]);
    expect(await itemsPage.getWbsChipText(1)).toBe(jsonSystemLevelTableData.sampleData.wbses[1]);
  });

  it('Test04 - As soon as the user adds a WBS chip in the assemblies page, Manage Associated WBS section inside the settings panel should be updated with the newly added WBS', async () => {
    expect(await itemsPage.isNewlyAddedWBSDisplayedInTheGearPanel(jsonSystemLevelTableData.sampleData.wbses[1])).toBe(true);
  });

  it('Test05 - WBS chip added in the assemblies page should be visible in the items page as well', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await assembliesPage.clickItemsRadioButton();
    expect(await itemsPage.getWbsChipText(1)).toBe(jsonSystemLevelTableData.sampleData.wbses[1]);
  });
});
