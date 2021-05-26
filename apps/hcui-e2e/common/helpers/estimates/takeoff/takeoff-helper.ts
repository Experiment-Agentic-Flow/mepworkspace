import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import * as ContentSourceResources from '../../../../common/resources/estimates/takeoff/content-source.resources.json';
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { AddTakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";
import { browser } from "protractor";
import { SearchHelper } from "./search.helper";

export class TakeoffHelper {
    async takeoffSearchedItem(contentSource: string, searchText: string, quantity: string, rowNumber: number = 1): Promise<void> {
        await new SearchHelper().selectContentSource(contentSource);
        await new SearchPage().enterSearchText(searchText);
        await browser.sleep(1500);
        await new SearchPage().grid.selectRow(rowNumber);
        await new EstimateTakeoffPage().clickTakeoffButton();
        await browser.sleep(1500);
        await new AddTakeoffItemSliderPage().enterQuantity(quantity);
        await new AddTakeoffItemSliderPage().clickCommitButton();
        await browser.sleep(2500);
    }

    async takeoffSearchedItemWithWBS(contentSource: string, searchText: string, quantity: string, workBreakdown: string, rowNumber: number = 1): Promise<void> {
        await new SearchHelper().selectContentSource(contentSource);
        await new SearchPage().enterSearchText(searchText);
        await browser.sleep(1500);
        await new SearchPage().grid.selectRow(rowNumber);
        await new EstimateTakeoffPage().clickTakeoffButton();
        await browser.sleep(1500);
        await new AddTakeoffItemSliderPage().enterQuantity(quantity);
        await new AddTakeoffItemSliderPage().enterWorkBreakdown(workBreakdown);
        await new AddTakeoffItemSliderPage().clickCommitButton();
        await browser.sleep(2500);
    }
}
