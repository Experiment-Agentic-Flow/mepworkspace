import { browser, by, promise, ElementFinder,ElementArrayFinder } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { browserWaitUntilElementIsClickable } from 'common_e2e_files/utils/browser-wait-helper.util';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';

export class SummaryPage {
    estimateSetupLink = browser.element(by.id('estimate-setup-link'));
    drawingsLink = browser.element(by.id('drawings-link'));
    summaryMaterialValue = browser.element(by.css('[data-test="total-material"]'));
    priceHeader = browser.element(by.css('[data-test-header="price"]'));
    netPriceHeader = browser.element(by.css('[data-test-header="netPrice"]'));
    totalPriceHeader = browser.element(by.css('[data-test-header="totalPrice"]'));
    nextCloseoutButton = browser.element(by.css('[data-test="button-next"]'));
    labourHeader = browser.element(by.css('[data-test-header="laborHours"]'));
    totalLabourHeader = browser.element(by.css('[data-test-header="totalLabor"]'));
    summaryLabour = browser.element.all(by.css('.total-title')).first();
    manufacturerHeader = browser.element(by.css('[data-test-header="manufacturer"]'));
    itemTypeHeader = browser.element(by.css('[data-test-header="itemType"]'));
    sizeHeader = browser.element(by.css('[data-test-header="size"]'));
    searchBox = browser.element(by.css('.dx-searchbox .dx-texteditor-input'));
    searchClearIcon = browser.element(by.css('.dx-icon-clear'));
    summaryLabourHrs = browser.element.all(by.css('.total-value')).first();

    getAllManufacturers(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="manufacturer"]')) };
    getManufacturerGroups():ElementArrayFinder{return browser.element.all(by.css('[data-test-group-header="manufacturer"]'))};
    getAllItemType(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="itemType"]')) };
    getAllCatalogueNumber(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="catalogueNumber"]')) };
    getAllItemDescription(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="itemDescription"]')) };
    getAllSize(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="size"]')) };
    getAllVendor(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="vendor"]')) };
    getAllQuantity(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="quantity"]')) };
    getAllPrice(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="price"]')) };
    getAllDiscountMultiplier(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="discountMultiplier"]')) };
    getAllNetPrice(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="netPrice"]')) };
    getAllLabourHrs(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="laborHours"]')) };
    getAllTotalPrice(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="totalPrice"]')) };
    getAllTotalLabourHrs(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="totalLabor"]')) };

    getAllColumnHeaders(): ElementArrayFinder { return browser.element.all(by.css('.dx-datagrid-headers [role="columnheader"]')) };

    async hasPageLoaded() {
        const ec = browser.ExpectedConditions;
        await <any>browser.wait(ec.presenceOf(this.nextCloseoutButton), 12000);
      }
    
    async getSummaryMaterial(): Promise<string> {
        return await this.summaryMaterialValue.getText();
    }

    async getPriceHeader(): Promise<string> {
        return await this.priceHeader.getText();
    }

    async getNetPriceHeader(): Promise<string> {
        return await this.netPriceHeader.getText();
    }

    async getTotalPriceHeader(): Promise<string> {
        return await this.totalPriceHeader.getText();
    }

    async getLabourHeader(): Promise<string> {
        return await this.labourHeader.getText();
    }

    async getTotalLabourHeader(): Promise<string> {
        return await this.totalLabourHeader.getText();
    }

    async getSummaryLabour(): Promise<string> {
        return await this.summaryLabour.getText();
    }

    async getSummaryLabourHrs(): Promise<string> {
        return await this.summaryLabourHrs.getText();
    }

    async getNextCloseOutButtonText(): Promise<string> {
        return await this.nextCloseoutButton.getText();
    }

    async clickManufacturerHeader(): Promise<void> {
        await this.manufacturerHeader.click();
    }

    async getManufacturerName(index:number): Promise<string> {
        return await this.getAllManufacturers().get(index).getText();
    }

