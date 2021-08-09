import { browser, by, element, protractor } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler"
import { BrowserWaitHelper } from "../../../common/helpers/common/browser-wait.helper";
import { CommonGridsPage } from "../../common/common-grids.page";
import { EstimateTakeoffPage } from "./estimate-takeoff.page";
import { TakeoffLaborGridColumns, TakeoffPricingGridColumns } from "./takeoff-pricing-labor-grid.columns";

export interface CustomItemPageDataModel {
    ItemDescription: string;
    CatalogNumber: string;
    Quantity: string;
    SizeOne?: string;
    SizeTwo?: string;
    SizeThree?: string;
    WorkBreakdown?: string;
    Material?: string;
    ItemType?: string;
    Manufacturer?: string;
    Price?: string;
    PriceLaborUnitPriceTab?: string;
    TotalPrice?: string;
    Labor?: string;
    PriceLaborUnitLaborTab?: string;
    TotalLabor?: string
}
export interface TakeoffItemDataModel {
    Quantity: string
}

export class TakeoffPricingLaborGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}) {
        super(gridId, columns);
    }
}
export class CreateAndAddTakeoffItemPage {
    get takeoffPricingGrid(): TakeoffPricingLaborGrid {
        return new TakeoffPricingLaborGrid('takeoffPricingGrid', TakeoffPricingGridColumns);
    }

    get takeoffLaborGrid(): TakeoffPricingLaborGrid {
        return new TakeoffPricingLaborGrid('takeoffLaborGrid', TakeoffLaborGridColumns);
    }

    constructor() {
        this.eventHandler = new EventHandler();
    }
    eventHandler: EventHandler;

    itemDescriptionInputBox = element(by.id('txtItemDescription'));
    descriptionClearButton = element(by.id('txtItemDescriptionClearBtn'));
    catalogNumberInputBox = element(by.id('txtCatalogNumber'));
    workBreakdown = element(by.id('workBreakdownSelection'));
    workBreakdownInputBox = this.workBreakdown.element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    workBreakdownInputBoxPlaceholder = this.workBreakdown.element(by.css('div[class="ng-placeholder"]'));
    workBreakdownOption = this.workBreakdown.element(by.css('div[class="ng-option ng-option-marked"]'));
    quantity = element(by.id('quantityInput-takeoff-add-custom-item-nongraphical'));
    quantityInputBox = this.quantity.element(by.css('input[class="dx-texteditor-input"]'));
    quantityInputBoxPlaceholder = this.quantity.element(by.css('div[class="dx-placeholder"]'));
    takeoffItemQuantity = element(by.id('quantityInput-takeoff-add-item'));
    takeoffItemQuantityInputBox = this.takeoffItemQuantity.element(by.css('input[class="dx-texteditor-input"]'));
    takeoffItemQuantityInputBoxPlaceholder = this.takeoffItemQuantity.element(by.css('div[class="dx-placeholder"]'));
    quantityClearButton = element(by.id('customItemSidePanel')).element(by.id('quantityInput-takeoff-add-custom-item-nongraphicalClearBtn'));
    takeoffitemquantityClearButton = element(by.id('addTakeoffItemSlider')).element(by.id('quantityInput-takeoff-add-itemClearBtn'));
    itemIsDropDown = element(by.id('customItemSidePanel')).element(by.id('measureTypeSelect'));
    createAndCommitButton = element(by.id('customItemSidePanel')).element(by.id('submitButton'));
    takeoffItemCommitButton = element(by.id('addTakeoffItemSlider')).element(by.id('submitButton'));
    quantityGraphical = element(by.id('quantityInput-takeoff-add-custom-item-graphical'));
    quantityInputBoxGraphical = this.quantityGraphical.element(by.css('input[class="dx-texteditor-input"]'));

    //Item Details
    sizeOneInputBox = element(by.id('txtSizeOne'));
    sizeTwoInputBox = element(by.id('txtSizeTwo'));
    sizeThreeInputBox = element(by.id('txtSizeThree'));

