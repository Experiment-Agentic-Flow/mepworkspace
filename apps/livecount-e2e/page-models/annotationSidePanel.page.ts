import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class AnnotationSidePanelPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  annotationSidePanelHeader = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[class="title"]'));

  public async GetTextAnnotationSidePanelHeader() {
    return await this.EventHandler.GetElementText(this.annotationSidePanelHeader);
  };

} // end AnnotationSidePanelPage
