
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';

export class CanvasToolbarHelper {
  constructor() {
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

    public async SelectNewDrawingSetScale(drawingName, drawingScale?) {
        await this.NewGraphicalTakeoffPage.ClickDrawingDropdown();
        await this.NewGraphicalTakeoffPage.ClickItemToSelectInDrawingDropdown(drawingName);
        if (drawingScale) {
        await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(drawingScale);
        }
        await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    };



} // end CanvasToolbarHelper
