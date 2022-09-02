import { browser, promise } from 'protractor';
import { HttpService } from '../common/utils/http.service';
import { WBSGlobals } from '../globals/wbs-global';
import { WBSTabHelperUtil } from '../itemsPage/utils/wbs-tab-helper.util';
import { AuthorizationUtil } from './authorization-helper.util';

const wbsTabHelperUtil = new WBSTabHelperUtil();
const authorizationUtil = new AuthorizationUtil();

const params = browser.params;

export class WBSServiceUtil {
  private httpService = new HttpService();

  private wbsTypesUrlDev = 'https://dev-services.trimbleplatform.ninja/workbreakdowns/WbsTypes';
  private wbsTypesUrlStg = 'https://stg-services.trimbleplatform.ninja/workbreakdowns/WbsTypes';
  private rootWorkBreakdownTypeDev = 'https://dev-services.trimbleplatform.ninja/workbreakdowns/WorkBreakdowns/items';
  private rootWorkBreakdownTypeStg = 'https://stg-services.trimbleplatform.ninja/workbreakdowns/WorkBreakdowns/items';

  public async getWBSTypesHeaders(): Promise<any> {
    const authInfo = await authorizationUtil.getAuthInfo();
    this.httpService.headers['Authorization'] = `Bearer ${authInfo.accessToken}`;

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      WBSGlobals.wbsTypeHeaders = await this.httpService.get(this.wbsTypesUrlStg + '/headers');
    } else {
      WBSGlobals.wbsTypeHeaders = await this.httpService.get(this.wbsTypesUrlDev + '/headers');
    }
    return WBSGlobals.wbsTypeHeaders;
  }

  public async getRootWBSTypeId(wbsHeaderName: string): Promise<string> {
    await this.getWBSTypesHeaders();
    WBSGlobals.rootWBSTypeId = await '';

    await WBSGlobals.wbsTypeHeaders.forEach(async header => {
      if (header.code === wbsHeaderName) {
        WBSGlobals.rootWBSTypeId = await header.rootWorkBreakDownTypeId;
      }
    });

    return await WBSGlobals.rootWBSTypeId;
  }

  public async getWorkBreakdownsByRootWorkBreakdownTypeId(wbsHeaderName: string): Promise<{}> {
    await this.getRootWBSTypeId(wbsHeaderName);

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      WBSGlobals.workBreakdownsThatBelongToGivenRootWorkBreakdownTypeId = await this.httpService.get(
        this.rootWorkBreakdownTypeStg + '/' + WBSGlobals.rootWBSTypeId
      );
    } else {
      WBSGlobals.workBreakdownsThatBelongToGivenRootWorkBreakdownTypeId = await this.httpService.get(
        this.rootWorkBreakdownTypeDev + '/' + WBSGlobals.rootWBSTypeId
      );
    }
    return await WBSGlobals.workBreakdownsThatBelongToGivenRootWorkBreakdownTypeId;
  }

  public async getWBSHierarchy(wbsHeaderName: string): Promise<{}> {
    await this.getRootWBSTypeId(wbsHeaderName);

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      WBSGlobals.wbsTypesHierarchy = await this.httpService.get(
        this.wbsTypesUrlStg + '/' + WBSGlobals.rootWBSTypeId + '/hierarchy'
      );
    } else {
      WBSGlobals.wbsTypesHierarchy = await this.httpService.get(
        this.wbsTypesUrlDev + '/' + WBSGlobals.rootWBSTypeId + '/hierarchy'
      );
    }
    return await WBSGlobals.wbsTypesHierarchy;
  }

  public async getMinorWorkBreakdownIdByCode(wbsHeaderName: string, code: string): Promise<string> {
    WBSGlobals.workBreakdownId = await '';
    await this.getWBSHierarchy(wbsHeaderName);

    const wbsTypeIndex = (await WBSGlobals.wbsTypesHierarchy.length) - 1;

    await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.forEach(async workBreakdown => {
      if (workBreakdown.code === code) {
        WBSGlobals.workBreakdownId = await workBreakdown.id;
      }
    });

    return await WBSGlobals.workBreakdownId;
  }

  public async getWorkBreakdownIdByCodeAndWBSTypeIndex(
    wbsHeaderName: string,
    wbsTypeIndex: number,
    code: string
  ): Promise<string> {
    WBSGlobals.workBreakdownId = await '';
    await this.getWBSHierarchy(wbsHeaderName);

    await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.forEach(async workBreakdown => {
      if (workBreakdown.code === code) {
        WBSGlobals.workBreakdownId = await workBreakdown.id;
      }
    });

    return await WBSGlobals.workBreakdownId;
  }

  public async getParentWorkbreakdownIdByCodeAndName(
    wbsHeaderName: string,
    wbsTypeIndex: number,
    workBreakdownCode: string,
    workBreakdownName: string
  ): Promise<string> {
    WBSGlobals.parentWorkbreakdownId = await '';
    await this.getWBSHierarchy(wbsHeaderName);

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
      if (
        WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].code === workBreakdownCode &&
        WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].name === workBreakdownName
      ) {
        WBSGlobals.parentWorkbreakdownId = await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i]
          .parentWorkBreakDownId;
      }
    }
    return await WBSGlobals.parentWorkbreakdownId;
  }

  public async getWorkBreakdownsByWBSTypeIndex(
    wbsHeaderName: string,
    wbsTypeIndex: number,
    separator: string = ' '
  ): Promise<string[]> {
    await this.getWBSHierarchy(wbsHeaderName);

    const arr = await [];
    WBSGlobals.workBreakdownsOfSpecificWBSType = await [];
    const workBreakdowns = await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses;

    for (const workBreakdown of workBreakdowns) {
      await arr.push([workBreakdown.code, workBreakdown.name]);
    }

    await arr.sort((a: string[], b: string[]) => {
      let cmp = a[0].localeCompare(b[0]);
      if (cmp === 0) {
        cmp = a[1].localeCompare(b[1]);
      }
      return cmp;
    });

    for (const arrElement of arr) {
      if (arrElement[0] === '') {
        await WBSGlobals.workBreakdownsOfSpecificWBSType.push(arrElement[1]);
      } else {
        const result: string = await arrElement.join(separator);
        await WBSGlobals.workBreakdownsOfSpecificWBSType.push(result.trim());
      }
    }

    return await WBSGlobals.workBreakdownsOfSpecificWBSType;
  }

  public async extractWorkBreakdownCodeAndDescriptionFromArrElement(
    codeAndDesc: string,
    separator: string = ' '
  ): Promise<string[]> {
    return (WBSGlobals.workBreakdownCodeAndDes = await codeAndDesc.split(separator));
  }

  public async getChildWorkBreakdownsThatBelongToAParentWorkBreakdownCode(
    wbsHeaderName: string,
    parentWBSTypeIndex: number,
    parentWorkBreakdownCode: string,
    separator: string = ' '
  ): Promise<string[]> {
    const arr = await [];
    WBSGlobals.childWorkBreakdowns = await [];

    await this.getWorkBreakdownIdByCodeAndWBSTypeIndex(wbsHeaderName, parentWBSTypeIndex, parentWorkBreakdownCode);
    const workBreakdowns = await WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex + 1].wbses;

    for (const workBreakdown of workBreakdowns) {
      if (workBreakdown.parentWorkBreakDownId === WBSGlobals.workBreakdownId) {
        await arr.push([workBreakdown.code, workBreakdown.name]);
      }
    }

    await arr.sort((a: string[], b: string[]) => {
      let cmp = a[0].localeCompare(b[0]);
      if (cmp === 0) {
        cmp = a[1].localeCompare(b[1]);
      }
      return cmp;
    });

    for (const arrElement of arr) {
      if (arrElement[0] === '') {
        await WBSGlobals.childWorkBreakdowns.push(arrElement[1]);
      } else {
        const result: string = await arrElement.join(separator);
        await WBSGlobals.childWorkBreakdowns.push(result.trim());
      }
    }

    return await WBSGlobals.childWorkBreakdowns;
  }

  public async getSelectedWorkBreakdownHierarchyPath(
    wbsName: string,
    totalNoOfLevelsApplied: number,
    minorWorkBreakdownDropdownListItemIndexUI: number
  ): Promise<string[]> {
    const minorWorkBreakdownSuggestions = await wbsTabHelperUtil.getWBSTypeDropDownSuggestions(
      wbsName,
      totalNoOfLevelsApplied - 1
    );

    if (minorWorkBreakdownSuggestions[minorWorkBreakdownDropdownListItemIndexUI] !== '(Unassigned)') {
      const result = minorWorkBreakdownSuggestions[minorWorkBreakdownDropdownListItemIndexUI].split(/ (.*)/);
      const code = result[0].trim();
      const name = result[1].trim();

      await this.getParentWorkbreakdownIdByCodeAndName(wbsName, totalNoOfLevelsApplied, code, name);
      const arr = [];
      const resultantArr = [];

      for (let i = 1; i <= totalNoOfLevelsApplied - 1; i++) {
        for (let j = 0; j < WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses.length; j++) {
          if (
            WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].id === WBSGlobals.parentWorkbreakdownId
          ) {
            arr.push([
              WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].code,
              WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].name
            ]);
            WBSGlobals.parentWorkbreakdownId = await WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j]
              .parentWorkBreakDownId;
          }
        }
      }

      for (const arrElement of arr) {
        if (arrElement[0] === '') {
          resultantArr.push(arrElement[1]);
        } else {
          const result: string = await arrElement.join(' ');
          resultantArr.push(result.trim());
        }
      }

      resultantArr.splice(0, 0, minorWorkBreakdownSuggestions[minorWorkBreakdownDropdownListItemIndexUI]);
      WBSGlobals.wbsHierarchy = resultantArr.reverse();
      return WBSGlobals.wbsHierarchy;
    }
  }

  public async getSiblingsThatBelongToGivenWorkBreakdownChoice(
    wbsName: string,
    totalNoOfLevelsApplied: number,
    wbsTypeIndex: number,
    workBreakdown: string
  ): Promise<string[]> {
    await this.extractWorkBreakdownCodeAndDescriptionFromArrElement(workBreakdown);
    await this.getParentWorkbreakdownIdByCodeAndName(
      wbsName,
      wbsTypeIndex,
      WBSGlobals.workBreakdownCodeAndDes[0],
      WBSGlobals.workBreakdownCodeAndDes[1]
    );
    const arr = await [];
    let id: string;
    WBSGlobals.siblingsThatBelongToGivenWorkBreakdownChoice = await [];

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
      if (
        WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].parentWorkBreakDownId === WBSGlobals.parentWorkbreakdownId
      ) {
        id = await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].id;
        for (let j = wbsTypeIndex + 1; j <= totalNoOfLevelsApplied; j++) {
          for (let k = 0; k < WBSGlobals.wbsTypesHierarchy[j].wbses.length; k++) {
            if (id === WBSGlobals.wbsTypesHierarchy[j].wbses[k].parentWorkBreakDownId) {
              if ((j = totalNoOfLevelsApplied)) {
                await arr.push([
                  WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].code,
                  WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].name
                ]);
              }
              id = await WBSGlobals.wbsTypesHierarchy[j].wbses[k].id;
              break;
            }
          }
        }
      }
    }

    for (const arrElement of arr) {
      if (arrElement[0] === '') {
        await WBSGlobals.siblingsThatBelongToGivenWorkBreakdownChoice.push(arrElement[1]);
      } else {
        const result: string = await arrElement.join(' ');
        await WBSGlobals.siblingsThatBelongToGivenWorkBreakdownChoice.push(result.trim());
      }
    }
    return await WBSGlobals.siblingsThatBelongToGivenWorkBreakdownChoice;
  }

  public async getParentWorkBreakdownIdsOfWorkBreakdownsThatBelongsToAWBSType(
    wbsName: string,
    wbsTypeIndex: number
  ): Promise<string[]> {
    const arr = await [];
    WBSGlobals.parentWorkBreakdownIds = await [];
    await this.getWBSHierarchy(wbsName);

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
      await arr.push(WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].parentWorkBreakDownId);
    }
    WBSGlobals.parentWorkBreakdownIds = await arr.filter((a, b) => arr.indexOf(a) === b);
    return await WBSGlobals.parentWorkBreakdownIds;
  }

  public async getWorkBreakDownsThatHaveAtLeastOneChildUnderIt(
    wbsName: string,
    totalNoOfLevelsApplied: number,
    wbsTypeIndex: number
  ): Promise<string[]> {
    await this.getParentWorkBreakdownIdsOfWorkBreakdownsThatBelongsToAWBSType(wbsName, totalNoOfLevelsApplied);

    let arr1;

    for (let h = 1; h <= totalNoOfLevelsApplied - wbsTypeIndex; h++) {
      WBSGlobals.workBreakdownsThatHaveAtLeastOneChild = await [];
      arr1 = await [];
      const arr2 = await [];

      for (let i = 0; i < WBSGlobals.parentWorkBreakdownIds.length; i++) {
        for (let j = 0; j < WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses.length; j++) {
          if (
            WBSGlobals.parentWorkBreakdownIds[i] ===
            WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].id
          ) {
            await arr1.push([
              WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].code,
              WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].name
            ]);
            await arr2.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].parentWorkBreakDownId);
          }
        }
      }

      WBSGlobals.parentWorkBreakdownIds = await arr2;
    }

    await arr1.sort((a: string[], b: string[]) => {
      let cmp = a[0].localeCompare(b[0]);
      if (cmp === 0) {
        cmp = a[1].localeCompare(b[1]);
      }
      return cmp;
    });

    for (const arrElement of arr1) {
      if (arrElement[0] === '') {
        await WBSGlobals.workBreakdownsThatHaveAtLeastOneChild.push(arrElement[1]);
      } else {
        const result: string = await arrElement.join(' ');
        await WBSGlobals.workBreakdownsThatHaveAtLeastOneChild.push(result.trim());
      }
    }
    return await WBSGlobals.workBreakdownsThatHaveAtLeastOneChild;
  }

  public async getWBSTypeNamesByHeaderName(wbsHeaderName: string) {
    await this.getWBSHierarchy(wbsHeaderName);

    WBSGlobals.wbsTypeNames = await [];

    for (let i = 1; i < WBSGlobals.wbsTypesHierarchy.length; i++) {
      await WBSGlobals.wbsTypeNames.push(WBSGlobals.wbsTypesHierarchy[i].name);
    }

    return await WBSGlobals.wbsTypeNames;
  }

  public async getWBSTypeCodesByHeaderName(wbsHeaderName: string) {
    await this.getWBSHierarchy(wbsHeaderName);

    WBSGlobals.wbsTypeCodes = [];

    for (let i = 1; i < WBSGlobals.wbsTypesHierarchy.length; i++) {
      WBSGlobals.wbsTypeCodes.push(WBSGlobals.wbsTypesHierarchy[i].code);
    }
    return WBSGlobals.wbsTypeCodes;
  }

  public async getMinorWBSTypeCodeByHeaderName(wbsHeaderName: string) {
    await this.getWBSHierarchy(wbsHeaderName);
    WBSGlobals.minorWBSTypeCode = await '';
    const wbsTypeIndex = (await WBSGlobals.wbsTypesHierarchy.length) - 1;
    return (WBSGlobals.minorWBSTypeCode = await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].code);
  }
}
