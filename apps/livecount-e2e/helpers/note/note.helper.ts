import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { EventHandler } from '../../../hcui-e2e/common/handlers/event-handler';

export class NoteHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.EventHandler = new EventHandler();
  }
  AnnotationHelper: AnnotationHelper;
  EventHandler : EventHandler

  public async SelectNoteUpdateNoteText(xCoord, yCoord, noteText) {
    await this.AnnotationHelper.MoveMouseToXYCoordDoubleLeftClick(xCoord, yCoord);
    await browser.sleep(500);
    await this.AnnotationHelper.SelectAllDelete();
    await this.EventHandler.sendKeys(noteText);
    await browser.sleep(500);
    await this.AnnotationHelper.moveMouseToXYCoordLeftClick(85 , 85);
  };

} // end NoteHelper
