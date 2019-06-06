const dateFormat = require('dateformat');

export function getCurrentDate(): any {
    const nowDateTime = new Date();
    const currentDate = dateFormat(nowDateTime, "MMM DD YYYY"); 
    console.log(currentDate)
    return currentDate;
}

export function getCurrentTime() {
    const nowDateTime = new Date();
    const currentTime = dateFormat(nowDateTime, "HH:mm");
    return parseFloat(currentTime);
}

