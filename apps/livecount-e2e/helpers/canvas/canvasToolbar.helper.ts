import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';

export class CanvasToolbarHelper {
  constructor() {
    this.CanvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }
  CanvasAnnotationToolbarPage: CanvasAnnotationToolbarPage;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

  public async SelectNewDrawingSetScale(drawingName, drawingScale?) {
    await this.NewGraphicalTakeoffPage.ClickDrawingDropdown();
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInDrawingDropdown(drawingName);
    if (drawingScale) {
      await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(drawingScale);
    }
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
  }

  public async SelectNewStyleByName(styleName) {
    await this.CanvasAnnotationToolbarPage.ClickStyleDropdown();
    await this.CanvasAnnotationToolbarPage.ClickItemToSelectInStyleDropdown(styleName);
  }

  public async SelectLayerByName(LayerName) {
    await this.CanvasAnnotationToolbarPage.ClickLayerDropdown();
    await this.CanvasAnnotationToolbarPage.ClickItemToSelectInLayerDropdown(LayerName);
  }
} // end CanvasToolbarHelper
