import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise, browser } from "protractor";
import { fstat } from "fs";

const dateFormat = require('dateformat');
const glob = require('glob');
const os = require('os');
const fs = require('fs');
const home = os.homedir();
const pricedItemsPage = new PricedItemsPage();

export function exportSelectedRows(...rows) : promise.Promise<string> {
    deleteExistingExcelFiles();    
    pricedItemsPage.selectRows(...rows);
    pricedItemsPage.clickExportButton();

    return pricedItemsPage.exportSelectedRowsMenu.click().then(()=>{
        const fileName = 'Priced items '+ dateFormat(new Date(), "yyyy-mm-dd-HH-MM").toString()+'.xlsx';

        browser.driver.wait(()=>{
            let filesArray = glob.sync(home+"\\Downloads\\"+"*.xlsx");
            if (typeof filesArray !== 'undefined' && filesArray.length > 0) {
                return true;
            }else {
                filesArray = glob.sync(home+"\\Downloads\\"+"*.xlsx");
            }
        },120000);    

        const filePath = home+"\\Downloads\\"+fileName;
        
        return filePath;
    })        
}

export function deleteExistingExcelFiles(): void {
    const filesArray = glob.sync(home+"\\Downloads\\"+"*.xlsx");
    if(filesArray.length >= 1){
        filesArray.forEach((file)=>{
            fs.unlink(file, (err)=>{
                if (err) throw err;
            });
        });
    }
}