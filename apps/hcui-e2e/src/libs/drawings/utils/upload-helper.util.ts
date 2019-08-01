import { DrawingsPage } from '../pages/drawings.page';
import { getCurrentTime } from '../../common/utils/date-time-helper.util';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { browser } from 'protractor';

const path = require('path');
const pathToDrawings = '../../../../test-data/pdf-drawings/';

export function verifyUploadTime(rowNumber): Promise<boolean> {
    const drawingsPage = new DrawingsPage();
    return drawingsPage.getDrawingUploadTime(rowNumber).then((uploadTime) => {
        if ((getCurrentTime() - uploadTime) <= 0.05) {
            return true;
        } else {
            return false;
        }
    })
}

export async function uploadMultipleFiles(...fileNames) {
    
    const input = fileNames.map((fileName) => {
        const absolutePath = path.resolve(__dirname, pathToDrawings + ensureFileExtension(fileName));
        return absolutePath;
    }).join(" ");

    const drawingsPage = new DrawingsPage();
    await drawingsPage.uploadSelectedFilesInput.clear();
    await drawingsPage.uploadSelectedFilesInput.sendKeys(input);

}

export async function uploadSingleFile(drawingName: string) {
    const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    await browser.waitForAngularEnabled(false);

    const drawingFilePath = path.resolve(__dirname, pathToDrawings + ensureFileExtension(drawingName));

    const drawingsPage = new DrawingsPage();
    await drawingsPage.uploadSelectedFilesInput.clear();
    await drawingsPage.uploadSelectedFilesInput.sendKeys(drawingFilePath);
    const convertingSpinner = drawingsPage.drawingConverting;
    await browserWaitUntilVisibilityOf(convertingSpinner, 1500000);
    await browserWaitUntilInvisibilityOf(convertingSpinner, 1500000);

    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}

export async function uploadFilesOneByOne(...fileNames) {
    const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    await browser.waitForAngularEnabled(false);
    const drawingsPage = new DrawingsPage();
    for(let i = 0; i <= fileNames.length -1; i++){
        // Upload
        const absolutePath = path.resolve(__dirname, pathToDrawings + ensureFileExtension(fileNames[i]));
        await drawingsPage.uploadSelectedFilesInput.clear();
        await drawingsPage.uploadSelectedFilesInput.sendKeys(absolutePath);
        
        // Wait for conversion
        const convertingSpinner = drawingsPage.drawingConverting;
        await browserWaitUntilVisibilityOf(convertingSpinner, 1500000);
        await browserWaitUntilInvisibilityOf(convertingSpinner, 1500000);
    };
    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}

function ensureFileExtension(filename: string) {
    return filename.indexOf('.pdf') > 0 ? filename : filename.concat('.pdf');
}

