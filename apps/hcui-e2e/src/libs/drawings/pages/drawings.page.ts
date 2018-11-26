import{browser, by, element, ElementFinder, promise} from 'protractor';
import { BrowserWaitHelperUtil } from '../utils/browser-wait-helper.util';
const path = require('path');
const dateFormat = require('dateformat');

export class DrawingsPage{
    nextSelectSystemsButton = browser.element(by.id('btnSelectSystems'));
    previewPopup = browser.element(by.id('preview-popup'));
    previewLoading = browser.element(by.id('preview-loading'));
    previewImageThumbnail = browser.element(by.id('thumbnail-image'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));
    drawingList = browser.element(by.id('drawing-list'));
    allDrawingsInTheDrawingList = this.drawingList.all(by.className('dx-item dx-list-item'));
      
    getNumberOfDrawingsInTheList() : any {
        return this.allDrawingsInTheDrawingList.count();
    }

    getDrawingName(rowNumber): any {
        return this.drawingList.element(by.id('drawing-name_'+rowNumber)).getText();
    }

    getDrawingUploadDate(rowNumber): any {
        return this.drawingList.element(by.id('drawing-upload-date_'+rowNumber)).getText().then((uploadDateTime)=>{
                return uploadDateTime.slice(0,10);
        });
    }

    getDrawingUploadTime(rowNumber): any {
        return this.drawingList.element(by.id('drawing-upload-date_'+rowNumber)).getText().then((uploadDateTime)=>{
                return uploadDateTime.slice(11,16);
        });
    }

    getDrawingScale(rowNumber): any {
        return this.drawingList.element(by.id('drawing-scale_'+rowNumber)).getText();
    }

    getPreviewImageTitle(): any {
        return this.previewPopup.getAttribute('ng-reflect-title');
    }
    
    checkIfButtonIsClickable(): any {
        return this.nextSelectSystemsButton.click().then(()=>{
            return true;
        },()=>{
            return false;
        }
        )
    }

    clickPreviewImage(rowNumber): any {
        browser.actions().mouseMove(this.drawingList);
        this.drawingList.element(by.id('drawing-thumbnail_'+rowNumber)).click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilInvisibilityOf(this.previewLoading,100000);
    }

    closePreviewImage(): any {
        this.previewImageCloseButton.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilInvisibilityOf(this.previewPopup,100000);
    }

    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }

    uploadMultipleFiles(...fileNames){
        fileNames.forEach((fileName)=>{
            this.uploadSingleFile(fileName);
        });
    }

    uploadSingleFile(fileName) : any {
        const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const fileToUpload = pathToDrawings + fileName;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);

        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.allDrawingsInTheDrawingList.last(),250000);     
    }

    getCurrentDate(): any {
        const nowDate = new Date();
        const currentDate = dateFormat(nowDate, "yyyy/mm/dd"); 
        return currentDate;
    }

    getCurrentTime() {
        const nowDate = new Date();
        const currentTime = dateFormat(nowDate, "HH:mm");
        return currentTime;
    }

    /*verifyUploadTime(rowNumber): any {
        return this.getDrawingUploadTime(rowNumber).then((uploadTime)=>{
            const nowDateTime = new Date();
            const nowDateTimeMinus5Mins = nowDateTime.setMinutes(nowDateTime.getMinutes()-5);
            const nowTimeMinus5Mins = dateFormat(nowDateTimeMinus5Mins, "HH:mm");

            if(this.getMinutesBetweenDates(nowDateTime.))

            if((uploadTime-nowTimeMinus5Mins)>=0){
                console.log("if " + uploadTime + " and " + nowTimeMinus5Mins);
                return true;
            }else{
                console.log("else " + uploadTime + " and " + nowTimeMinus5Mins);
                return false;
            }
        })
    }*/

    getMinutesBetweenDates(startDate, endDate) {
        const diff = endDate.getTime() - startDate.getTime();
        return (diff / 60000);
    }
}

