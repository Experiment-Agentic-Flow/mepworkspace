import { WBSItemsPage } from "../pages/wbs-items.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browser } from "protractor";
import { SLTGlobals } from "../../globals/system-level-table-global";
import { WBSGlobals } from "../../globals/wbs-global";
import { NavigateToSLTFromWBSUtil } from "./navigation-helper.util";

const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();

const jsonSystemLevelTableData = require('../testData/data.json');

export class GetOnlineWBSTypesFromUIUtil {

    public async getOnlineWBSTypesFromUI() {
        WBSGlobals.onlineWBSTypeCodeAndDesList = await [];
        const arr = await [];
        await systemLevelTablePage.getListOfOnlineWBSTablesUnsorted();

        for (let i = 0; i <= SLTGlobals.onlineWBSTables.length - 1; i++) {
            await systemLevelTablePage.clickAWBSTable(SLTGlobals.onlineWBSTables[i]);
            await wbsItemsPage.clickGearIcon();
            await wbsItemsPage.getExistingWBSLevelNamesListInGearPanel();
            WBSGlobals.wbsLevelNames.forEach(async (item) => {
                const prefix = await SLTGlobals.onlineWBSTables[i] + ": ";
                const result = await prefix.concat(item);
                await arr.push(result);
            });
            await navigateToSLTFromWBSUtil.clickBreadcrumb();
        }

        for (let i = arr.length - 1; i >= 0; i--) {
            arr.splice(i, 0, arr[i]);
        }

        for (let i = 0; i <= arr.length - 1; i++) {
            if (i % 2 === 0) {
                const suffix = await " Code";
                const result = await arr[i].concat(suffix);
                await WBSGlobals.onlineWBSTypeCodeAndDesList.push(result);
            }
            else {
                const suffix = await " Name";
                const result = await arr[i].concat(suffix);
                await WBSGlobals.onlineWBSTypeCodeAndDesList.push(result);
            }
        }
        await WBSGlobals.onlineWBSTypeCodeAndDesList.sort();
        return await WBSGlobals.onlineWBSTypeCodeAndDesList;
    };

};