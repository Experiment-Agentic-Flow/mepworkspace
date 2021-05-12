import { browser, by, element } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler";
import { CommonGridsPage } from "../../common/common-grids.page";
import { AssemblyDetailsGridColumns } from "./assembly-details-grid.columns";
import { TakeoffLaborGridColumns, TakeoffPricingGridColumns } from "./takeoff-pricing-labor-grid.columns";

export class AssemblyDetailsGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}) {
        super(gridId, columns);
    }
}

export class TakeoffPricingGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}) {
        super(gridId, columns);
    }
}

export class AddTakeoffItemSliderPage {
    get assemblyDetailsGrid(): AssemblyDetailsGrid {
        return new AssemblyDetailsGrid('assemblyDetailsGrid', AssemblyDetailsGridColumns);
    }

    get takeoffPricingGrid(): TakeoffPricingGrid {
        return new TakeoffPricingGrid('takeoffPricingGrid',TakeoffPricingGridColumns);
    }

    get takeoffLaborGrid(): TakeoffPricingGrid {
        return new TakeoffPricingGrid('takeoffLaborGrid',TakeoffLaborGridColumns);
    }

    assemblyDescription = element(by.id('itemDescription'));
    quantity = element(by.id('quantityInput-takeoff-add-item'));
    quantityInputBox = this.quantity.element(by.css('input[class="dx-texteditor-input"]'));
    commitButton = element(by.id('submitQuantityForm-takeoff-add-item'));
    cancelButton = element(by.id('cancelQuantityForm-takeoff-add-item'));

    async getAssemblyName(): Promise<string> {
        return await this.assemblyDescription.getText();
    }

    // async enterQuantity(quantity: string): Promise<void> {
    //     await browser.actions().mouseMove(this.quantity).perform();
    //     await new EventHandler().sendKeys(quantity, this.quantity);
    // }

    async enterQuantity(quantity: string): Promise<void> {
        await this.quantity.click();
        await this.quantityInputBox.clear();
        await this.quantityInputBox.sendKeys(quantity);
    }

    async clickCommitButton(): Promise<void> {
        await new EventHandler().Click(this.commitButton);
    }
}