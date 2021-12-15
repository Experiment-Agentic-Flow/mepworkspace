import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class AnnotationSidePanelPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  annotationSidePanelHeader = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[class="title"]'));
  annotationStyleHeader = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[id="style-title"]'));
  annotationLayerHeader = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[id="layer-title"]'));
  annotationPropertiesHeader = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[id="annotation-title"]'));
  annotationPropertiesDetailsType = element(by.className('annotation-type')).element(by.css('div.row > div > span'));
  annotationPropertiesDetailsUser = element(by.id('annotation-content')).element(by.css('div:nth-of-type(2) > .annotation-detail-value'));
  annotationPropertiesDetailsNameWorkspace = element(by.id('updateWorkspaceNameInput'));
  annotationPropertiesDetailsScaleWorkspace = element(by.id('updateWorkspaceScaleInput')).element(by.css('div div:nth-of-type(2)'));
  annotationPropertiesDetailsTotalLengthAndCount = element(by.id('annotation-content')).element(by.css('div:nth-child(3) > span'));
  closeAnnotationSidePanel = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[class="ticons ticons-content_close"]'));
  annotationSidePanelQuantiyByIndex = element.all(by.css('[class="annotation-detail-value"]'));
  annotationSidePanelStyleDropdown = element(by.id('style-section')).element(by.id('style-selector'));
  annotationSidePanelLayerDropdown = element(by.id('layer-section')).element(by.id('layer-selector'));
  CheckboxIncludeInCount = element(by.id('annotation-content')).element(by.css('div.row > div.annotation-details.col > input'));

  public async GetTextAnnotationSidePanelHeader() {
    return await this.EventHandler.GetElementText(this.annotationSidePanelHeader);
  };

  public async GetTextAnnotationStyleHeader() {
    return await this.EventHandler.GetElementText(this.annotationStyleHeader);
  };

  public async GetTextAnnotationLayerHeader() {
    return await this.EventHandler.GetElementText(this.annotationLayerHeader);
  };

  public async GetTextAnnotationPropertiesHeader() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesHeader);
  };

  public async GetTextAnnotationPropertiesDetailsType() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsType);
  };

  public async GetTextAnnotationPropertiesDetailsUser() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsUser);
  };

  public async GetValueAnnotationPropertiesDetailsName() {
    return await this.EventHandler.GetElementValue(this.annotationPropertiesDetailsNameWorkspace);
  };

  public async GetTextAnnotationPropertiesDetailsScale() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsScaleWorkspace);
  };

  public async GetTextAnnotationPropertiesDetailsTotalLengthAndCount() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsTotalLengthAndCount);
  };

  public async ClickCloseAnnotationSidePanel() {
    return await this.EventHandler.Click(this.closeAnnotationSidePanel);
  };

  public async GetTextAnnotationSidePanelQuantiyByIndex(index) {
    return await this.EventHandler.GetElementText(this.annotationSidePanelQuantiyByIndex.get(index));
  };

  public async GetTextAnnotationSidePanelStyleDropdown() {
    return await this.EventHandler.GetElementText(this.annotationSidePanelStyleDropdown);
  };

  public async GetTextAnnotationSidePaneLayerDropdown() {
    return await this.EventHandler.GetElementText(this.annotationSidePanelLayerDropdown);
  };

  public async ClickCheckboxIncludeInCount() {
    await this.EventHandler.Click(this.CheckboxIncludeInCount);
  }
  
} // end AnnotationSidePanelPage
