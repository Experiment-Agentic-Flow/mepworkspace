const dateFormat = require('dateformat');
import { DrawingsPage } from '../pages/drawings.page';

export function getCurrentDate(): any {
    const nowDateTime = new Date();
    const currentDate = dateFormat(nowDateTime, "yyyy/mm/dd"); 
    return currentDate;
}

export function getCurrentTime() {
    const nowDateTime = new Date();
    const currentTime = dateFormat(nowDateTime, "HH:mm");
    return parseFloat(currentTime);
}

export function verifyUploadTime(rowNumber): any {
    const drawingsPage = new DrawingsPage();
    return drawingsPage.getDrawingUploadTime(rowNumber).then((uploadTime) => {
        if ((getCurrentTime() - uploadTime) <= 0.05) {
            return true;
        } else {
            return false;
        }
    })
}
