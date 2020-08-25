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

export async function addSubContractorGroupWithQuoteAndTaxes(groupNumber: number, subContractorData: any): Promise<void> {
    await closeoutPage.clickSubContractorsTab();

    switch (browser.params.login.region) {
        case 'UK':
            await addGroupWithQuote(groupNumber, subContractorData.Lumpsum, true);
            await closeoutSubContractorPage.enterNewMarkup(groupNumber, subContractorData.Markup);
            break;
        case 'US':
            await addGroupWithQuote(groupNumber, subContractorData.Lumpsum, true);
            await enterNewTaxOverheadAndMarkup(groupNumber, subContractorData.Tax, subContractorData.Overhead, subContractorData.Markup);
            break;
    }

    await browser.sleep(500);
}