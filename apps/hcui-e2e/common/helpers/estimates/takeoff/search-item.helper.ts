import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import { protractor } from "protractor/built/ptor";
import { EventHandler } from "../../../handlers/event-handler";
import { TakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/search/takeoff-item-slider.page";
import { browser } from "protractor";
import { AddTakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";


export class SearchItemHelper {

    constructor() {
        this.EventHandler = new EventHandler();
    }

    EventHandler: EventHandler;

    async SearchText(text: string, usingEnterKey: boolean = true): Promise<void> {

        await new SearchPage().EnterSearchText(text);
        if (usingEnterKey === false) {
            await new SearchPage().ClickSearchButton();
        }
        else {
            await new SearchPage().EnterValueInTypeHereToSearchTextbox(protractor.Key.ENTER);
        }
        await this.EventHandler.BrowserWaitHelper.BrowserWaitUntilInvisibilityOf(new SearchPage().BusyIndicator, 100000);
    }

    async ClickTakeoffItemButton(): Promise<void> {
        await new SearchPage().TakeoffItemButton.click();
        await this.EventHandler.BrowserWaitHelper.BrowserWaitUntilInvisibilityOf(new SearchPage().BusyIndicator, 50000);
    }

    async SearchAndAddTakeoffItem(searchKey: string, selectRowNumber: number, quantity: string): Promise<void> {
        await this.SearchText(searchKey, true);
        await new SearchPage().grid.selectRow(selectRowNumber);
        await this.ClickTakeoffItemButton();
        await browser.sleep(5000);
        await new AddTakeoffItemSliderPage().enterQuantity(quantity);
    }

    async SearchAndAddTakeoffItemWithWBS(searchKey: string, selectRowNumber: number, quantity: string, workBreakdown: string): Promise<void> {
        await this.SearchText(searchKey, true);
        await new SearchPage().grid.selectRow(selectRowNumber);
        await this.ClickTakeoffItemButton();
        await browser.sleep(5000);
        await new AddTakeoffItemSliderPage().enterQuantity(quantity);
        await new AddTakeoffItemSliderPage().enterWorkBreakdown(workBreakdown);
    }
}
