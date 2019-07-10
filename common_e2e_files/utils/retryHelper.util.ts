
import * as console from 'console';
import { browser, by, element, protractor } from 'protractor/built'



export class RetryHelper {

    

    public retryHelperAddFailedSpecFile(specFile): any {      

        let fs = require("fs");
        let path = './apps/hcui-e2e/retryTests.bat';

        //let data = 'call protractor protractor.conf.js --specs=.tmp/serve/app/Apps/'+ system + '/specs/' + specFile + '\r\n';
        let data = 'call npm run e2e:feature -- --specs=./specs/' + specFile + '\r\n';

        fs.appendFile(path, data, function(error) {
            if (error) {
            console.error("write error:  " + error.message);
            } else {
            console.log("Successful Write to " + path);
            }
        });
        
    };

    public retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName): any {

        let retryHelper = new RetryHelper();
        let specName = 'zz_temp_' + specFileName;

        retryHelper.retryHelperAddFailedSpecFile(specName);

        let namesToRerun = '';        
        
        let fs2 = require("fs");
        let path = './apps/hcui-e2e/reports/fileWithMultipleIts.txt';

        // loop through nameOfFailedItStatementsArray and add record in fileWithMultipleIts.txt
        // had to use substring since Powershell command I used in later code replaces a word not entire string
        // in oder to use this - your it statement should be: Test01, Test02, etc 
        // ex. Test01 should Add System Potable Water Cold
        for (let j in nameOfFailedItStatementsArray) {

            namesToRerun = 'it\\(\'\'' + nameOfFailedItStatementsArray[j].substring(0,6) + ':' + specFileName + ':fit(\'\'' + nameOfFailedItStatementsArray[j].substring(0,6) + '\r\n';

            fs2.appendFile(path, namesToRerun, function(error) {

                if (error) {
                    console.error("write error:  " + error.message);
                } else {
                    console.log("Successful Write to " + path);
                }; // end else

            }); // end fs.appendFile()

            // reset namesToRerun to blank for next loop so we have a clean record to start with
            namesToRerun = '';

        }; // end for loop
        
    }; // end retryHelperAddFailedSpecFileMultipleIts()

}; // end RetryHelper