import { browser, by, element } from 'protractor/built';
import { protractor } from 'protractor/built/ptor';

export class AnnotationHelper {
  endRunButton = element(by.id('btnEndRun'));
  annotationCanvas = element(by.css('[class="canvas-container"]'));

  public async MoveMouseToXYCoordLeftClick(xStart, xEnd, yStart, yEnd) {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xStart,
        y: yStart
      })
      .perform()
      .then(() =>
        browser
          .actions()
          .click(protractor.Button.LEFT)
          .mouseMove(this.annotationCanvas, {
            x: xEnd,
            y: yEnd
          })
          .perform()
          .then(() =>
            browser
              .actions()
              .click(protractor.Button.LEFT)
              .perform()
          )
      );
  }

  public async MoveMouseToXYCoordLeftClick2(xcoord, yCoord) {
    await browser
      .actions()
      .mouseMove(this.annotationCanvas, {
        x: xcoord,
        y: yCoord
      })
      .perform()
      .then(() =>
        browser
          .actions()
          .click()
          .perform()
      );
  }

  public async MoveMouseToXYCoordsArrayClick(xCoordsArray, yCoordsArray) {
    for (let i = 0; i < xCoordsArray.length; i++) {
      await browser
        .actions()
        .mouseMove(this.annotationCanvas, {
          x: xCoordsArray[i],
          y: yCoordsArray[i]
        })
        .perform()
        .then(() =>
          browser
            .actions()
            .click()
            .perform()
        );
    }
  }

  public async moveMouseToXYCoordsClick(xCoords: Array<number>, yCoords: Array<number>): Promise<any> {
    for (let i = 0; i < xCoords.length; i++) {
      await browser
        .actions()
        .mouseMove(this.annotationCanvas, {
          x: xCoords[i],
          y: yCoords[i]
        })
        .perform()
        .then(() =>
          browser
            .actions()
            .click()
            .perform()
        );
    }
  }
} // end AnnotationHelper
