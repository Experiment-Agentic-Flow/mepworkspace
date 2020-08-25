import { browser } from "protractor";
import { CloseoutPage } from "../../pages/closeout.page";
import { CloseoutGeneralExpensesPage } from "../pages/closeout-general-expenses.page";

export async function addGeneralExpenses(generalExpensesData: any){
    const closeoutPage = new CloseoutPage();
    const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
    switch (browser.params.login.region) {
        case 'UK':
            await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.Description,
                generalExpensesData.Quantity,
                generalExpensesData.Cost,
                generalExpensesData.Markup);
            break;
        case 'US':
            await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.Description,
                generalExpensesData.Quantity,
                generalExpensesData.Cost,
                generalExpensesData.Tax,
                generalExpensesData.Overhead,
                generalExpensesData.Markup);
            break;
    }
    await browser.sleep(1000);
}