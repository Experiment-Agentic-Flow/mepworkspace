import { browser, by, element } from 'protractor/built';
import { protractor } from 'protractor/built/ptor';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export var _timeout = 10000;

export class AnnotationHelper {
  endRunButton = element(by.id('btnEndRun'));
  annotationCanvas = element(by.id('canvasContainer'));

  public async ClickAndDragMouseFromOneLocationToAnother(xStart, xEnd, yStart, yEnd): Promise<any> {
    // first move the mouse to the start = mouseMove
    // then click down on the mouse = mouseDown
    // then move the mouse to the end location = mouseMove
    // then release the mouse button = mouseUp
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xStart,
        y: yStart
      })
      .mouseDown(protractor.Button.LEFT)
      .mouseMove(this.annotationCanvas, {
        x: xEnd,
        y: yEnd
      })
      .mouseUp(protractor.Button.LEFT)
      .perform();
  }

  public async MoveMouseToXYCoordsClick(xCoords: Array<number>, yCoords: Array<number>): Promise<any> {
    for (let i = 0; i < xCoords.length; i++) {
      await browser
        .actions()
        .mouseMove(this.annotationCanvas, {
          x: xCoords[i],
          y: yCoords[i]
        })
        .click()
        .perform();
    }
  }

  public async EndRun(): Promise<any> {
    await browser
      .actions()
      .sendKeys(protractor.Key.ENTER)
      .perform();
  }

  public async RightClick(): Promise<any> {
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async ClickEndRunButton(): Promise<any> {
    const browserWaitHelper = new BrowserWaitHelper();
    await browserWaitHelper.BrowserWaitUntilPresenceOf(this.endRunButton);
    await this.endRunButton.click();
  }

  public async MoveMouseToXYCoordsLeftClick(xCoords: Array<number>, yCoords: Array<number>): Promise<any> {
    for (let i = 0; i < xCoords.length; i++) {
      await browser
        .actions()
        .mouseMove(this.annotationCanvas, {
          x: xCoords[i],
          y: yCoords[i]
        })
        .click(protractor.Button.LEFT)
        .perform();
    }
  }

  public async MoveMouseToXYCoordRightClick(): Promise<any> {
    // NOTE: these are the same x and y coordinates as used to create the line annotation
    // X end coordinates for the line that was drawn
    let xEnd = 500;

    // Y end coordinates for the line that was drawn
    let yEnd = 150;

    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xEnd,
        y: yEnd
      })
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async MoveMouseToSpecificXYCoordRightClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord
      })
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async MoveMouseToStartPositionClickMoveToEndPositionClick(xStart, xEnd, yStart, yEnd): Promise<any> {
    // move mouse to start position
    // click to set the start position
    // move the mouse to the end position
    // click to set the end
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xStart,
        y: yStart
      })
      .click(protractor.Button.LEFT)
      .mouseMove(this.annotationCanvas, {
        x: xEnd,
        y: yEnd
      })
      .click(protractor.Button.LEFT)
      .perform();
  }

  public async MoveMouseToStartPositionClickAddNote(xPosition, yPosition, note): Promise<any> {
    // this places the note on the canvas
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xPosition,
        y: yPosition
      })
      .click(protractor.Button.LEFT)
      .perform();

    // need slight delay so it will not out run itself
    await browser.sleep(100);

    // need to double click in the note to add text later
    await browser
      .actions()
      .doubleClick(protractor.Button.LEFT)
      .perform();

    // need slight delay so it will not out run itself
    await browser.sleep(100);

    // click and add the note text
    await browser
      .actions()
      .click(protractor.Button.LEFT)
      .sendKeys(note)
      .perform();

    // need slight delay so it will not out run itself
    await browser.sleep(100);

    // additional click on the canvas so the text will be saved in the note
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xPosition,
        y: yPosition + 200
      })
      .click(protractor.Button.LEFT)
      .perform();
  }

  public async MoveMouse(element): Promise<any> {
    await browser
      .actions()
      .mouseMove(element)
      .perform();
  }

  public async MoveMouseClick(element): Promise<any> {
    await browser
      .actions()
      .mouseMove(element)
      .click()
      .perform();
  }

  public async MouseMoveToXYCoordClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord
      })
      .click()
      .perform();
  }

  public async MouseMoveToXYCoord(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord
      })
      .perform();
  }

  public async MoveMouseToXYCoordLeftClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord
      })
      .click(protractor.Button.LEFT)
      .perform();
  }

  public async DeleteAnnotationWithShiftDelete(x: number, y: number): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: x,
        y: y
      })
      .click()
      .keyDown(protractor.Key.SHIFT)
      .sendKeys(protractor.Key.DELETE)
      .perform();

    await browser
      .actions()
      .keyUp(protractor.Key.SHIFT)
      .perform();
  }

  public async DeleteAnnotationWithDeleteKey(x: number, y: number): Promise<any> {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: x,
        y: y
      })
      .click()
      .sendKeys(protractor.Key.DELETE)
      .perform();
  }

  public async ClickAndDragMouseFromOneLocationToAnotherSearchCanvas(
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
        y: yStart
      })
      .mouseDown(protractor.Button.LEFT)
      .mouseMove(area2, {
        x: xEnd,
        y: yEnd
      })
      .mouseUp(protractor.Button.LEFT)
      .perform();
  }

  public async HoldDownShiftKey(): Promise<any> {
    await browser
      .actions()
      .sendKeys(protractor.Key.SHIFT)
      .perform();
  }

  public async HoldDownShiftKeyClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .sendKeys(protractor.Key.SHIFT)
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord
      })
      .click()
      .perform();
  }

  public async PressSpacebar(): Promise<any> {
    await browser
      .actions()
      .sendKeys(protractor.Key.SPACE)
      .perform();
  }

  public async PressSpacebarClick(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .sendKeys(protractor.Key.SPACE)
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord
      })
      .click()
      .perform();
  }

  public async KeyDownAltMoveMouseXYCoordClickKeyUpAlt(xCoord, yCoord): Promise<any> {
    await browser
      .actions()
      .keyDown(protractor.Key.ALT)
      .mouseMove(this.annotationCanvas, {
        x: xCoord,
        y: yCoord
      })
      .click()
      .keyUp(protractor.Key.ALT)
      .perform();
  }

  public async RefreshScreen(): Promise<any> {
    await browser.refresh();
  }

  public async MoveMouseToElementClick(element, rowNumber): Promise<any> {
    await browser
      .actions()
      .mouseMove(element.get(rowNumber))
      //.click()
      .perform();
  }
} // end AnnotationHelper
