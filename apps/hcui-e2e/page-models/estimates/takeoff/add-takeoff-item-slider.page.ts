import { by, element } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler";
import { CommonGridsPage } from "../../common/common-grids.page";
import { AssemblyDetailsGridColumns } from "./assembly-details-grid.columns";

export class AssemblyDetailsGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}) {
        super(gridId, columns);
    }
}

export class AddTakeoffItemSliderPage {
    get grid(): AssemblyDetailsGrid {
        return new AssemblyDetailsGrid('assemblyDetailsGrid', AssemblyDetailsGridColumns);
    }

    assemblyDescription = element(by.id('itemDescription'));
    quantity = element(by.id('quantityInput'));
    commitButton = element(by.id('submitQuantityForm'));
    cancelButton = element(by.id('cancelQuantityForm'));

    async getAssemblyName(): Promise<string> {
        return await this.assemblyDescription.getText();
    }

    async enterQuantity(quantity: string): Promise<void> {
        await new EventHandler().sendKeys(quantity, this.quantity);
    }

    async clickCommitButton(): Promise<void> {
        await new EventHandler().Click(this.commitButton);
    }
}