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
  annotationPropertiesDetailsAnnotationType = element(by.id('annotation-content')).element(by.css('[class="annotation-type col"]'));
  annotationPropertiesDetailsAnnotationLengthCount = element(by.id('annotation-content')).element(by.css('[class="annotation-type col-4"]'));
  annotationPropertiesDetailsUserName = element(by.id('annotation-content')).element(by.css('div:nth-of-type(2) > .annotation-detail-value'));
  annotationPropertiesDetailsWorkspaceName = element(by.id('updateWorkspaceNameInput'));
  annotationPropertiesDetailsWorkspaceScale = element(by.id('updateWorkspaceScaleInput'));
  closeAnnotationSidePanel = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[class="ticons ticons-content_close"]'));
  annotationSidePanelQuantityByIndex = element.all(by.css('[class="annotation-detail-value"]'));
  annotationSidePanelStyleDropdown = element(by.id('style-section')).element(by.id('style-selector'));
  annotationSidePanelLayerDropdown = element(by.id('layer-section')).element(by.id('layer-selector'));
  checkboxIncludeInCount = element(by.id('annotation-content')).element(by.css('div.row > div.annotation-details.col > input'));
  annotationPropertiesNoteText = element(by.id('updatNoteForm')).element(by.id('updateNoteTextInput'));
  annotationPropertiesPointText = element(by.id('updatePointTextform')).element(by.id('updatePointTextInput'));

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

  public async GetTextAnnotationPropertiesDetailsAnnotationType() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsAnnotationType);
  };

  public async GetTextAnnotationPropertiesDetailsUserName() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsUserName);
  };

  public async GetValueAnnotationPropertiesDetailsWorkspaceName() {
    return await this.EventHandler.GetElementValue(this.annotationPropertiesDetailsWorkspaceName);
  };

  public async GetTextAnnotationPropertiesDetailsWorkspaceScale() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsWorkspaceScale);
  };

  public async GetValueAnnotationPropertiesDetailsName() {
    return await this.EventHandler.GetElementValue(this.annotationPropertiesDetailsWorkspaceName);
  };

  public async GetTextAnnotationPropertiesDetailsScale() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsWorkspaceScale);
  };

  public async ClickCloseAnnotationSidePanel() {
    return await this.EventHandler.Click(this.closeAnnotationSidePanel);
  };

  public async GetTextAnnotationSidePanelQuantityByIndex(index) {
    return await this.EventHandler.GetElementText(this.annotationSidePanelQuantityByIndex.get(index));
  };

  public async GetTextAnnotationSidePanelStyleDropdown() {
    return await this.EventHandler.GetElementText(this.annotationSidePanelStyleDropdown);
  };

  public async GetTextAnnotationSidePaneLayerDropdown() {
    return await this.EventHandler.GetElementText(this.annotationSidePanelLayerDropdown);
  };

  public async ClickCheckboxIncludeInCount() {
    await this.EventHandler.Click(this.checkboxIncludeInCount);
  }
  public async GetTextAnnotationPropertiesDetailsLengthCount() {
    return await this.EventHandler.GetElementText(this.annotationPropertiesDetailsAnnotationLengthCount);
  };

  public async GetTextAnnotationPropertiesNoteText() {
    return await this.EventHandler.GetElementValue(this.annotationPropertiesNoteText);
  };
  
  public async SendKeysAnnotationPropertiesPointText(pointText) {
    await this.EventHandler.sendKeys(pointText, this.annotationPropertiesPointText);
  };

  public async GetTextAnnotationPropertiesPointText() {
    return await this.EventHandler.GetElementValue(this.annotationPropertiesPointText);
  };
  
} // end AnnotationSidePanelPage