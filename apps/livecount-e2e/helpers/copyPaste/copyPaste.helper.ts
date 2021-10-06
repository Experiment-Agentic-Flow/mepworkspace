import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';


export class CopyPasteHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
  }
    AnnotationHelper: AnnotationHelper;

  public async CopyPasteControlShortcutKey(ShortcutKey) {
        await browser.actions()
            .keyDown(protractor.Key.CONTROL)
            .sendKeys(ShortcutKey)
            .perform();
        browser.actions()
            .perform().then(() => browser.actions()
            .keyUp(protractor.Key.CONTROL)
            .perform());
    };

    public async CopyPasteAtLocationShortcutKey(xCopy, yCopy, ShortcutKey) {
        await this.AnnotationHelper.moveMouseToXYCoordLeftClick(xCopy, yCopy);
        await this.CopyPasteControlShortcutKey(ShortcutKey);
    };
    
} // end CopyPasteHelper
