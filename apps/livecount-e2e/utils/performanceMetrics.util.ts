export class PerformanceMetricsUtil {
    

    public async getTimeHelper() {   
        
        // this method gets the time in milliseconds and returns it to the caller

        let time = new Date().getTime();          

        return time;
    };
    
    public async computeElapsedTimeAndLog(nameOfTimer, startTime, endTime) {

        // this method subtracts the end timer from the start timer to get the elapsed time
        // then writes all this information to a log file
        
        let elapsedTime = await endTime - startTime;

        await this.writeAllToFile(nameOfTimer, startTime, endTime, elapsedTime)
             
        return elapsedTime;
        
    };
    
    private async writeAllToFile(text, startTime, endTime, elapsedTime) {

        // this file will write all performance metrics to a tab delimited text file
        // you can open this file in Excel as a tab delimited text file
        // and then do any Excel operations on it as needed = ex. sum, average, mean, meadian and so on

        const fs = await require("fs");
        const path = './apps/livecount-e2e/reports/performanceMetricsLog.txt';
        const tab = '\t';
        const carriageReturnLineFeed = '\r\n';

        // this is the data that gets written to the file in path
        let data = text + tab + startTime + tab + endTime + tab + elapsedTime + carriageReturnLineFeed;

        await fs.appendFile(path, data, function(error) {
            if (error) {
                console.error("write error:  " + text + " and " + error.message);
                return false;
            } else {
                console.log("Successful Write to " + text + " and " + path);
                return true;
            };
        }); 
    };    

}; // end PerformanceMetricsUtil