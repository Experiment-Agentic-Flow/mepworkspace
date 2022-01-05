import { browser, protractor } from 'protractor/built';
import { LayersSidePanelPage } from '../../page-models/layersSidePanel.page';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';

export class LayersSidePanelHelper {
  constructor() {
    this.CanvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage()
    this.LayersSidePanelPage = new LayersSidePanelPage();
  }
  CanvasAnnotationToolbarPage: CanvasAnnotationToolbarPage
  LayersSidePanelPage: LayersSidePanelPage;

    public async CreateNewLayerWithExistingStyle(LayerName, StyleName) {
        await this.CanvasAnnotationToolbarPage.ClickLayerDropdown();
        await this.CanvasAnnotationToolbarPage.ClickManageLayers();
        await browser.sleep(500)
        await this.LayersSidePanelPage.ClickCreateLayerButtonSidePanel();
        await this.LayersSidePanelPage.SendKeysLayerNameTextBox(LayerName);
        await this.LayersSidePanelPage.ClickCreateDefaultStyleDropdown();
        await this.LayersSidePanelPage.SelectValueItemToSelectInDefaultStyleDropdown(StyleName);
        await this.LayersSidePanelPage.ClickCreateLayerButtonModal();
        await this.LayersSidePanelPage.ClickCloseManageLayersSidePanelButton();
    };
    
} // end LayersSidePanelHelper
