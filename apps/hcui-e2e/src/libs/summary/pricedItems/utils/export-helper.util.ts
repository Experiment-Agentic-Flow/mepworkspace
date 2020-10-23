import { PricedItemsPage } from "../pages/priced-items.page";
import { browser } from "protractor";

const dateFormat = require('dateformat');
const glob = require('glob');
const os = require('os');
const fs = require('fs');
const home = os.homedir();
const pricedItemsPage = new PricedItemsPage();

export async function exportSelectedRows(...rows): Promise<string> {
    await deleteExistingExcelFiles();
    await pricedItemsPage.selectRows(...rows);
    await pricedItemsPage.clickExportButton();

    const fileName = 'Priced items ' + dateFormat(new Date(), "yyyy-mm-dd-HH-MM").toString() + '.xlsx';

    await browser.driver.wait(async () => {
        let filesArray = await glob.sync(home + "\\Downloads\\" + "*.xlsx");
        if (typeof filesArray !== 'undefined' && filesArray.length > 0) {
            return true;
        } else {
            filesArray = await glob.sync(home + "\\Downloads\\" + "*.xlsx");
        }
    }, 240000);

    const filePath = home + "\\Downloads\\" + fileName;

    return filePath;
}

export async function exportUnselectedRows(): Promise<string> {
    await deleteExistingExcelFiles();
    await pricedItemsPage.clickExportButton();

    const fileName = 'Priced items ' + dateFormat(new Date(), "yyyy-mm-dd-HH-MM").toString() + '.xlsx';

    await browser.driver.wait(async () => {
        let filesArray = await glob.sync(home + "\\Downloads\\" + "*.xlsx");
        if (typeof filesArray !== 'undefined' && filesArray.length > 0) {
            return true;
        } else {
            filesArray = await glob.sync(home + "\\Downloads\\" + "*.xlsx");
        }
    }, 240000);

    const filePath = home + "\\Downloads\\" + fileName;

    return filePath;
}

export function deleteExistingExcelFiles(): void {
    const filesArray = glob.sync(home + "\\Downloads\\" + "*.xlsx");
    filesArray.forEach((file) => {
        fs.unlink(file, (err) => {
            if (err) throw err;
        });
    });
}
