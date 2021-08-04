import { browser } from "protractor";
import { CreateAndAddTakeoffItemPage, CustomItemPageDataModel, TakeoffItemDataModel } from "../../../../page-models/estimates/takeoff/create-add-takeoff-item.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { TakeoffPricingGridColumns } from "../../../../page-models/estimates/takeoff/takeoff-pricing-labor-grid.columns";
import { NewGraphicalTakeoffPage } from '../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';

export class CreateCustomItemHelper {
    async createAndTakeoffCustomItem(customItem: CustomItemPageDataModel, page?: string) {
        await new EstimateTakeoffPage().clickCustomItemButton();
        await new CreateAndAddTakeoffItemPage().clickCreateItemButton();
        await new CreateAndAddTakeoffItemPage().enterItemDescription(customItem.ItemDescription);
        await new CreateAndAddTakeoffItemPage().enterCatalogNumber(customItem.CatalogNumber);
        if (page == "Graphical") {
            await new CreateAndAddTakeoffItemPage().enterQuantityGraphical(customItem.Quantity);
        }
        else {
            await new CreateAndAddTakeoffItemPage().enterQuantity(customItem.Quantity);
        }

        if (customItem.SizeOne) { await new CreateAndAddTakeoffItemPage().enterSizeOne(customItem.SizeOne); }
        if (customItem.SizeTwo) { await new CreateAndAddTakeoffItemPage().enterSizeTwo(customItem.SizeTwo); }
        if (customItem.SizeThree) { await new CreateAndAddTakeoffItemPage().enterSizeThree(customItem.SizeThree); }

        if (customItem.WorkBreakdown) { await new CreateAndAddTakeoffItemPage().enterWorkBreakdown(customItem.WorkBreakdown); }
        if (customItem.ItemType) { await new CreateAndAddTakeoffItemPage().enterItemType(customItem.ItemType); }
        if (customItem.Material) { await new CreateAndAddTakeoffItemPage().enterMaterial(customItem.Material); }
        await new CreateAndAddTakeoffItemPage().enterManuafacturer(customItem.Manufacturer);

        await new CreateAndAddTakeoffItemPage().enterPrice(customItem.Price);

        await new CreateAndAddTakeoffItemPage().enterLabor(customItem.Labor);
        await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButton();
        await browser.sleep(2000);
    }

    async takeoffItem(takeoffItem: TakeoffItemDataModel) {
        await new CreateAndAddTakeoffItemPage().clickTakeoffButton();
        await browser.sleep(2000);
        await new CreateAndAddTakeoffItemPage().enterTakeOffItemQuantity(takeoffItem.Quantity);
        await new CreateAndAddTakeoffItemPage().clickTakeoffItemCommitButton();
        await browser.sleep(1500);
    }
}
