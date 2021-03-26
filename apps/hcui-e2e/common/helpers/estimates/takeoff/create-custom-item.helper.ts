import { browser } from "protractor";
import { CreateAndAddTakeoffItemPage, CustomItemPageDataModel, TakeoffItemDataModel } from "../../../../page-models/estimates/takeoff/create-add-takeoff-item.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { TakeoffPricingGridColumns } from "../../../../page-models/estimates/takeoff/takeoff-pricing-labor-grid.columns";

export class CreateCustomItemHelper {
    async createAndTakeoffCustomItem(customItem: CustomItemPageDataModel) {
        await new EstimateTakeoffPage().clickCustomItemButton();

        await new CreateAndAddTakeoffItemPage().enterItemDescription(customItem.ItemDescription);
        await new CreateAndAddTakeoffItemPage().enterCatalogNumber(customItem.CatalogNumber);
        await new CreateAndAddTakeoffItemPage().enterQuantity(customItem.Quantity);

        if(customItem.SizeOne) { await new CreateAndAddTakeoffItemPage().enterSizeOne(customItem.SizeOne); }
        if(customItem.SizeTwo) { await new CreateAndAddTakeoffItemPage().enterSizeTwo(customItem.SizeTwo); } 
        if(customItem.SizeThree) { await new CreateAndAddTakeoffItemPage().enterSizeThree(customItem.SizeThree); }

        //await new CreateAndAddTakeoffItemPage().enterMaterial(customItem.Material);
        if(customItem.ItemType) { await new CreateAndAddTakeoffItemPage().enterItemType(customItem.ItemType); }
        await new CreateAndAddTakeoffItemPage().enterManuafacturer(customItem.Manufacturer);

        await new CreateAndAddTakeoffItemPage().enterPrice(customItem.Price);
        //await browser.executeScript("arguments[0].scrollIntoView()", new CreateAndAddTakeoffItemPage().takeoffPricingGrid.getGridCell(1, TakeoffPricingGridColumns.Price));
        //await new CreateAndAddTakeoffItemPage().takeoffPricingGrid.enterNewValueInGridCell(1, TakeoffPricingGridColumns.Price, customItem.Price, protractor.Key.ENTER);
        //await new CreateAndAddTakeoffItemPage().clickPricePanel();
        //await new CreateAndAddTakeoffItemPage().enterPriceLaborUnitPriceTab(customItem.PriceLaborUnitPriceTab);
        await new CreateAndAddTakeoffItemPage().enterLabor(customItem.Labor);
        // await new CreateAndAddTakeoffItemPage().enterPriceLaborUnitLaborTab(customItem.PriceLaborUnitLaborTab);

        await new CreateAndAddTakeoffItemPage().clickCreateAndCommitButton();
    }

    async takeoffItem(takeoffItem: TakeoffItemDataModel) {
        await new CreateAndAddTakeoffItemPage().enterTakeOffItemQuantity(takeoffItem.Quantity);
        await new CreateAndAddTakeoffItemPage().clickTakeoffItemCommitButton();
    }
}
