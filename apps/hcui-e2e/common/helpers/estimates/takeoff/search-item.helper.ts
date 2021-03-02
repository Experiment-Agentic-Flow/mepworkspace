import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import { ContentSearchPage } from "../../../../src/libs/takeoff-ticksheet/content-search/pages/content-search.page";
import { EventHandler } from '../../../../common/handlers/event-handler';
import { AddTakeoffPage } from "../../../../src/libs/takeoff-ticksheet/pages/add-takeoff.page";
import { searchText } from "../../../../src/libs/takeoff-ticksheet/content-search/utils/content-search.util";
import { browser } from "protractor";


export class SearchItemHelper {
      EventHandler = new EventHandler();
     _search = new SearchPage();
     _contentSearchPage = new ContentSearchPage();
     _addTakeoffPage = new AddTakeoffPage();

    async searchAndAddTakeoffItem(searchKey: string, selectRowNumber: number) : Promise<void> {
        await searchText(searchKey, true);
        await browser.sleep(2000);
        await this._contentSearchPage.grid.selectRow(selectRowNumber);
    }
}
