import { browser, by, protractor } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';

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

    getDrawingRowElement(rowNumber): any { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getDrawingThumbnailElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('img[data-test="drawing-thumbnail"]')); };
    getDrawingNameElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingScaleElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-scale"]')) }
    getDrawingUploadDateTimeElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-upload-date"]')); }
    getEditDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-begin-edit-button"]')); };
    getEditDrawingNameInputBoxElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('input[data-test="drawing-name-input"]')); };
    getAcceptEditButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-accept-edit-button"]')); };
    getCancelEditButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-cancel-edit-button"]')); };
    getDeleteDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-delete-button"]')); };
    getDrawingConvertingIndicatorElement(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-converting-indicator"]')); };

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

    isAcceptEditButtonDisplayed(rowNumber): any {
        return this.getAcceptEditButtonElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    isCancelEditButtonDisplayed(rowNumber): any {
        return this.getCancelEditButtonElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    } 

    enterNewDrawingName(rowNumber, newDrawingName): any {
        this.getEditDrawingNameInputBoxElement(rowNumber).click();
        this.getEditDrawingNameInputBoxElement(rowNumber).clear();
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(newDrawingName);
    }

    commitEditUingAcceptEditButton(rowNumber): any {
        this.getAcceptEditButtonElement(rowNumber).click();
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    commitEditUsingEnterKey(rowNumber): any {
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ENTER);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    cancelEditUsingEscapeKey(rowNumber): any {
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ESCAPE);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    cancelEditUsingCancelEditButton(rowNumber): any {
        this.getCancelEditButtonElement(rowNumber).click();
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

    enterTextInSearchBox(text, sendEnterKey: boolean = false): any {
        this.searchBox.click();
        this.searchBox.clear();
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

