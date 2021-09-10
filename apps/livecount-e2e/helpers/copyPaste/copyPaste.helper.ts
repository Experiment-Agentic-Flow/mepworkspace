import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';


export class CopyPasteHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
  }
    AnnotationHelper: AnnotationHelper;


  public async CopyControlShortcutKey(copyShortcutKey) {
        await browser.actions()
            .keyDown(protractor.Key.CONTROL)
            .sendKeys(copyShortcutKey)
            .perform();
        browser.actions()
            .perform().then(() => browser.actions()
            .keyUp(protractor.Key.CONTROL)
            .perform());
    };

    public async PasteControlShortcutKey(pasteShortcutKey) {
        await browser.actions()
            .keyDown(protractor.Key.CONTROL)
            .sendKeys(pasteShortcutKey)
            .perform();
        browser.actions()
            .perform().then(() => browser.actions()
            .keyUp(protractor.Key.CONTROL)
            .perform());
    };

    public async CopyAtLocationShortcutKey(xCopy, yCopy, copyShortcutKey) {
        await this.AnnotationHelper.moveMouseToXYCoordLeftClick(xCopy, yCopy);
        await this.CopyControlShortcutKey(copyShortcutKey);
    };

    public async PasteAtLocationShortcutKey(xPaste, yPaste, pasteShortcutKey) {
        await this.AnnotationHelper.moveMouseToXYCoordLeftClick(xPaste, yPaste);
        await this.PasteControlShortcutKey(pasteShortcutKey);
    };

} // end CopyPasteHelper
