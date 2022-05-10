import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";

const costTypeTablePage = new CostTypeTablePage();

export class GetCCAndItsTypeUtil {

    public async getListOfCCAndItsType() {
        CostTypeTableGlobals.ccAlongWithItsTypeList = await [];
        await costTypeTablePage.getCostCategoryNameList();
        await costTypeTablePage.getSelectedCostTypesList();

        for(let i = 0; i < CostTypeTableGlobals.costCategoryNameList.length; i++) {
            await CostTypeTableGlobals.ccAlongWithItsTypeList.push([CostTypeTableGlobals.costCategoryNameList[i], CostTypeTableGlobals.selectedCostTypesList[i]]);
        }
        return await CostTypeTableGlobals.ccAlongWithItsTypeList;
    };
}