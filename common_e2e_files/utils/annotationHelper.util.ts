import { browser, by, element, protractor, WebElement } from 'protractor/built';
import { ILocation } from 'selenium-webdriver';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';

export class AnnotationHelper {
  endRunButton = element(by.id('btnEndRun'));
  annotationCanvas = element(by.id('canvasContainer'));
  resultSearchPrimaryAutoCountSidePanel = element.all(by.css("#autoCountSlider .dx-accordion-item-title"));


  static timeout = 60000;

  public async clickAndDragMouseFromOneLocationToAnother(xStart, xEnd, yStart, yEnd): Promise<any> {
    // first move the mouse to the start = mouseMove
    // then click down on the mouse = mouseDown
    // then move the mouse to the end location = mouseMove
    // then release the mouse button = mouseUp
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xStart,
        y: yStart,
      })
      .perform()
      .then(() =>
        browser
          .actions()
          .mouseDown(protractor.Button.LEFT)
          .mouseMove(this.annotationCanvas, {
            x: xEnd,
            y: yEnd,
          })
          .perform()
          .then(() => browser.actions().mouseUp(protractor.Button.LEFT).perform())
      );
  }

  public async moveMouseToXYCoordsClick(xCoords: Array<number>, yCoords: Array<number>): Promise<any> {
    for (let i = 0; i < xCoords.length; i++) {
      await browser
        .actions()
        .mouseMove(this.annotationCanvas, {
          x: xCoords[i],
          y: yCoords[i],
        })
        .click()
        .perform();
    }
  }

  public async endRun(): Promise<any> {
    await browser.actions().sendKeys(protractor.Key.ENTER).perform();
  }

  public async rightClick(): Promise<any> {
    await browser.actions().click(protractor.Button.RIGHT).perform();
  }

  public async clickEndRunButton(): Promise<any> {
    const browserWaitHelper = new BrowserWaitHelper();
    await browserWaitHelper.browserWaitUntilPresenceOf(AnnotationHelper.timeout, this.endRunButton);

    await this.endRunButton.click();
  }

  public async moveMouseToXYCoordsLeftClick(xCoords: Array<number>, yCoords: Array<number>): Promise<any> {
    for (let i = 0; i < xCoords.length; i++) {
      await browser
        .actions()
        .mouseMove(this.annotationCanvas, {
          x: xCoords[i],
          y: yCoords[i],
        })
        .perform()
        .then(() => browser.actions().click(protractor.Button.LEFT).perform());
    }
  }

  public async moveMouseToXYCoordRightClick(): Promise<any> {
    // NOTE: these are the same x and y coordinates as used to create the line annotation
    // X end coordinates for the line that was drawn
    let xEnd = 500;

    // Y end coordinates for the line that was drawn
    let yEnd = 150;

    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xEnd,
        y: yEnd,
      })
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async moveMouseToSpecificXYCoordRightClick(xCoord, yCoord): Promise<any> {
    const browserWaitHelper = new BrowserWaitHelper();
    await browserWaitHelper.browserWaitUntilPresenceOf(AnnotationHelper.timeout, this.annotationCanvas);

    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .perform()
      .then(() => browser.actions().click(protractor.Button.RIGHT).perform());
  }

  public async moveMouseToStartPositionClickMoveToEndPositionClick(xStart, xEnd, yStart, yEnd): Promise<any> {
    // move mouse to start position
    // click to set the start position
    // move the mouse to the end position
    // click to set the end
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xStart,
        y: yStart,
      })
      .click(protractor.Button.LEFT)
      .mouseMove(this.annotationCanvas, {
        x: xEnd,
        y: yEnd,
      })
      .click(protractor.Button.LEFT)
      .perform();
  }

  public async moveMouseToStartPositionClickAddNote(xPosition, yPosition, note): Promise<any> {
    // this places the note on the canvas
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xPosition,
        y: yPosition,
      })
      .click(protractor.Button.LEFT)
      .perform();

    // need slight delay so it will not out run itself
    await browser.sleep(100);

    // need to double click in the note to add text later
    await browser.actions().doubleClick(protractor.Button.LEFT).perform();

    // need slight delay so it will not out run itself
    await browser.sleep(100);

    // click and add the note text
    await browser.actions().click(protractor.Button.LEFT).sendKeys(note).perform();

    // need slight delay so it will not out run itself
    await browser.sleep(100);

    // additional click on the canvas so the text will be saved in the note
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xPosition,
        y: yPosition + 200,
      })
      .click(protractor.Button.LEFT)
      .perform();
  }

  public async moveMouse(element): Promise<any> {
    await browser.actions().mouseMove(element).perform();
  }

  public async moveMouseClick(element): Promise<any> {
    await browser.actions().mouseMove(element).click().perform();
  }

  public async mouseMoveToXYCoordClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .perform()
      .then(() => browser.actions().click().perform());
  }

  public async mouseMoveToXYCoord(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .perform();
  }

  public async moveMouseToXYCoordLeftClick(xCoord, yCoord): Promise<any> {
    this.moveMouseToElementXYCoordLeftClick(this.annotationCanvas, xCoord, yCoord);
  }

  public async moveMouseToXYCoordResultSearchSidePanelAutoCountLeftClick(primarySearchResultIndex, xCoord, yCoord): Promise<any> {
    this.moveMouseToElementXYCoordLeftClick(this.resultSearchPrimaryAutoCountSidePanel.get(primarySearchResultIndex), xCoord, yCoord);
  }

  public async moveMouseToElementXYCoordLeftClick(element: WebElement | ILocation, xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .mouseMove(element, {
        x: xCoord,
        y: yCoord,
      })
      .perform()
      .then(() => browser.actions().click(protractor.Button.LEFT).perform());
  }

  public async deleteAnnotationWithShiftDelete(x: number, y: number): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: x,
        y: y,
      })
      .perform().then(() => browser.actions()
      .click()
      .keyDown(protractor.Key.SHIFT)
      .sendKeys(protractor.Key.DELETE)
      .perform());

    await browser.actions().keyUp(protractor.Key.SHIFT).perform();
  }

  public async deleteAnnotationWithDeleteKey(x: number, y: number): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: x,
        y: y,
      })
      .perform().then(() => browser.actions()
      .click()
      .sendKeys(protractor.Key.DELETE)
      .perform());
  }

  public async clickAndDragMouseFromOneLocationToAnotherSearchCanvas(
    xStart,
    xEnd,
    yStart,
    yEnd,
    area1,
    area2
  ): Promise<any> {
    // first move the mouse to the start = mouseMove
    // then click down on the mouse = mouseDown
    // then move the mouse to the end location = mouseMove
    // then release the mouse button = mouseUp
    await browser
      .actions()
      .mouseMove(area1, {
        x: xStart,
        y: yStart,
      })
      .mouseDown(protractor.Button.LEFT)
      .mouseMove(area2, {
        x: xEnd,
        y: yEnd,
      })
      .mouseUp(protractor.Button.LEFT)
      .perform();
  }

  public async holdDownShiftKey(): Promise<any> {
    await browser.actions().sendKeys(protractor.Key.SHIFT).perform();
  }

  public async holdDownShiftKeyClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .sendKeys(protractor.Key.SHIFT)
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .click()
      .perform();
  }

  public async pressSpacebar(): Promise<any> {
    await browser.actions().sendKeys(protractor.Key.SPACE).perform();
  }

  public async pressSpacebarClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .sendKeys(protractor.Key.SPACE)
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .click()
      .perform();
  }

  public async keyDownAltMoveMouseXYCoordClickKeyUpAlt(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .keyDown(protractor.Key.ALT)
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .click()
      .keyUp(protractor.Key.ALT)
      .perform();
  }

  public async refreshScreen(): Promise<any> {
    await browser.refresh();
  }

  public async moveMouseToElementClick(element, rowNumber): Promise<any> {
    await browser
      .actions()
      .mouseMove(element.get(rowNumber))
      //.click()
      .perform();
  }

  public async MoveMouseToXYCoordDoubleLeftClick(xCoord, yCoord) {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .perform()
      .then(() => browser.actions().doubleClick(protractor.Button.LEFT).perform());
  }

  public async selectAll() {
    await browser.actions().keyDown(protractor.Key.CONTROL).sendKeys('a').perform();
  }

  public async SendBackSpaceKey() {
    await browser.actions().sendKeys(protractor.Key.DELETE).perform();
  }

  public async SelectAllDelete() {
    await browser
      .actions()
      .keyDown(protractor.Key.CONTROL)
      .sendKeys('a')
      .sendKeys(protractor.Key.DELETE)
      .keyUp(protractor.Key.CONTROL)
      .perform();
  }

  public async moveMouseToXYCoordsControlLeftClick(xCoords: Array<number>, yCoords: Array<number>): Promise<any> {
    await browser.actions().keyDown(protractor.Key.CONTROL).perform();
    
    for (let i = 0; i < xCoords.length; i++) {
      await browser
        .actions()
        .mouseMove(this.annotationCanvas, {
          x: xCoords[i],
          y: yCoords[i],
        })
        .perform()
        .then(() => browser.actions().click(protractor.Button.LEFT).perform());
    }

    await browser.actions().keyUp(protractor.Key.CONTROL).perform();
  }

  public async SendDeleteKey() {
    await browser.actions().sendKeys(protractor.Key.DELETE).perform();
  }

  public async MoveToLocationShiftClick(xCoord, yCoord) {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord,
      })
      .perform().then(() => browser.actions()
      .keyDown(protractor.Key.SHIFT)
      .click()
      .perform());

    await browser.actions().keyUp(protractor.Key.SHIFT).perform();
  }
  
} // end AnnotationHelper
