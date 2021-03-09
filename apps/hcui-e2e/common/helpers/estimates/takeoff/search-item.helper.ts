
import { ContentSearchPage } from "../../../../src/libs/takeoff-ticksheet/content-search/pages/content-search.page";
import { searchText } from "../../../../src/libs/takeoff-ticksheet/content-search/utils/content-search.util";
import { browser } from "protractor";
import { CreateAndAddTakeoffItemPage } from "../../../../page-models/estimates/takeoff/create-add-takeoff-item.page";
import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";


export class SearchItemHelper {
    async searchAndAddTakeoffItem(searchKey: string, selectRowNumber: number, quantity : string) : Promise<void> {
        await searchText(searchKey, true);
        await browser.sleep(5000);
        await new SearchPage().grid.selectRow(selectRowNumber);
        await new ContentSearchPage().clickTakeoffItemButton();
        await browser.sleep(5000);
        await new CreateAndAddTakeoffItemPage().enterQuantity(quantity);
    }   
}
