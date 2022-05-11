import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

let arr = [];

const jsonEstimateGridData = require('../../testData/data.json');

describe("Search Text Input Validation", () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        await estimateGridPage.clickContextMenuOption(0);
        await estimateGridPage.expandAllWBSAndCostTypesSectionHeaders();
        arr = await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields();
    });

    afterAll(async () => {
        await estimateGridPage.clickInsertColumnModalCancelButton();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Clicking into the search text input should change to display its edit status", async () => {
        await estimateGridPage.clickSearchTextInputInsertColumnSortGroupBy(0);
        expect(await estimateGridPage.isSearchTextInputInsertColModalOrSortGroupByDropdownBorderBottomBlue(0)).toBe(true);
    });

    it("Test02 - Appropriate suggestions has to be displayed when the user enters the search term", async () => {
        await estimateGridPage.enterSearchTermWBSAndCostTypeFields(0, jsonEstimateGridData.costTypesAndWBSFields.validSearchTerm);
        await estimateGridPage.getWBSAndCostTypesSuggestionsForGivenSearchTerm(arr, jsonEstimateGridData.costTypesAndWBSFields.validSearchTerm);
        expect(await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields()).toEqual(EstimateGridGlobals.costTypesAndWBSSuggestionsForGivenSearchTerm);
    });

    it("Test03 - Appropriate suggestions has to be displayed even when the user enters the single character search term", async () => {
        await estimateGridPage.enterSearchTermWBSAndCostTypeFields(0, jsonEstimateGridData.costTypesAndWBSFields.singleCharSearchTerm);
        await estimateGridPage.getWBSAndCostTypesSuggestionsForGivenSearchTerm(arr, jsonEstimateGridData.costTypesAndWBSFields.singleCharSearchTerm);
        expect(await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields()).toEqual(EstimateGridGlobals.costTypesAndWBSSuggestionsForGivenSearchTerm);
    });

    it("Test04 - Insert column modal should be blank when the user enters an invalid search term", async () => {
        await estimateGridPage.enterSearchTermWBSAndCostTypeFields(0, generateUniqueName(15, "alphanumericCharacters"));
        await estimateGridPage.getWBSAndCostTypesSuggestionsForGivenSearchTerm(arr, generateUniqueName(15, "alphanumericCharacters"));
        expect(await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields()).toEqual(EstimateGridGlobals.costTypesAndWBSSuggestionsForGivenSearchTerm);
    });
})