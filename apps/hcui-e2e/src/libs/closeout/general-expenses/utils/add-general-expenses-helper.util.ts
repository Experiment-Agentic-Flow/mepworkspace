import { browser } from "protractor";
import { CloseoutPage } from "../../pages/closeout.page";
import { CloseoutGeneralExpensesPage } from "../pages/closeout-general-expenses.page";
import { generalExpensesData } from "../test-data/general-expenses-grid-data";

export async function addGeneralExpenses(){
    const closeoutPage = new CloseoutPage();
    const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
    switch (browser.params.login.region) {
        case 'UK':
            await closeoutPage.clickGeneralExpensesTab();
            await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData3.Description,
                generalExpensesData.UKData3.Quantity,
                generalExpensesData.UKData3.Cost,
                generalExpensesData.UKData3.Markup);
            break;
        case 'US':
            await closeoutPage.clickGeneralExpensesTab();
            await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.USData3.Description,
                generalExpensesData.USData3.Quantity,
                generalExpensesData.USData3.Cost,
                generalExpensesData.USData3.Tax,
                generalExpensesData.USData3.Overhead,
                generalExpensesData.USData3.Markup);
            break;
    }
}