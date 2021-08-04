import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import * as ContentSourceResources from '../../../../common/resources/estimates/takeoff/content-source.resources.json';
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { AddTakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";
import { browser } from "protractor";
export class SearchHelper {
    async selectContentSource(contentSource: string): Promise<void> {
        await new SearchPage().clickSearchButton();

        if (contentSource === ContentSourceResources.Assemblies) {
            await new SearchPage().selectContentSource(ContentSourceResources.Assemblies);
        }
        if (contentSource === ContentSourceResources.IGH) {
            await new SearchPage().selectContentSource(ContentSourceResources.IGH);
        }
        if (contentSource === ContentSourceResources.ItemLibray) {
            await new SearchPage().selectContentSource(ContentSourceResources.ItemLibray);
        }
        if (contentSource === ContentSourceResources.Luckins) {
            await new SearchPage().selectContentSource(ContentSourceResources.Luckins);
        }
        if (contentSource === ContentSourceResources.TradeService) {
            await new SearchPage().selectContentSource(ContentSourceResources.TradeService);
        }
    }

    async selectSourceAndSearch(searchText: string, contentSource: string): Promise<void> {
        await this.selectContentSource(contentSource);
        await new SearchPage().enterSearchText(searchText);
        await browser.sleep(5000);
    }

    async selectAndTakeoff(quantity: string, rowNumber: number = 1): Promise<void> {
        await new SearchPage().grid.selectRow(rowNumber);
        await new EstimateTakeoffPage().clickTakeoffButton();
        await browser.sleep(1500);
        await new AddTakeoffItemSliderPage().enterQuantity(quantity);
        await new AddTakeoffItemSliderPage().clickCommitButton();
        await browser.sleep(2500);
    }
}
