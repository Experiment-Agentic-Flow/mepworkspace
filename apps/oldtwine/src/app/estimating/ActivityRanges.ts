export class ActivityRanges {
    startOfToday: number;
    startOfYesterday: number;
    startOfThisWeek: number;
    startOfLastWeek: number;
    startOfThisMonth: number;
    startOfLastMonth: number;
    startOfThisYear: number;

    constructor(nowTimeOptional: Date = new Date()) {
        let millisecondsPerDay = 24 * 60 * 60 * 1000;
        let now = nowTimeOptional || new Date();

        let startOfToday = new Date();
        startOfToday.setHours(0);
        startOfToday.setMinutes(0);
        startOfToday.setSeconds(0);
        startOfToday.setMilliseconds(0);

        let startOfYesterday = new Date(startOfToday.getTime() - millisecondsPerDay);

        let dayOfWeekNow = now.getDay();
        let startOfThisWeek = new Date();
        let startOfThisWeekNumeric = startOfToday.getTime() - dayOfWeekNow * millisecondsPerDay;

        startOfThisWeek.setTime(startOfThisWeekNumeric);

        let startOfLastWeekNumeric = startOfThisWeekNumeric - 7 * millisecondsPerDay;
        let startOfLastWeek = new Date();

        startOfLastWeek.setTime(startOfLastWeekNumeric);

        let dayOfMonthNow = now.getDate();

        let startOfThisMonth = new Date();
        let startOfThisMonthNumeric = startOfToday.getTime() - (dayOfMonthNow - 1) * millisecondsPerDay;

        startOfThisMonth.setTime(startOfThisMonthNumeric);

        let monthOfYearNow = now.getMonth();
        let thisYear = now.getFullYear();
        let lastMonth = monthOfYearNow - 1;
        if (lastMonth < 0) {
            lastMonth = 11;
            thisYear -= 1;
        }

        let startOfLastMonth = new Date(startOfToday);
        startOfLastMonth.setMonth(lastMonth);
        startOfLastMonth.setFullYear(thisYear);


        let startOfThisYear = new Date(startOfToday);
        startOfThisYear.setMonth(0);
        startOfThisYear.setDate(0);


        //let ranges = new ActivityRanges();
        // the range values are all stored as numeric (milliseconds) for easy comparison
        this.startOfToday = startOfToday.getTime();
        this.startOfYesterday = startOfYesterday.getTime();
        this.startOfThisWeek = startOfThisWeek.getTime();
        this.startOfLastWeek = startOfLastWeek.getTime();
        this.startOfThisMonth = startOfThisMonth.getTime();
        this.startOfLastMonth = startOfLastMonth.getTime();
        this.startOfThisYear = startOfThisYear.getTime();
    }

    getActivityRangeTypeFromTimestamp(timeStampDate: Date): ActivityRangeType {
        let timeStamp = timeStampDate.getTime();

        if (timeStamp >= this.startOfToday)
            return ActivityRangeType.Today;

        if (timeStamp >= this.startOfYesterday)
            return ActivityRangeType.Yesterday;

        if (timeStamp >= this.startOfThisWeek)
            return ActivityRangeType.EarlierThisWeek;

        if (timeStamp >= this.startOfLastWeek)
            return ActivityRangeType.LastWeek;

        if (timeStamp >= this.startOfThisMonth)
            return ActivityRangeType.EarlierThisMonth;

        if (timeStamp >= this.startOfLastMonth)
            return ActivityRangeType.LastMonth;

        if (timeStamp >= this.startOfThisYear)
            return ActivityRangeType.EarlierThisYear;

        return ActivityRangeType.None;
    }

}

export enum ActivityRangeType {
    None = 0,
    Today = 1,
    Yesterday = 2,
    EarlierThisWeek = 3,
    LastWeek = 4,
    EarlierThisMonth = 5,
    LastMonth = 6,
    EarlierThisYear = 7,
}
