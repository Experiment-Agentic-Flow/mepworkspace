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
} // end AnnotationHelper
