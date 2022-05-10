import { browser } from 'protractor';
import { HttpService } from '../common/utils/http.service';
import { WBSGlobals } from '../globals/wbs-global';
import { CLCardsGlobals } from '../globals/cost-library-cards-global';
import { WBSServiceUtil } from './wbs-service-helper.util';
import { ItemsPageGlobals } from '../globals/items-page-global';
import { AssemblyGlobals } from '../globals/assembly-global';
import { AuthorizationUtil } from './authorization-helper.util';

const wbsServiceUtil = new WBSServiceUtil();
const authorizationUtil = new AuthorizationUtil();

const params = browser.params;

export class CostLibrariesServiceUtil {
  private httpService = new HttpService();

  private costLibraryUrlDev = 'https://dev-services.trimbleplatform.ninja/costlibraries/Libraries';
  private costLibraryUrlStg = 'https://stg-services.trimbleplatform.ninja/costlibraries/Libraries';
  private assemblyUrlDev = 'https://dev-services.trimbleplatform.ninja/costlibraries/Assemblies';
  private assemblyUrlStg = 'https://stg-services.trimbleplatform.ninja/costlibraries/Assemblies';

  public async getListOfCostLibraries(): Promise<object[]> {
    const authInfo = await authorizationUtil.getAuthInfo();
    this.httpService.headers['Authorization'] = `Bearer ${authInfo.accessToken}`;

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja') {
      CLCardsGlobals.costLibrariesList = await this.httpService.get(this.costLibraryUrlStg);
    } else {
      CLCardsGlobals.costLibrariesList = await this.httpService.get(this.costLibraryUrlDev);
    }
    return CLCardsGlobals.costLibrariesList;
  }

  public async getListOfAssembliesInACostLibrary(libraryName: string): Promise<object[]> {
    await this.getLibraryId(libraryName);
 
    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja') {
      CLCardsGlobals.assembliesList = await this.httpService.get(
        this.costLibraryUrlStg + '/' + CLCardsGlobals.costLibraryId + '/assemblies'
      );
    } else {
      CLCardsGlobals.assembliesList = await this.httpService.get(
        this.costLibraryUrlDev + '/' + CLCardsGlobals.costLibraryId + '/assemblies'
      );
    }
    return CLCardsGlobals.assembliesList;
  }

  public async getLibraryId(libraryName: string): Promise<string> {
    await this.getListOfCostLibraries();
    CLCardsGlobals.costLibraryId = '';

    CLCardsGlobals.costLibrariesList.forEach(async library => {
      if (library.name === libraryName) {
        CLCardsGlobals.costLibraryId = await library.id;
      }
    });

    return CLCardsGlobals.costLibraryId;
  }

  public async getAssemblyId(libraryName: string, assemblyName: string): Promise<string> {
    await this.getListOfAssembliesInACostLibrary(libraryName);
    CLCardsGlobals.assemblyId = '';

    CLCardsGlobals.assembliesList.forEach(async assembly => {
      if (assembly.description === assemblyName) {
        CLCardsGlobals.assemblyId = await assembly.id;
      }
    });

    return CLCardsGlobals.assemblyId;
  }

  public async getAssembly(libraryName: string, assemblyName: string): Promise<{}> {
    await this.getAssemblyId(libraryName, assemblyName);
    AssemblyGlobals.assembly = {};

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja') {
      AssemblyGlobals.assembly = await this.httpService.get(
        this.assemblyUrlStg + '/' + CLCardsGlobals.assemblyId
      );
    } else {
      AssemblyGlobals.assembly = await this.httpService.get(
        this.assemblyUrlDev + '/' + CLCardsGlobals.assemblyId
      );
    }
    return AssemblyGlobals.assembly;
  }

  public async getAllItemsUnderACostLibrary(libraryName: string): Promise<{}> {
    await this.getLibraryId(libraryName);

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      ItemsPageGlobals.costLibraryItems = await this.httpService.get(
        this.costLibraryUrlStg + '/' + CLCardsGlobals.costLibraryId + '/items'
      );
    } else {
      ItemsPageGlobals.costLibraryItems = await this.httpService.get(
        this.costLibraryUrlDev + '/' + CLCardsGlobals.costLibraryId + '/items'
      );
    }
    return ItemsPageGlobals.costLibraryItems;
  }

  public async getCLItemsAttributedToAWBS(libraryName: string, wbsHeaderName: string, minorCode: string) {
    ItemsPageGlobals.itemsAttributedToAWBSMinor = [];
    await this.getAllItemsUnderACostLibrary(libraryName);
    await wbsServiceUtil.getMinorWorkBreakdownIdByCode(wbsHeaderName, minorCode);

    ItemsPageGlobals.costLibraryItems.forEach(async item => {
      Object.keys(item.workBreakDownIds).forEach(async key => {
        if (item.workBreakDownIds[key] === WBSGlobals.workBreakdownId) {
          ItemsPageGlobals.itemsAttributedToAWBSMinor.push(item.description);
        }
      });
    });
    return ItemsPageGlobals.itemsAttributedToAWBSMinor;
  }
}
