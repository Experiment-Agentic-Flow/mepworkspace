import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { NavigateToCLUtil } from '../../costLibraryCards/utils/navigation-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CostLibraryCardsPage } from '../../costLibraryCards/pages/cost-library-cards.page';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';

const itemsPage = new ItemsPage();
const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewWBSUtil = new CreateNewWBSUtil();

const jsonAssemblyData = require('../testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');
const jsonSystemLevelTableData = require('../../systemLevelTable/testData/data.json');

describe('Assembly creation default validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewWBSUtil.createRequiredNoOfWBSesAndEnableTableSharing(1, 3);
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await assembliesPage.clickAssembliesRadioButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the add button should take the user to the Create Assembly page', async () => {
    await assembliesPage.clickAddButton();
    expect(await createAssemblyPage.getCreateEditAssemblyTitle()).toBe(jsonAssemblyData.createAssemblyTitle);
  });

  it('Test02 - The initial cursor focus should be on the "Name of the Assembly" field', async () => {
    expect(await createAssemblyPage.isAssemblyNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Assembly Members checkbox should be in the selected state by default', async () => {
    expect(await createAssemblyPage.isAssemblyMemberCheckboxSelected()).toBe(true);
  });

  it('Test04 - Variables should be in the selected state by default', async () => {
    expect(await createAssemblyPage.isVariableCheckboxSelected()).toBe(true);
  });

  it('Test05 - WBS should be in the selected state by default', async () => {
    expect(await createAssemblyPage.isWBSCheckboxSelected()).toBe(true);
  });

  it('Test06 - Assembly formula checkbox should be in the deselected state by default', async () => {
    expect(await createAssemblyPage.isAssemblyFormulaCheckBoxSelected()).toBe(true);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  });

  it('Test07 - Add Member button should be in the disabled state by default when the assembly name is undefined', async () => {
    expect(await createAssemblyPage.isAddMemberButtonEnabled()).toBe(false);
  });

  it('Test08 - Add Variable button should be in the disabled state by default when the assembly name is undefined', async () => {
    expect(await createAssemblyPage.isAddVariableButtonEnabled()).toBe(false);
  });

  it('Test09 - Right pane should be empty with watermark text by default', async () => {
    expect(await createAssemblyPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(jsonAssemblyData.watermarkTextEmptyRightPane);
  });

  it('Test10 - "No WBS Assigned" watermark text should be displayed in the WBS card if there are no WBSes added for the cost library', async () => {
    expect(await createAssemblyPage.getWatermarkTextWhenThereAreNoWBSesSelected()).toBe(jsonAssemblyData.watermarkTextWhenWBSCardIsEmpty);
  });

  it('Test11 - If there are WBSes added for the cost library, then the WBS card should contain appropriate WBS type drop downs', async () => {
    await createAssemblyPage.clickCLNameBreadCrumb();
    await itemsPage.clickAddWBSButton();
    await itemsPage.addWBSToACostLibrary(WBSGlobals.wbsName);
    await assembliesPage.clickAddButton();
    expect(await itemsPage.getWBSTypeDropdownLabelsOfGivenWBSTable(WBSGlobals.wbsName)).toEqual(WBSGlobals.wbsLevelNames);
  });

  it('Test12 - By default, WBS type dropdowns should be blank', async () => {
    expect(await itemsPage.isAWBSTypeDropdownUnassigned(WBSGlobals.wbsName)).toBe(true);
  });

  it('Test13 - Clicking on the cost library name breadcrumb should take the user to the assemblies landing page', async () => {
    await createAssemblyPage.clickCLNameBreadCrumb();
    expect(await assembliesPage.getAssembliesTableColumnHeaders()).toEqual(
      jsonAssemblyData.columnHeaders
    );
  });

  it('Test14 - Clicking on the cost libraries breadcrumb should take the user to the libraries landing page', async () => {
    await assembliesPage.clickAddButton();
    await itemsPage.clickLibrariesBreadCrumb();
    expect(await costLibraryCardsPage.isAddCostLibraryButtonDisplayed()).toBe(true);
  });
});