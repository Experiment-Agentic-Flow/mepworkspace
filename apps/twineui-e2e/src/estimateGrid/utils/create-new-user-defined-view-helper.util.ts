import { EstimateGridPage } from '../pages/estimate-grid.page';
import { EstimateGridGlobals } from '../../globals/estimate-grid-globals';

const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

export class CreateNewUserDefinedViewUtil {
    public async createNewUserDefinedViewIfThereIsNotOne() {
        await estimateGridPage.getListOfViewsUnderUserDefinedViews();
        const count = await EstimateGridGlobals.availableUserDefinedViews.length;
        if (count <= 0) {
            for (let i = count; i < 1; i++) {
                await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
                await estimateGridPage.createADuplicateView();
            }
        }
    }
}