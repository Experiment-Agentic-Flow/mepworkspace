import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { SortTableGlobals } from '../../globals/sort-table-global';
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

describe("Sort Estimate List", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createMultipleEstimates();
  });

  beforeEach(async () => {

  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Estimates list has to be sorted in descending order by default", async () => {
    await estimateLandingPage.sortEstimatesListBasedOnLastModified("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test02 - Verify that the estimates list is sorted in ascending order based on Estimate name", async () => {
    await estimateLandingPage.clickOnTheColHeader(0);
    await estimateLandingPage.sortEstimatesListBasedOnEstimateName();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test03 - Verify that the estimates list is sorted in descending order based on Estimate name", async () => {
    await estimateLandingPage.clickOnTheColHeader(0);
    await estimateLandingPage.sortEstimatesListBasedOnEstimateName("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test04 - Verify that the estimates list is sorted in ascending order based on Owner name", async () => {
    await estimateLandingPage.clickOnTheColHeader(1);
    await estimateLandingPage.sortEstimatesListBasedOnOwnerName();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test05 - Verify that the estimates list is sorted in descending order based on Owner name", async () => {
    await estimateLandingPage.clickOnTheColHeader(1);
    await estimateLandingPage.sortEstimatesListBasedOnOwnerName("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test06 - Verify that the estimates list is sorted in ascending order based on Last Modified", async () => {
    await estimateLandingPage.clickOnTheColHeader(2);
    await estimateLandingPage.sortEstimatesListBasedOnLastModified();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test07 - Verify that the estimates list is sorted in descending order based on Last Modified", async () => {
    await estimateLandingPage.clickOnTheColHeader(2);
    await estimateLandingPage.sortEstimatesListBasedOnLastModified("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

});