    materialInputBox = element(by.id('materialInput'));
    itemTypeInputBox = element(by.id('itemTypeInput'));
    manufacturerInputBox = element(by.id('manufacturerInput'));

    //Pricing and Labor
    priceGridCell = element(by.id('customItemSidePanel')).element(by.id('takeoffPricingGrid')).element(by.css('div[data-test-field="price"]'));
    priceInputBox = element(by.id('tbPrice')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));

    pricingGridTable = element(by.id('customItemSidePanel')).element(by.id('takeoffPricingGrid')).element(by.css('[class="dx-datagrid dx-gridbase-container]')).element(by.css('div[class^="dx-datagrid-rowsview]')).element(by.css('table[class^="dx-datagrid-table"]')).element(by.tagName('tbody'));
    priceLaborUnitPriceTabGridCell = this.pricingGridTable.element('tr[class="dx-row dx-data-row dx-column-lines"]').all(by.tagName('td')).get(1);
    priceLaborUnitPriceTabInputBox = element(by.id('tbPriceLaborUnit')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));

    laborGridCell = element(by.id('customItemSidePanel')).element(by.id('takeoffLaborGrid')).element(by.css('div[data-test-field="labor"]'));
    laborInputBox = element(by.id('tbLabor')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
    priceLaborUnitLaborTabGridCell = element(by.id('customItemSidePanel')).element(by.id('takeoffPricingGrid')).element(by.css('td[aria-colindex="2"]'));
    priceLaborUnitLaborTabInputBox = element(by.id('tbPriceLaborUnit')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.tagName('input'));
    priceLaborPanel = element(by.id('priceLaborPanel')).element(by.css('div[class="panel-body"]'));

    quantityWarningMessage = element(by.id('customItemSidePanel')).element(by.id('quantityForm-takeoff-add-custom-item-nongraphical')).element(by.css('div[class="theme-input-error-message"]'));
    takeoffQuantityWarningMessage = element(by.id('addTakeoffItemSlider')).element(by.id('quantityForm-takeoff-add-item')).element(by.css('div[class="theme-input-error-message"]'));
    itemDescriptionWarningMessage = element(by.id('item-catalog-description')).element(by.css('div[class="theme-input-error-message"]'));

    createItemButton = element(by.id('commonButtonContainer')).element(by.css('.action-button.btn.btn-secondary'));
    cancelButton = element(by.id('customItemSidePanel')).element(by.id('cancelButton'));
    takeoffButton = element(by.css('.action-button.btn.btn-primary'));
    
    async clickPricePanel(): Promise<void> {
        await this.priceLaborPanel.click();
    }
    
    async enterItemDescription(description: string): Promise<void> {
        await this.eventHandler.sendKeys(description, this.itemDescriptionInputBox);
    }

    async enterCatalogNumber(catalogNumber: string): Promise<void> {
        await this.eventHandler.sendKeys(catalogNumber, this.catalogNumberInputBox);
    }

    async enterQuantity(quantity: string): Promise<void> {
        await this.quantity.click();
        await this.quantityInputBox.clear();
        await this.quantityInputBox.sendKeys(quantity);
       // await this.eventHandler.sendKeys(quantity, this.quantityInputBox);
    }

    async enterQuantityGraphical(quantity: string): Promise<void> {
        await this.quantityGraphical.click();
        await this.quantityInputBoxGraphical.clear();
        await this.quantityInputBoxGraphical.sendKeys(quantity);
    }

    async enterTakeOffItemQuantity(quantity: string): Promise<void> {
        await this.eventHandler.sendKeys(quantity, this.takeoffItemQuantityInputBox);
    }

    async clickCreateAndCommitButton(): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.createAndCommitButton);
        await this.eventHandler.Click(this.createAndCommitButton);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(new EstimateTakeoffPage().grid.getAllDataRowsInGrid().first(), 10000);
    }

    async clickTakeoffItemCommitButton(): Promise<void> {
        await this.eventHandler.Click(this.takeoffItemCommitButton);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(new EstimateTakeoffPage().grid.getAllDataRowsInGrid().first(), 10000);
    }


    async enterSizeOne(sizeOne: string): Promise<void> {
        await this.eventHandler.sendKeys(sizeOne, this.sizeOneInputBox);
    }

    async enterSizeTwo(sizeTwo: string): Promise<void> {
        await this.eventHandler.sendKeys(sizeTwo, this.sizeTwoInputBox);
    }

    async enterSizeThree(sizeThree: string): Promise<void> {
        await this.eventHandler.sendKeys(sizeThree, this.sizeThreeInputBox);
    }

    async enterMaterial(material: string): Promise<void> {
        await this.eventHandler.sendKeys(material, this.materialInputBox);
    }

    async enterItemType(itemType: string): Promise<void> {
        await this.eventHandler.sendKeys(itemType, this.itemTypeInputBox);
    }

    async enterManuafacturer(manufacturer: string): Promise<void> {
        await this.eventHandler.sendKeys(manufacturer, this.manufacturerInputBox);
    }

    async enterWorkBreakdown(workBreakdown: string): Promise<void> {
        await this.eventHandler.Click(this.workBreakdownInputBox);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.workBreakdownInputBox, 10000);
        await this.eventHandler.sendKeys(workBreakdown+protractor.Key.ENTER,this.workBreakdownInputBox);
    }

    async enterPrice(price: string): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", new CreateAndAddTakeoffItemPage().takeoffPricingGrid.getGridCell(1, TakeoffPricingGridColumns.Price));
        await new CreateAndAddTakeoffItemPage().takeoffPricingGrid.enterNewValueInGridCell(1, TakeoffPricingGridColumns.Price, price, protractor.Key.ENTER);
    }

    async enterPriceLaborUnitPriceTab(priceLaborUnit: string): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.priceLaborUnitPriceTabGridCell);
        await this.eventHandler.Click(this.priceLaborUnitPriceTabGridCell);
        await this.eventHandler.sendKeys(priceLaborUnit, this.priceLaborUnitPriceTabInputBox);
    }

    async enterLabor(labor: string): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.laborGridCell);
        await this.laborGridCell.click();
        await this.laborInputBox.sendKeys(labor + protractor.Key.ENTER)
    }

    async enterPriceLaborUnitLaborTab(priceLaborUnit: string): Promise<void> {
        await this.eventHandler.Click(this.priceLaborUnitLaborTabGridCell);
        await this.eventHandler.sendKeys(priceLaborUnit, this.priceLaborUnitLaborTabInputBox);
    }

    async getItemDescriptionWarningMessage(): Promise<string> {
        return await (await this.itemDescriptionWarningMessage.getText()).trim();
    }

    async getQuantityWarningMessage(): Promise<string> {
        return await (await this.quantityWarningMessage.getText()).trim();
    }

    async getTakeoffQuantityWarningMessage(): Promise<string> {
        return await (await this.takeoffQuantityWarningMessage.getText()).trim();
    }

    async clickQuantityClearButton(): Promise<void> {
        await this.eventHandler.Click(this.quantityClearButton);
    }

    async clickTakeoffItemQuantityClearButton(): Promise<void> {
        await this.eventHandler.Click(this.takeoffitemquantityClearButton);
    }

    async clickDescriptionClearButton(): Promise<void> {
        await this.eventHandler.Click(this.descriptionClearButton);
    }

    async clickCreateAndCommitButtonForValidation(): Promise<void> {
        await this.eventHandler.Click(this.createAndCommitButton);
    }

    async clickWorkBreakdownInputBox(): Promise<void> {
        await this.eventHandler.Click(this.workBreakdownInputBox);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.workBreakdownInputBox, 10000);
    }

    async clickCreateItemButton(): Promise<void> {
        await this.eventHandler.Click(this.createItemButton);
    }

    async clickCancelButton(): Promise<void> {
        await this.eventHandler.Click(this.cancelButton);
    }

    async clickTakeoffButton(): Promise<void> {
        await new BrowserWaitHelper().BrowserWaitUntilPresenceOf(this.takeoffButton,10000);
        await this.eventHandler.Click(this.takeoffButton);
    }

}