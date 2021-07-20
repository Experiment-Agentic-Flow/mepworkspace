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
      default:
        console.log('Annotation Type is invalid !!!' + annotation);
    };

    return toolTip;
  };
} // end CanvasAnnotationToolbarPage
