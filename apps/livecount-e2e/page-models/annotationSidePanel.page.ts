import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class AnnotationSidePanelPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  annotationSidePanelHeader = element(by.xpath("//div[@class='side-panel side-panel-right open']/div[@class='panel-content']"))
  //annotationSidePanelHeader = element(by.css('[".annotation-title"]'))
  annotationSidePanelHeader2 = element(by.css('[class="side-panel side-panel-right open"]'))

  public async GetTextAnnotationSidePanelHeader() {
    await console.log('HERE 66 !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! ');
    // await this.EventHandler.GetElementValue(this.annotationSidePanelHeader);
    await browser.sleep(3000);
    const test = await this.EventHandler.GetElementText(this.annotationSidePanelHeader);
    const test2 = await this.EventHandler.GetElementAttribute(this.annotationSidePanelHeader, 'title');
    await console.log('HERE 77 !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! ', test, test2)
   //return await this.EventHandler.GetElementText(this.annotationSidePanelHeader);
   return test
  };

  public async GetTextAnnotationSidePanelHeader2() {
    await this.EventHandler.GetElementText(this.annotationSidePanelHeader);
  };

  public async GetTextAnnotationSidePanelHeader3() {
    await this.EventHandler.GetElementAttribute(this.annotationSidePanelHeader, 'title');
  };



} // end AnnotationSidePanelPage
