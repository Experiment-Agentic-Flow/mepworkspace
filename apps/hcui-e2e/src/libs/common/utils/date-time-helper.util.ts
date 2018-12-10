const dateFormat = require('dateformat');
import { DrawingsPage } from '../../drawings/pages/drawings.page';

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

