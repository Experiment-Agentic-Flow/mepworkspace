
import { ContentSearchPage } from "../../../../src/libs/takeoff-ticksheet/content-search/pages/content-search.page";
import { EventHandler } from '../../../../common/handlers/event-handler';
import { AddTakeoffPage } from "../../../../src/libs/takeoff-ticksheet/pages/add-takeoff.page";
import { searchText } from "../../../../src/libs/takeoff-ticksheet/content-search/utils/content-search.util";
import { browser } from "protractor";
import { CreateAndAddTakeoffItemPage } from "../../../../page-models/estimates/takeoff/create-add-takeoff-item.page";
import { searchData } from "../../../data-setup/estimates/takeoff/search.data";
import { SearchPage } from "../../../../page-models/estimates/takeoff/search/search.page";


export class SearchItemHelper {
    search = new SearchPage();
    contentSearchPage = new ContentSearchPage();

    async searchAndAddTakeoffItem(searchKey: string, selectRowNumber: number, quantity : string) : Promise<void> {
        await searchText(searchKey, true);
        await browser.sleep(2000);
        await this.search.grid.selectRow(selectRowNumber);
        await this.contentSearchPage.clickTakeoffItemButton();
        await browser.sleep(2000);
        await new CreateAndAddTakeoffItemPage().enterQuantity(quantity);
    }

        
}
