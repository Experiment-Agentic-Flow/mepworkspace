import { DrawingsPage } from '../../common_e2e_files/pages/drawings/drawings.page';
import { getCurrentTime } from '../../common_e2e_files/utils/date-time-helper.util';
import { browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf } from '../../common_e2e_files/utils/browser-wait-helper.util';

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

export function uploadMultipleFiles(noOfFiles, ...fileNames) {
    const drawingsPage = new DrawingsPage();
    const pathToDrawings = '../../../../test-data/pdf-drawings/';
    const absolutePaths: string[] = [];
    fileNames.forEach((fileName) => {
        const fileToUpload = pathToDrawings + fileName;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        absolutePaths.push(absolutePath);
    })

    let input = absolutePaths[0];
    for (let i = 1; i <= absolutePaths.length - 1; i++) {
        input = input + "\n" + absolutePaths[i]
    }

    drawingsPage.uploadSelectedFilesInput.sendKeys(input);

    const rowNumber = noOfFiles - 1;
    browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(rowNumber), 2500000);
}

export function uploadSingleFile(drawingName: string) {
    const drawingsPage = new DrawingsPage();
    const pathToDrawings = '../../common_e2e_files/pdfs/';
    const drawingFilePath = path.resolve(__dirname, pathToDrawings + drawingName + '.pdf');
    drawingsPage.uploadSelectedFilesInput.sendKeys(drawingFilePath);
}

export function uploadFilesOneByOne(...fileNames): any {
    const drawingsPage = new DrawingsPage();
    fileNames.forEach((fileName) => {
        const pathToDrawings = '../../common_e2e_files/pdfs/';
        const fileToUpload = pathToDrawings + fileName;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        drawingsPage.uploadSelectedFilesInput.sendKeys(absolutePath);

        browserWaitUntilVisibilityOf(drawingsPage.allDrawingsInTheDrawingList.last(), 15000);
    });

    drawingsPage.getNumberOfDrawingsInTheList().then((count) => {
        const rowNumber = count - 1;
        browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(rowNumber), 15000);
    })
}
