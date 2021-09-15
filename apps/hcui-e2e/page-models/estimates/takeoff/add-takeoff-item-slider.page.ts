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
    size = element(by.css('#sizeSelect .ng-input'));
    selectSizeTwoFromDropdown = element(by.id('sizeSelect')).all(by.css('div[class="ng-option"]')).get(0);
    quantity = element(by.id('quantityInput'));
    //quantity = element(by.id('quantityInput-takeoff-add-item'));
    quantityInputBox = this.quantity.element(by.css('input[class="dx-texteditor-input"]'));
    workBreakdown = element(by.id('workBreakdownSelection'));
    workBreakdownInputBox = this.workBreakdown.element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    commitButton = element(by.id('addTakeoffItemSlider')).element(by.id('submitButton'));
    cancelButton = element(by.id('addTakeoffItemSlider')).element(by.id('cancelButton'));

    async getAssemblyName(): Promise<string> {
        return await this.assemblyDescriptionContent.getText();
    }

    // async enterQuantity(quantity: string): Promise<void> {
    //     await browser.actions().mouseMove(this.quantity).perform();
    //     await new EventHandler().sendKeys(quantity, this.quantity);
    // }

    async enterQuantity(quantity: string): Promise<void> {
        await this.quantity.click();
        await browser.sleep(2000);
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
        await browser.sleep(1000);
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