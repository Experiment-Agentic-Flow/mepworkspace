import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";
import { async } from "q";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Incomplete Takeoff View", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
  });

  afterAll(async () => {
    await estimateGridPage.zoomIn();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to select Incomplete Takeoff from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[6]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[6]);
  });

  it("Test02 - Make sure that the appropriate columns are displayed when the user is in Incomplete Takeoff view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.incompleteTakeoff);
  });
});