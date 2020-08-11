import { browser, ElementFinder, element, by, protractor } from 'protractor'
import { HomePage } from "../pageObjects/homepage"

const homePage = new HomePage();

export class CommonModules {

    //Method to wait for specific element in webpage
    waitForElement(ele): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.visibilityOf(ele), 60000);
    }
    //Method to wait for alert message
    waitForAlert(): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.alertIsPresent(), 2000);
    }
    //Method to scroll down
    pageScrollBottom(): any {
        browser.executeScript('window.scrollTo(0,document.documentElement.scrollHeight)');
    };
    //Method to scroll up
    pageScrollTop(): any {
        browser.executeScript('window.scrollTo(document.documentElement.scrollHeight,0)');
    };	
    //Method to handle delete popup message
    handleDeleteAlertMsg(alertMsg): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.alertIsPresent(), 2000);
        const alert = browser.switchTo().alert();
        alert.getText().then(function (txt) {
            expect(txt).toContain(alertMsg);
            alert.accept();
        });
    };

    //Method to check if alert presents
    isAlertPresent(): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.alertIsPresent()).then(function (flag) {
            console.log("Flag:" + flag);
            if (flag) {
                browser.switchTo().alert().then(function (alert) {
                    alert.accept();
                });
            }
        });
    }

}