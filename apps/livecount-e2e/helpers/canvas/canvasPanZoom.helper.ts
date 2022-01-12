import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolBar.page';

export class CanvasPanZoomHelper {
  constructor() {
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
    this.CanvasNavigationToolbarPage = new CanvasNavigationToolbarPage();
  }
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  CanvasNavigationToolbarPage: CanvasNavigationToolbarPage;

  public async CollapseAuditTrailClickCanvasNavigationToolBarButton(button) {
    //await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await this.CanvasNavigationToolbarPage.ClickCanvasNavigationToolbarButton(button);
  }
} // end CanvasPanZoomHelper
