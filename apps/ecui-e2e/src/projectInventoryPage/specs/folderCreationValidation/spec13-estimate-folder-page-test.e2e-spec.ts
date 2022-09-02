import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { FolderNavigationUtil } from '../../utils/folder-navigation-helper.util';
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateCreationGlobals } from '../../../globals/estimate-creation-global';
import { EstimateGridNavigationHelperUtil } from '../../../estimateGrid/utils/estimate-grid-navigation-helper.util';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateLandingPage } from '../../../estimateLandingPage/pages/estimate-landing-page.page';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();
const folderNavigationUtil = new FolderNavigationUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridNavigationHelperUtil = new EstimateGridNavigationHelperUtil();
const estimateLandingPage = new EstimateLandingPage();

const jsonProjectInventoryPage = require('../../testData/data.json');

let projectSpecificEstimate: string;

describe('Validate Estimate Folder Page', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await folderNavigationUtil.navigateToFolderByName(jsonProjectInventoryPage.listOfDefaultFolders[2]);
    await createEstimateUtil.createNewEstimateThroughProject();
    await estimateGridNavigationHelperUtil.returnToProjectEstimatesPage();
    projectSpecificEstimate = await EstimateCreationGlobals.estimateName;
    await createEstimateUtil.createNewEstimateThroughProject();
    await estimateGridNavigationHelperUtil.returnToProjectEstimatesPage();
  });

  it('Test01 - Estimate folder page should contain the list of estimates that belong to the current project', async () => {
    const listOfEstimates: string[] = await projectInventoryPage.getListOfEstimateInAPage();
    expect(await listOfEstimates.sort()).toEqual([projectSpecificEstimate, EstimateCreationGlobals.estimateName].sort());
  });

  it('Test02 - Estimate deleted from a project should not be visible in the estimate landing page', async () => {
    await deleteEstimatesUtil.deleteEstimateByName(EstimateCreationGlobals.estimateName);
    await leftNavigationPage.selectEstimatesFromLeftNav();
    expect(await estimateLandingPage.getListOfEstimates()).not.toContain(EstimateCreationGlobals.estimateName);
  });

  it('Test03 - Estimate that is created through a project should also be visible in the estimate landing page', async () => {
    expect(await estimateLandingPage.getListOfEstimates()).toContain(projectSpecificEstimate);
  });

  it('Test04 - Estimate that is created for a particular project should not be visible under other projects', async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await folderNavigationUtil.navigateToFolderByName(jsonProjectInventoryPage.listOfDefaultFolders[2]);
    expect(await projectInventoryPage.getListOfEstimateInAPage()).not.toContain(projectSpecificEstimate);
  });

});
