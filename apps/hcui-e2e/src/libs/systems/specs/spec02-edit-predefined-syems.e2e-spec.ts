import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../summary/pricedItems/pages/priced-items.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { addSystems, renameSystem } from "../utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { SystemsPage } from "../pages/systems.page";
import { browser } from "protractor";

describe('Spec26 - Ungrouped Priced Items - Deleting items from takeoff and summary page - Unrolling test', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingItemsFromTakeOffUnrollingTest');
    const pricedItemsPage = new PricedItemsPage();
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const drawingName = 'E1.1 - Trimble WCO';

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)']);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    fit('Test01 - ensure that pre-defined system can be renamed successfully', async () => {
       await renameSystem('Chilled Water (Return)','TEST');
       await browser.sleep(120000)
    })
})