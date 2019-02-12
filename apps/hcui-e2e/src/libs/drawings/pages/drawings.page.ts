import { browser, by, protractor } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { BusyIndicatorPage } from '../../common/pages/busy-indicator.page';
import { DeleteDrawingPopUpPage } from './delete-drawing-pop-up.page';
import { PreviewImagePopUpPage } from './preview-image-pop-up.page';

export class DrawingsPage {
    drawingList = browser.element(by.id('drawing-list'));
    allDrawingsInTheDrawingList = this.drawingList.all(by.className('dx-item dx-list-item'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));
    allDrawings = this.drawingList.all(by.css('[id*="drawing_"]'));
    selectSystemsButton = browser.element(by.id('select-systems-button'));
    fileUploader = browser.element(by.className('dx-fileuploader-file-container'));
    uploadSelectedFilesInput = browser.element(by.css('input[type="file"]'));
    browseFilesButton = browser.element(by.cssContainingText('span.dx-button-text','Browse files'));
    disabledListItem = this.drawingList.element(by.className('dx-state-disabled dx-item dx-list-item'));
    allReorderDrawingIcons = browser.element.all(by.className('dx-list-reorder-handle'));
    clearSearchDrawingFilterButton = this.drawingList.element(by.className('dx-icon dx-icon-clear'));
    
