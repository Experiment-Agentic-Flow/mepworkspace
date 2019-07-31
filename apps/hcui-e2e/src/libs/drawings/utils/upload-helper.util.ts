import { DrawingsPage } from '../pages/drawings.page';
import { getCurrentTime } from '../../common/utils/date-time-helper.util';
import { browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

const path = require('path');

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

export async function uploadMultipleFiles(noOfFiles, ...fileNames) {
    const drawingsPage = new DrawingsPage();
    const pathToDrawings = '../../../../test-data/pdf-drawings/';
    const absolutePaths: string[] = [];
    for(let fileName=0; fileName<=fileNames.length-1; fileName++) {
        const fileToUpload = pathToDrawings + fileNames[fileName];
        const absolutePath = path.resolve(__dirname, fileToUpload);
        absolutePaths.push(absolutePath);
    }

    let input = absolutePaths[0];
    for (let i = 1; i <= absolutePaths.length - 1; i++) {
        input = input + "\n" + absolutePaths[i]
    }

    await drawingsPage.uploadSelectedFilesInput.sendKeys(input);

    //const rowNumber = noOfFiles - 1;
    //await browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(rowNumber), 2500000);
}

export async function uploadSingleFile(drawingName: string) {
    const drawingsPage = new DrawingsPage();
    const pathToDrawings = '../../../../test-data/pdf-drawings/';
    const drawingFilePath = path.resolve(__dirname, pathToDrawings + drawingName + '.pdf');
    await drawingsPage.uploadSelectedFilesInput.sendKeys(drawingFilePath);
}

export function drawingsAbsolutePath(drawingName) {
    const pathToDrawings = '../../../../test-data/pdf-drawings/';
    const fileToUpload = pathToDrawings + drawingName;
    const absolutePath = path.resolve(__dirname, fileToUpload);
    return absolutePath;
}

export async function uploadFilesOneByOne(...fileNames) {
    const drawingsPage = new DrawingsPage();
    const pathToDrawings = '../../../../test-data/pdf-drawings/';
    for(let i=0; i <= fileNames.length-1; i++){
        const fileToUpload = pathToDrawings + fileNames[i];
        const absolutePath = path.resolve(__dirname, fileToUpload);
        await drawingsPage.uploadSelectedFilesInput.sendKeys(absolutePath);

        //await browserWaitUntilVisibilityOf(drawingsPage.allDrawingsInTheDrawingList[i], 15000);
    };

    await drawingsPage.getNumberOfDrawingsInTheList().then((count) => {
        const rowNumber = count - 1;
        browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(rowNumber), 150000);
    })
}