    async getManufacturerCount(): Promise<number> {
        return await this.getAllManufacturers().count();
    }

    async enterSearchText(searchText): Promise<void> {
        await this.searchBox.click();
        await this.searchBox.clear();
        await this.searchBox.sendKeys(searchText);
    }

    async clickSearchClearIcon(): Promise<void> {
        await this.searchClearIcon.click();
    }

    async getManufacturerGroupCount(): Promise<number> {
        return await this.getManufacturerGroups().count();
    }

    async getGroupedManufaturerValues(index:number):Promise<string>{
        return await this.getManufacturerGroups().get(index).getAttribute('data-test-group-value');
    }

    async clickNextCloseoutButton(): Promise<void> {    
        await this.nextCloseoutButton.click();
    }

    async getItemType(index:number): Promise<string> {
        return await this.getAllItemType().get(index).getText();
    }

    async getCatalogueNumber(index:number): Promise<string> {
        return await this.getAllCatalogueNumber().get(index).getText();
    }

    async getItemDescription(index:number): Promise<string> {
        return await this.getAllItemDescription().get(index).getText();
    }

    async getSize(index:number): Promise<string> {
        return await this.getAllSize().get(index).getText();
    }

    async getVendor(index:number): Promise<string> {
        return await this.getAllVendor().get(index).getText();
    }

    async getQuantity(index:number): Promise<string> {
        return await this.getAllQuantity().get(index).getText();
    }

    async getPrice(index:number): Promise<string> {
        return await this.getAllPrice().get(index).getText();
    }

    async getDiscountMultiplier(index:number): Promise<string> {
        return await this.getAllDiscountMultiplier().get(index).getText();
    }

    async getNetPrice(index:number): Promise<string> {
        return await this.getAllNetPrice().get(index).getText();
    }

    async getLabourHrs(index:number): Promise<string> {
        return await this.getAllLabourHrs().get(index).getText();
    }

    async getTotalPrice(index:number): Promise<string> {
        return await this.getAllTotalPrice().get(index).getText();
    }

    async getTotalLabourHrs(index:number): Promise<string> {
        return await this.getAllTotalLabourHrs().get(index).getText();
    }

    async validateSummaryGrid(index:number,dataArray,customItemFlag:boolean=false):Promise<void>{
        expect(await this.getItemType(index-1)).toContain(dataArray.itemType);
        expect(await this.getItemDescription(index-1)).toContain(dataArray.itemName);
        expect(await this.getSize(index-1)).toContain(dataArray.size);
        if(customItemFlag){
            expect(await this.getCatalogueNumber(index-1)).toEqual('');
            expect(await this.getManufacturerName(index-1)).toEqual('');
        }
        else{
            expect(await this.getCatalogueNumber(index-1)).toContain(dataArray.searchKey);
            expect(await this.getManufacturerName(index-1)).toContain(dataArray.manufacturerName);
        }
        expect(await this.getVendor(index-1)).toEqual('');
        expect(await this.getQuantity(index-1)).toContain(dataArray.totQuantity);
        expect(await this.getPrice(index-1)).toContain(dataArray.priceValidate);
        expect(await this.getDiscountMultiplier(index-1)).toContain(dataArray.discountMultiplier);
        expect(await this.getNetPrice(index-1)).toContain(dataArray.netPrice);
        expect(await this.getLabourHrs(index-1)).toContain(dataArray.labourHrs);
        expect(await this.getTotalPrice(index-1)).toContain(dataArray.totPrice);
        expect(await this.getTotalLabourHrs(index-1)).toContain(dataArray.totLabour);
    }

    async validateTotalPriceLabourInSummary(totalPrice,totalLabour){
        expect(await this.getSummaryMaterial()).toContain(totalPrice);
        expect(await this.getSummaryLabourHrs()).toContain(totalLabour);
    }

    async isSizeColumnDisplayed(): Promise<boolean> {
        return this.sizeHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isItemTypeColumnDisplayed(): Promise<boolean> {
        return this.itemTypeHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

}