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

    public async CopyPasteAtLocationShortcutKey(ClickType, xCopy, yCopy, ShortcutKey) {
      switch (ClickType) {
        case 'SingleClick':
          await this.AnnotationHelper.moveMouseToXYCoordLeftClick(xCopy, yCopy);
          break;
        case 'DoubleClick':
          await this.AnnotationHelper.MoveMouseToXYCoordDoubleLeftClick(xCopy, yCopy);
          break;
        default:
          console.log('ClickType is invalid !!!' + ClickType);
      }
        await this.CopyPasteControlShortcutKey(ShortcutKey);
    };
    
} // end CopyPasteHelper
