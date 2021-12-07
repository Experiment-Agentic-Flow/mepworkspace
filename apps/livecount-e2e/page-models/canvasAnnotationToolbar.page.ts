import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';

export class CanvasAnnotationToolbarPage {
  constructor() {
    this.EventHandler = new EventHandler();
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  EventHandler: EventHandler;
  BrowserWaitHelper: BrowserWaitHelper;

  //element locators
  rectangleAnnotationButton = element(by.id('canvasToolRectangle'));
  circleAnnotationButton = element(by.id('canvasToolCircle'));
  noteAnnotationButton = element(by.id('canvasToolNote'));
  polygonAnnotationButton = element(by.id('canvasToolPolygon'));
  dimensionAnnotationButton = element(by.id('canvasToolDimensionLine'));
  lineHighlighterAnnotationButton = element(by.id('canvasHighlighterLine'));
  rectangularWorkspaceAnnotationButton = element(by.id('canvasRectangleWorkspace'));
  polygonWorkspaceAnnotationButton = element(by.id('canvasPolygonWorkspace'));
  manualCountAnnotationButton = element(by.id('canvasToolManualCount'));
  lengthAnnotationButton = element(by.id('canvasToolLength'));
  freehandHighlighterAnnotationButton = element(by.id('canvasFreeHandHighlighter'));
  polarModeButton = element(by.id('canvasToolPolar'));
  autoCountAnnotationButton = element(by.id('canvasToolAutoCount'));
  StyleDropdown = element(by.id('style-selector'));
  ItemToSelectInStyleDropdown = element.all(by.css('[class="ng-option-label"]'));
  LayerDropdown = element(by.id('layer-selector'));
  ItemToSelectInLayerDropdown = element.all(by.css('[class="ng-option-label"]'));
  ManageLayers = element(by.id('manage-layers'));

  public async GetToolTipCanvasAnnotationToolbar(annotation) {
    let toolTip = '';

    switch (annotation) {
      case 'rectangle':
        toolTip = await this.EventHandler.GetElementAttribute(this.rectangleAnnotationButton, 'title');
        break;
      case 'circle':
        toolTip = await this.EventHandler.GetElementAttribute(this.circleAnnotationButton, 'title');
        break;
      case 'note':
        toolTip = await this.EventHandler.GetElementAttribute(this.noteAnnotationButton, 'title');
        break;
      case 'polygon':
        toolTip = await this.EventHandler.GetElementAttribute(this.polygonAnnotationButton, 'title');
        break;
      case 'dimension':
        toolTip = await this.EventHandler.GetElementAttribute(this.dimensionAnnotationButton, 'title');
        break;
      case 'lineHighlighter':
        toolTip = await this.EventHandler.GetElementAttribute(this.lineHighlighterAnnotationButton, 'title');
        break;
      case 'rectangularWorkspace':
        toolTip = await this.EventHandler.GetElementAttribute(this.rectangularWorkspaceAnnotationButton, 'title');
        break;
      case 'polygonWorkspace':
        toolTip = await this.EventHandler.GetElementAttribute(this.polygonWorkspaceAnnotationButton, 'title');
        break;
      case 'manualCount':
        toolTip = await this.EventHandler.GetElementAttribute(this.manualCountAnnotationButton, 'title');
        break;
      case 'length':
        toolTip = await this.EventHandler.GetElementAttribute(this.lengthAnnotationButton, 'title');
        break;
      case 'freehandHighlighter':
        toolTip = await this.EventHandler.GetElementAttribute(this.freehandHighlighterAnnotationButton, 'title');
        break;
      case 'autoCount':
        toolTip = await this.EventHandler.GetElementAttribute(this.autoCountAnnotationButton, 'title');
        break;
      default:
        console.log('Annotation Type is invalid !!!' + annotation);
    }

    return toolTip;
  }

  public async ClickAnnotationIconDrawToolbar(annotationType) {
    switch (annotationType) {
      case 'rectangle':
        await this.EventHandler.Click(this.rectangleAnnotationButton);
        break;
      case 'circle':
        await this.EventHandler.Click(this.circleAnnotationButton);
        break;
      case 'note':
        await this.EventHandler.Click(this.noteAnnotationButton);
        break;
      case 'polygon':
        await this.EventHandler.Click(this.polygonAnnotationButton);
        break;
      case 'dimension':
        await this.EventHandler.Click(this.dimensionAnnotationButton);
        break;
      case 'lineHighlighter':
        await this.EventHandler.Click(this.lineHighlighterAnnotationButton);
        break;
      case 'rectangularWorkspace':
        await this.EventHandler.Click(this.rectangularWorkspaceAnnotationButton);
        break;
      case 'polygonWorkspace':
        await this.EventHandler.Click(this.polygonWorkspaceAnnotationButton);
        break;
      case 'manualCount':
        await this.EventHandler.Click(this.manualCountAnnotationButton);
        break;
      case 'length':
        await this.EventHandler.Click(this.lengthAnnotationButton);
        break;
      case 'freehandHighlighter':
        await this.EventHandler.Click(this.freehandHighlighterAnnotationButton);
        break;
      case 'polarMode':
        await this.EventHandler.Click(this.polarModeButton);
        break;
      case 'autoCount':
        await this.EventHandler.Click(this.autoCountAnnotationButton);
        break;
      default:
        console.log('Annotation Type is invalid !!!' + annotationType);
    }
  }

  public async ClickStyleDropdown() {
    await this.EventHandler.Click(this.StyleDropdown);
  }

  public async ClickItemToSelectInStyleDropdown(StyleToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInStyleDropdown, StyleToSelect);
  }

  public async ClickLayerDropdown() {
    await this.EventHandler.Click(this.LayerDropdown);
  }

  public async ClickItemToSelectInLayerDropdown(LayerToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInLayerDropdown, LayerToSelect);
  }

  public async ClickManageLayers() {
    await this.EventHandler.Click(this.ManageLayers);
  }
} // end CanvasAnnotationToolbarPage
