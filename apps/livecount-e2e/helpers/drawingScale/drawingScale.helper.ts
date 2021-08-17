
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';

export class DrawingScaleHelper {
  constructor() {
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }
    NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

  public async ChangeActiveDrawingScale(scale) {
    await this.NewGraphicalTakeoffPage.ClickScaleDropdown();
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
  };

} // end DrawingScaleHelper