    getDrawingRowElement(rowNumber): any { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getDrawingThumbnailElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('img[data-test="drawing-thumbnail"]')); };
    getDrawingNameElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingScaleElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-scale"]')) }
    getDrawingUploadDateTimeElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-upload-date"]')); }
    getEditDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-begin-edit-button"]')); };
    getEditDrawingNameInputBoxElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('input[data-test="drawing-name-input"]')); };
    getDeleteDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-delete-button"]')); };
    getDrawingConvertingIndicatorElement(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-converting-indicator"]')); };
    getBlankDrawingNameErrorMessageElement(rowNumber) {return this.getDrawingRowElement(rowNumber).element(by.className('text-danger')); }

    getTextDisplayedInDrawingNameInputBox(rowNumber) : any {
       return this.getEditDrawingNameInputBoxElement(rowNumber).getAttribute('value'); 
    }

    sendBackspaceInDrawingNameInputBox(rowNumber) : any {
        this.getTextDisplayedInDrawingNameInputBox(rowNumber).then((enteredText)=>{
            for(let i=0; i<enteredText.length; i++){            
                this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.BACK_SPACE);
            }
        })        
    }

    getBlankDrawingNameErrorMessageText(rowNumber) : any {
        return this.getBlankDrawingNameErrorMessageElement(rowNumber).getText();
    }

    isBlankDrawingErrorMessageDisplayed(rowNumber) : any {
        return this.getBlankDrawingNameErrorMessageElement(rowNumber).isDisplayed().then(()=>{
            return true;
        }, ()=>{
            return false;
        })
    }

    isEditDrawingIconClickable(rowNumber): any {
        return this.getEditDrawingButtonElement(rowNumber).click().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    isDeleteDrawingIconClickable(rowNumber) : any {
        const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
        return this.getDeleteDrawingButtonElement(rowNumber).click().then(()=>{
            deleteDrawingPopUpPage.clickNoOnDeleteDrawingDialogue();
            return true;
        },()=>{
            return false;
        })
    }

    isDrawingThumbnailClickable(rowNumber) : any {
        const previewImagePopUpPage = new PreviewImagePopUpPage();
        const busyIndicatorPage = new BusyIndicatorPage();
        return this.getDrawingThumbnailElement(rowNumber).click().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
    
    dragAndDropFromTo(sourceRowNo, destinationRowNo): any {
        browser.actions().dragAndDrop(this.allReorderDrawingIcons.get(sourceRowNo), this.allReorderDrawingIcons.get(destinationRowNo)).perform();
    }
    
    getNumberOfDisplayedReorderDrawingIcons() : any {
        return this.allReorderDrawingIcons.count();
    }
    
    isBusyIndicatorDisplayedOnDrawingsPage(): any {
      const busyIndicatorPage = new BusyIndicatorPage();
      return busyIndicatorPage.isBusyIndicatorDisplayed();
    }
  
    clickClearSearchDrawingFilterButton() : any {
        this.clearSearchDrawingFilterButton.click();
    }

    clickBackToEstimatesButton() : any {
        const secondaryNavigationPage = new SecondaryNavigationPage();
        secondaryNavigationPage.clickEstimateLink();
    }

    clickDrawingName(rowNumber): any {
        this.getDrawingNameElement(rowNumber).click();
        browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    getDrawingName(rowNumber): any {
        return this.getDrawingNameElement(rowNumber).getText();
    };

    clickEditDrawingButton(rowNumber): any {
        this.getEditDrawingButtonElement(rowNumber).click();
        browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    } 
    
    isEditDrawingInputBoxDisplayed(rowNumber) {
        return this.getEditDrawingNameInputBoxElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }    

    getTextFromEditDrawingNameBox(rowNumber) : any {
        return this.getEditDrawingNameInputBoxElement(rowNumber).getAttribute('ng-reflect-model');
    }

    clearDrawingNameInEditDrawingBox(rowNumber) : any {
        this.getEditDrawingNameInputBoxElement(rowNumber).click();
        this.getEditDrawingNameInputBoxElement(rowNumber).clear();
    }

    enterNewDrawingName(rowNumber, newDrawingName): any {
        this.getEditDrawingNameInputBoxElement(rowNumber).click();
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(newDrawingName);
    }

    commitEditUsingEnterKey(rowNumber): any {
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ENTER);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    cancelEditUsingEscapeKey(rowNumber): any {
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ESCAPE);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    getDrawingScale(rowNumber): any {
        return this.getDrawingScaleElement(rowNumber).getText();
    }

    getDrawingUploadDate(rowNumber): any {
        return this.getDrawingUploadDateTimeElement(rowNumber).getText().then((uploadDateTime) => {
            return uploadDateTime.slice(0, 10);
        });
    }

    getDrawingUploadTime(rowNumber): any {
        return this.getDrawingUploadDateTimeElement(rowNumber).getText().then((uploadDateTime) => {
            return parseFloat(uploadDateTime.slice(11, 16));
        });
    }      
    
    isDisabledListItemDisplyed() : any {
        return this.disabledListItem.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    isDrawingRowDisplayed(rowNumber): any {
        return this.getDrawingRowElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }   

    isDrawingConvertingIndicatorDisplayed(rowNumber) : any {
        if(this.getDrawingConvertingIndicatorElement(rowNumber).isDisplayed()) return true;
        else return false
    }    

    clickDeleteDrawingButton(rowNumber): any {
        this.getDeleteDrawingButtonElement(rowNumber).click();
    }

    clearSearchBox() {
        this.searchBox.click();
        this.searchBox.clear();
    }           

    enterTextInSearchBox(text, sendEnterKey: boolean = false): any {
        this.searchBox.click();
 
        if (sendEnterKey) {
            this.searchBox.sendKeys(text + protractor.Key.ENTER);
        } else {
            this.searchBox.sendKeys(text);
        }
    }

    getNumberOfDrawingsInTheList(): any {
        return this.allDrawings.count();
    }

    getAllDrawingNames(): Promise<string[]> {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            const drawingNames: string[] = [];
            for (let i = 0; i <= noOfDrawings - 1; i++) {
                this.getDrawingName(i).then((drawingName) => {
                    drawingNames.push(drawingName);
                });
            }
            return drawingNames;
        })
    }

    getDisplayedDrawingNames() : any {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            const drawingNames: string[] = []; 
            for (let i = 0; i <= noOfDrawings; i++) {                
                this.isDrawingRowDisplayed(i).then((rowIsDisplayed)=>{                                       
                    if(rowIsDisplayed === true){
                        this.getDrawingName(i).then((drawingName)=>{
                            drawingNames.push(drawingName);
                        })    
                    }                 
                }) 
            }
            return drawingNames;
        })
    }  

    getDisplayedDrawingsNumber(): any {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            let noOfDrawingsDisplayed = 0;
            for (let i = 0; i <= noOfDrawings - 1; i++) {
                if (this.isDrawingRowDisplayed(i)) {
                    noOfDrawingsDisplayed = noOfDrawingsDisplayed + 1;
                }
            }
            return noOfDrawingsDisplayed;
        });
    }

    clickSelectSystemButton() {
        return this.selectSystemsButton.click().then(() => {
            return true;
        }, () => {
            return false;
        });
    }   

    clickDrawingThumbnail(rowNumber): any {
        browser.actions().mouseMove(this.drawingList);
        this.getDrawingThumbnailElement(rowNumber).click();
    } 
}

