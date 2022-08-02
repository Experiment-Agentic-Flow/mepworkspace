import { WBSItemsPage } from '../pages/wbs-items.page';
import { SystemLevelTablePage } from '../../systemLevelTable/pages/system-level-table.page';
import { SLTGlobals } from '../../globals/system-level-table-global';
import { WBSGlobals } from '../../globals/wbs-global';
import { NavigateToSLTFromWBSUtil } from './navigation-helper.util';
import { EstimateWBSLandingPage } from '../../estimateGrid/pages/estimate-wbs-landing.page';
import { EstimateWBSGlobals } from '../../globals/estimate-wbs-globals';
import { AddEstimateItemDialogGlobals } from '../../globals/add-estimate-item-dialog-global';

const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();
const estimateWBSLandingPage = new EstimateWBSLandingPage()
export class GetOnlineWBSTypesFromUIUtil {
  public async getOnlineWBSTypesFromUI() {
    WBSGlobals.onlineWBSTypeCodeAndDesList = [];
    const arr = [];
    await systemLevelTablePage.getListOfOnlineWBSTablesUnsorted();

    for (let i = 0; i <= SLTGlobals.onlineWBSTables.length - 1; i++) {
      await systemLevelTablePage.clickAWBSTable(SLTGlobals.onlineWBSTables[i]);
      await wbsItemsPage.clickGearIcon();
      await wbsItemsPage.getExistingWBSLevelNamesListInGearPanel();
      WBSGlobals.wbsLevelNames.forEach(async item => {
        const prefix = (await SLTGlobals.onlineWBSTables[i]) + ': ';
        const result = prefix.concat(item);
        arr.push(result);
      });
      await navigateToSLTFromWBSUtil.clickBreadcrumb();
    }

    for (let i = arr.length - 1; i >= 0; i--) {
      arr.splice(i, 0, arr[i]);
    }

    for (let i = 0; i <= arr.length - 1; i++) {
      if (i % 2 === 0) {
        const suffix = ' Code';
        const result = await arr[i].concat(suffix);
        WBSGlobals.onlineWBSTypeCodeAndDesList.push(result);
      } else {
        const suffix = ' Name';
        const result = await arr[i].concat(suffix);
        WBSGlobals.onlineWBSTypeCodeAndDesList.push(result);
      }
    }
    WBSGlobals.onlineWBSTypeCodeAndDesList.sort();
    return WBSGlobals.onlineWBSTypeCodeAndDesList;
  }

  public async getEstimateWBSTypesFromUI() {
    EstimateWBSGlobals.estimateWBSTypeCodeAndDesList = await [];
    const arr = await [];
    await estimateWBSLandingPage.clickGearIcon();
    await estimateWBSLandingPage.getEstimateWBSNameGearPanel();
    await estimateWBSLandingPage.getExistingEstimateWBSLevelNamesListFromGearPanel();
    EstimateWBSGlobals.estimateWBSLevelNames.forEach(async item => {
      const prefix = (await EstimateWBSGlobals.estimateWBSName) + ': ';
      const result = await prefix.concat(item);
      await arr.push(result);   
    })
    for (let i = arr.length - 1; i >= 0; i--) {
      arr.splice(i, 0, arr[i]);
    }

    for (let i = 0; i <= arr.length - 1; i++) {
      if (i % 2 === 0) {
        const suffix = await ' Code';
        const result = await arr[i].concat(suffix);
        await EstimateWBSGlobals.estimateWBSTypeCodeAndDesList.push(result);
      } else {
        const suffix = await ' Name';
        const result = await arr[i].concat(suffix);
        await EstimateWBSGlobals.estimateWBSTypeCodeAndDesList.push(result);
      }
    }
    await EstimateWBSGlobals.estimateWBSTypeCodeAndDesList.sort();
    return await EstimateWBSGlobals.estimateWBSTypeCodeAndDesList;
  }

  public async constructAListOfOnlineSystemWBSesAndEstimateWBSes(): Promise<string[]> {
    AddEstimateItemDialogGlobals.onlineSystemWBSesPlusEstimateWBSesListAndWbsTypes = await WBSGlobals.onlineWBSTypeCodeAndDesList.concat(
      EstimateWBSGlobals.estimateWBSTypeCodeAndDesList
    );
    return await AddEstimateItemDialogGlobals.onlineSystemWBSesPlusEstimateWBSesListAndWbsTypes.sort();
  }
}