import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise, browser } from "protractor";

const dateFormat = require('dateformat');
const glob = require('glob');
const os = require('os');
const fs = require('fs');
const Excel = require('exceljs');
const home = os.homedir();
const pricedItemsPage = new PricedItemsPage();

export async function exportSelectedRows(...rows): promise.Promise<string> {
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

export async function exportAllRows(): promise.Promise<string> {
    await deleteExistingExcelFiles();
    await pricedItemsPage.selectAllRows();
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
    //if(filesArray.length >= 1){
    filesArray.forEach((file) => {
        fs.unlink(file, (err) => {
            if (err) throw err;
        });
    });
    //}
}

export function getGroupRowHeading(worksheet): string[] {
    let groupRowHeading: string;
    const groupRowHeadingArray: string[] = [];
    for (let excelRowIndex = 2; excelRowIndex <= worksheet.rowCount; excelRowIndex++) {
        while (worksheet.getRow(excelRowIndex).getCell(2).toString() === '') {
            groupRowHeading = worksheet.getRow(excelRowIndex).getCell(1).value;
            groupRowHeadingArray.push(groupRowHeading);
            excelRowIndex++;
        } if (worksheet.getRow(excelRowIndex).getCell(2).toString() !== '') {
            continue;
        }
    }
    return groupRowHeadingArray;
}