import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class CanvasNavigationToolbarPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  actualSizeButton = element(by.id('canvasToolZoomActualSize'));


  public async ClickCanvasNavigationToolbarButton(Button) {
    switch (Button) {
      case 'actualSize':
        await this.EventHandler.Click(this.actualSizeButton);
        break;

      default:
        console.log('Button is invalid !!!' + Button);
    }
  }
} // end CanvasNavigationToolbarPage




