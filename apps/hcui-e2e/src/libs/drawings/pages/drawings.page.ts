import{browser, by, element, $, $$, protractor } from 'protractor';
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
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));

    enterTextInSearchBox(sendEnterKey,text): any {
        this.searchBox.click();
        this.searchBox.clear();
        if(sendEnterKey==='YES'){
            this.searchBox.sendKeys(text + protractor.Key.ENTER);
        }else{
            this.searchBox.sendKeys(text);
        }
    }

    getDisplayedDrawingNames(): any {
        let displayedDrawingNamesFinal : string [] = [];
        displayedDrawingNamesFinal = this.getNumberOfDrawingsInTheList().then((noOfDrawings)=>{
            const displayedDrawingNames : string [] = [];
            for(let i=0; i<=noOfDrawings-1; i++){
                this.checkIfRowIsDisplayed(i).then((result)=>{
                    if(result===true){
                        displayedDrawingNames.push(this.getDrawingName(i).then((drawingName)=>{
                            return drawingName
                        })
                        );
                    }
                })
            }
            return displayedDrawingNames;
        })  
        return displayedDrawingNamesFinal;
    }

    getDisplayedDrawingsNumber(): any{
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings)=>{
            let noOfDrawingsDisplayed = 0;
            for(let i=0; i<=noOfDrawings-1; i++){
                if(this.checkIfRowIsDisplayed(i)){
                    noOfDrawingsDisplayed = noOfDrawingsDisplayed+1;
                }else{
                    noOfDrawings = noOfDrawings;
                }
            }
            return noOfDrawingsDisplayed;
        })
    }
      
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
                return parseFloat(uploadDateTime.slice(11,16));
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

    checkIfRowIsDisplayed(rowNumber):any {
        return this.drawingList.element(by.id('drawing-name_'+rowNumber)).isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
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
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        this.getNumberOfDrawingsInTheList().then((count)=>{
            const rowNumber = count-1;
            browserWaitHelperUtil.browserWaitUntilElementIsClickable(this.drawingList.element(by.id('drawing-thumbnail_'+rowNumber)),250000);
        })         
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
        const nowDateTime = new Date();
        const currentDate = dateFormat(nowDateTime, "yyyy/mm/dd"); 
        return currentDate;
    }

    getCurrentTime() {
        const nowDateTime = new Date();
        const currentTime = dateFormat(nowDateTime, "HH:mm");
        return parseFloat(currentTime);
    }

    verifyUploadTime(rowNumber): any {
        return this.getDrawingUploadTime(rowNumber).then((uploadTime)=>{            
            if((this.getCurrentTime()-uploadTime) <= 0.05){
                return true;
            }else{
                return false;
            }
        })
    }
}

