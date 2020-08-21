import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { browser } from "protractor";
import { CloseoutPage } from "../../pages/closeout.page";

const closeoutSubContractorPage = new CloseoutSubcontractorsPage();
const closeoutPage = new CloseoutPage();

export async function addGroupWithQuote(groupNumber: number, lumpsum: string, useQuote: boolean): Promise<void> {
    await closeoutSubContractorPage.addSubContractorGroup();
    await closeoutSubContractorPage.addQuoteToTheGroup(groupNumber, 1);
    await closeoutSubContractorPage.enterNewLumpSum(groupNumber, 1, lumpsum);
    if(useQuote === true) {
        await closeoutSubContractorPage.clickUseQuoteLink(groupNumber, 1);
    }
}

export async function enterNewTaxOverheadAndMarkup(groupNumber: number, tax: string, overhead: string, markup: string): Promise<void> {
    switch (browser.params.login.region) {
        case 'UK':
          await closeoutSubContractorPage.enterNewMarkup(groupNumber, markup);
          break;
        case 'US':
          await closeoutSubContractorPage.enterNewTax(groupNumber, tax);
          await closeoutSubContractorPage.enterNewOverhead(groupNumber, overhead);
          await closeoutSubContractorPage.enterNewMarkup(groupNumber, markup);
          break;
      }
}

export async function addQuoteWithLumpSum(groupNumber: number, quoteNumber: number, lumpSum: string, useQuote: boolean): Promise<void> {
    await closeoutSubContractorPage.addQuoteToTheGroup(groupNumber, quoteNumber);
    await closeoutSubContractorPage.enterNewLumpSum(groupNumber, quoteNumber, lumpSum);
    if(useQuote === true){
        await closeoutSubContractorPage.clickUseQuoteLink(groupNumber, quoteNumber);
    }
}

export async function addSubContractorGroupWithQuoteAndTaxes(): Promise<void> {
    await closeoutPage.clickSubContractorsTab();
    await addGroupWithQuote(1, '100.00', true);

    switch (browser.params.login.region) {
        case 'UK':
            await closeoutSubContractorPage.enterNewMarkup(1, '3');
            break;
        case 'US':
            await enterNewTaxOverheadAndMarkup(1, '1','2','3');
            break;
    }

    await browser.sleep(500);
}