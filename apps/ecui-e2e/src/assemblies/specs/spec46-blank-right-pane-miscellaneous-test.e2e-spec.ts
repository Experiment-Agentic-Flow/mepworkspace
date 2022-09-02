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

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const addVariableUtil = new AddVariablesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../testData/data.json');

describe('Blank Rigt Pane Miscellaneous Validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createNewAssembliesUtil.createNewAssembly();
    await addVariableUtil.addVariable('cm');
    await createAssemblyPage.clickCLNameBreadCrumb();
    await assembliesPage.navigateToNewlyCreatedAssembly();
  });

  afterEach(async () => {
    await createAssemblyPage.clickVariableRowByIndex(0);
  })

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Every time when the user navigates into an assembly, right pane should be empty with watermark text by default', async () => {
    expect(await createAssemblyPage.isRightPaneEmpty()).toBe(true);
  });

  it('Test02 - When the user is in WBS card/Assembly Formula card, the right pane should be empty', async () => {
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
    await createAssemblyPage.clickAssemblyFormulaUnitDropDown();
    expect(await createAssemblyPage.isRightPaneEmpty()).toBe(true);
  });
});
