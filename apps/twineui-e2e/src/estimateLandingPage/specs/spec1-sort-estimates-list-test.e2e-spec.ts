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
    await estimateLandingPage.getLastModifiedListDefaultOrder();
    expect(await SortTableGlobals.defaultOrder).toEqual(SortTableGlobals.defaultOrder.reverse());
  });

  it("Test02 - Verify that the users list is sorted in ascending order based on Estimate name", async () => {
    await estimateLandingPage.sortEstimatesListBasedOnEstimateName();
    expect(await SortTableGlobals.defaultOrder.sort()).toEqual(SortTableGlobals.retrievedOrderAscending);
  });

  it("Test03 - Verify that the users list is sorted in descending order based on Estimate name", async () => {
    await estimateLandingPage.sortEstimatesListBasedOnEstimateName("des");
    expect(await SortTableGlobals.defaultOrder.reverse()).toEqual(SortTableGlobals.retrievedOrderDescending)
  });

  it("Test04 - Verify that the users list is sorted in ascending order based on Owner name", async () => {
    await estimateLandingPage.sortEstimatesListBasedOnOwnerName();
    expect(await SortTableGlobals.defaultOrder.sort()).toEqual(SortTableGlobals.retrievedOrderAscending);
  });

  it("Test05 - Verify that the users list is sorted in descending order based on Owner name", async () => {
    await estimateLandingPage.sortEstimatesListBasedOnOwnerName("des");
    expect(await SortTableGlobals.defaultOrder.reverse()).toEqual(SortTableGlobals.retrievedOrderDescending)
  });

  it("Test06 - Verify that the users list is sorted in ascending order based on Last Modified", async () => {
    await estimateLandingPage.sortEstimatesListBasedOnLastModified();
    expect(await SortTableGlobals.defaultOrder.sort()).toEqual(SortTableGlobals.retrievedOrderAscending);
  });

  it("Test07 - Verify that the users list is sorted in descending order based on Last Modified", async () => {
    await estimateLandingPage.sortEstimatesListBasedOnLastModified("des");
    expect(await SortTableGlobals.defaultOrder.reverse()).toEqual(SortTableGlobals.retrievedOrderDescending)
  });

});