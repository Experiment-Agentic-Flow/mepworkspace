import { browser, by, element, protractor } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler";
import { BrowserWaitHelper } from "../../../common/helpers/common/browser-wait.helper";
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
    assemblyDescriptionTitle = this.assemblyDescription.element(by.css('div[class="takeoff-item-detail-title"]'));
    assemblyDescriptionContent = this.assemblyDescription.element(by.css('div[class="takeoff-item-detail-content"]'));
    quantity = element(by.id('quantityInput-takeoff-add-item'));
    quantityInputBox = this.quantity.element(by.css('input[class="dx-texteditor-input"]'));
    workBreakdown = element(by.id('workBreakdownSelection'));
    workBreakdownInputBox = this.workBreakdown.element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    size = element(by.id('sizeSelect'));
    sizeDropdown = this.size.element(by.css('*[class="ng-dropdown-panel ng-select-bottom"]'));
    selectSizeTwoFromDropdown = this.sizeDropdown.element(by.css(''));
    commitButton = element(by.id('submitQuantityForm-takeoff-add-item'));
    cancelButton = element(by.id('cancelQuantityForm-takeoff-add-item'));

    async getAssemblyName(): Promise<string> {
        return await this.assemblyDescriptionContent.getText();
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

    async enterWorkBreakdown(workBreakdown: string): Promise<void> {
        await new EventHandler().Click(this.workBreakdownInputBox);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.workBreakdownInputBox, 10000);
        await new EventHandler().sendKeys(workBreakdown+protractor.Key.ENTER,this.workBreakdownInputBox);
    }

    async selectSize(size: string): Promise<void> {
        await new EventHandler().Click(this.size);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.sizeDropdown, 10000);
        await new EventHandler().Click(this.selectSizeTwoFromDropdown);
    }

    async clickCommitButton(): Promise<void> {
        await new EventHandler().Click(this.commitButton);
    }

    async clickCancelButton(): Promise<void> {
        await new EventHandler().Click(this.cancelButton);
    }

    async clickWorkBreakdownInputBox(): Promise<void> {
        await new EventHandler().Click(this.workBreakdownInputBox);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.workBreakdownInputBox, 10000);
    }
}