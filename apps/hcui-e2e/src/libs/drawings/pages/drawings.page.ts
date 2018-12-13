import { browser, by, element, protractor } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
const path = require('path');

export class DrawingsPage {
    nextSelectSystemsButton = browser.element(by.id('btnSelectSystems'));
    previewPopup = browser.element(by.id('preview-popup'));
    previewLoading = browser.element(by.id('preview-loading'));
    previewImageThumbnail = browser.element(by.id('thumbnail-image'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));
    drawingList = browser.element(by.id('drawing-list'));
    allDrawings = this.drawingList.all(by.css('[id*="drawing_"]'));
    allDrawingsInTheDrawingList = this.drawingList.all(by.className('dx-item dx-list-item'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));
    deleteDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Yes'));
    noButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'No'));

    getDrawingRowElement(rowNumber): any { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getThumbnailElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('img[data-test="thumbnail"]')); };
    getDrawingNameElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingScaleElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-scale"]')) }
    getDrawingUploadDateTimeElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-upload-date"]')); }
    getEditDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-begin-edit-button"]')); };
    getEditDrawingNameInputBoxElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('input[data-test="drawing-name-input"]')); };
    getAcceptEditButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-accept-edit-button"]')); };
    getCancelEditButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-cancel-edit-button"]')); };
    getDeleteDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-delete-button"]')); };

    getPreviewImageTitle(): any { return this.previewPopup.getAttribute('ng-reflect-title'); };

    getDrawingName(rowNumber): any {
        return this.getDrawingNameElement(rowNumber).getText();
    };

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

    clickDrawingName(rowNumber): any {
        this.getDrawingName(rowNumber).click();
        browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    verifyAcceptEditButtonIsDisplayed(rowNumber): any {
        return this.getAcceptEditButtonElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    verifyCancelEditButtonIsDisplayed(rowNumber): any {
        return this.getCancelEditButtonElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    verifyEditDrawingInputBoxIsDisplayed(rowNumber): any {
        return this.getEditDrawingNameInputBoxElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    clickDeleteDrawingButton(rowNumber): any {
        this.getDeleteDrawingButtonElement(rowNumber).click();
        browserWaitUntilVisibilityOf(this.deleteDrawingPopUp, 10000);
    }

    clickYesOnDeleteDrawingDialogue(): any {
        this.deleteDrawingPopUp.click();
        browser.actions().mouseMove(this.yesButtonOnDeleteDrawingDialogue).perform();
        this.yesButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }

    clickNoOnDeleteDrawingDialogue(): any {
        this.deleteDrawingPopUp.click();
        browser.actions().mouseMove(this.noButtonOnDeleteDrawingDialogue).perform();
        this.noButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }

    clickEditDrawingButton(rowNumber): any {
        this.getEditDrawingButtonElement(rowNumber).click();
        browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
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

    enterTextInSearchBox(sendEnterKey, text): any {
        this.searchBox.click();
        this.searchBox.clear();
        if (sendEnterKey === 'YES') {
            this.searchBox.sendKeys(text + protractor.Key.ENTER);
        } else {
            this.searchBox.sendKeys(text);
        }
    }

    getNumberOfDrawingsInTheList(): any {
        return this.allDrawings.count();
    }

    getAllDrawingNames(): any {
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
                this.checkIfRowIsDisplayed(i).then((rowIsDisplayed)=>{                                       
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
                if (this.checkIfRowIsDisplayed(i)) {
                    noOfDrawingsDisplayed = noOfDrawingsDisplayed + 1;
                } else {
                    noOfDrawings = noOfDrawings;
                }
            }
            return noOfDrawingsDisplayed;
        })
    }

    clickNextSelectSystemButton(): any {
        return this.nextSelectSystemsButton.click().then(() => {
            return true;
        }, () => {
            return false;
        }
        )
    }

    checkIfRowIsDisplayed(rowNumber): any {
        return this.getDrawingRowElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    getAllPreviewImageTitles(): any {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            const previewImageTitles: string[] = [];
            for (let i = 0; i <= noOfDrawings - 1; i++) {
                this.getThumbnailElement(i).click();
                browserWaitUntilInvisibilityOf(this.previewLoading, 20000);
                this.getPreviewImageTitle().then((previewImageTitle) => {
                    previewImageTitles.push(previewImageTitle);
                })
                this.closePreviewImage();
            }
            return previewImageTitles;
        })
    }

    clickPreviewImage(rowNumber): any {
        browser.actions().mouseMove(this.drawingList);
        this.getThumbnailElement(rowNumber).click();
        browserWaitUntilInvisibilityOf(this.previewLoading, 20000);
    }

    closePreviewImage(): any {
        this.previewImageCloseButton.click();
        browserWaitUntilInvisibilityOf(this.previewPopup, 1000);
    }

    uploadMultipleFiles(noOfFiles, ...fileNames) {
        const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const absolutePaths: string[] = [];
        fileNames.forEach((fileName) => {
            const fileToUpload = pathToDrawings + fileName;
            const absolutePath = path.resolve(__dirname, fileToUpload);
            absolutePaths.push(absolutePath);
        })

        let input = absolutePaths[0];
        for (let i = 1; i <= absolutePaths.length - 1; i++) {
            input = input + "\n" + absolutePaths[i]
        }

        element(by.css('input[type="file"]')).sendKeys(input);

        const rowNumber = noOfFiles - 1;
        browserWaitUntilElementIsClickable(this.getThumbnailElement(rowNumber), 2500000);
    }

    uploadFilesOneByOne(...fileNames): any {
        fileNames.forEach((fileName) => {
            const pathToDrawings = '../../../../test-data/pdf-drawings/';
            const fileToUpload = pathToDrawings + fileName;
            const absolutePath = path.resolve(__dirname, fileToUpload);
            element(by.css('input[type="file"]')).sendKeys(absolutePath);

            browserWaitUntilVisibilityOf(this.allDrawingsInTheDrawingList.last(), 15000);
        });

        this.getNumberOfDrawingsInTheList().then((count) => {
            const rowNumber = count - 1;
            browserWaitUntilElementIsClickable(this.getThumbnailElement(rowNumber), 15000);
        })
    }
}

