
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';

export class CanvasToolbarHelper {
  constructor() {
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

    public async SelectNewDrawingSetScale(drawingName, drawingScale) {
        await this.NewGraphicalTakeoffPage.ClickDrawingDropdownArrow();
        await this.NewGraphicalTakeoffPage.ClickItemToSelectInDrawingDropdown(drawingName);
        await this.NewGraphicalTakeoffPage.ClickScaleDropdown();
        await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(drawingScale);
    };

} // end CanvasToolbarHelper
