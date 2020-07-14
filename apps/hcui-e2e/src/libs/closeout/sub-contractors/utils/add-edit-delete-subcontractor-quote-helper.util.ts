import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { browser } from "protractor";

const closeoutSubContractorPage = new CloseoutSubcontractorsPage();

export async function addGroupWithQuote(groupNumber: number, lumpsum: string, useQuote: boolean): Promise<void> {
    await closeoutSubContractorPage.addSubContractorGroup(groupNumber);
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