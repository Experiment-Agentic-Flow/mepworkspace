import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import * as ContentSourceResources from '../../../../common/resources/estimates/takeoff/content-source.resources.json';
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { AddTakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";
import { EventHandler } from "../../../handlers/event-handler";
import { protractor } from "protractor/built/ptor";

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

    async searchAndTakeoffFirstRow(searchText: string, quantity: string): Promise<void> {
        await new SearchPage().enterSearchText(searchText);
        await new SearchPage().grid.selectRow(1);
        await new EstimateTakeoffPage().clickTakeoffButton();
        await new AddTakeoffItemSliderPage().enterQuantity(quantity);
        await new AddTakeoffItemSliderPage().clickCommitButton();
    }

    async enterQuantityAndCommitTakeoff(quantity: string): Promise<void> {
        await new EstimateTakeoffPage().clickTakeoffButton();
        await new AddTakeoffItemSliderPage().enterQuantity(quantity);
        await new AddTakeoffItemSliderPage().clickCommitButton();
    }
}
