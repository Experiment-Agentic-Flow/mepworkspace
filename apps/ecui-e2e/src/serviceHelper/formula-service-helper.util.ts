import { browser } from 'protractor';
import { HttpService } from '../common/utils/http.service';
import { SystemFormulaGlobals } from '../globals/formula-global';
import { AuthorizationUtil } from './authorization-helper.util';

const authorizationUtil = new AuthorizationUtil();

const params = browser.params;

export class FormulaServiceUtil {
  private httpService = new HttpService();
  private formulaUrlDev = 'https://dev-services.trimbleplatform.ninja/costlibraries/formulas';
  private formulaUrlStg = 'https://stg-services.trimbleplatform.ninja/costlibraries/formulas';

  public async getListOfSystemFormulas(): Promise<object[]> {
    const authInfo = await authorizationUtil.getAuthInfo();
    this.httpService.headers['Authorization'] = `Bearer ${authInfo.accessToken}`;
    this.httpService.headers['X-Application'] = `EstimationConstruct`;
    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja') {
      SystemFormulaGlobals.listOfSystemFormulas = await this.httpService.get(this.formulaUrlStg);
    } else {
      SystemFormulaGlobals.listOfSystemFormulas = await this.httpService.get(this.formulaUrlDev);
    }
    return SystemFormulaGlobals.listOfSystemFormulas;
  }

  public async getSystemFormulaId(formulaName: string): Promise<string> {
    await this.getListOfSystemFormulas();
    SystemFormulaGlobals.systemFormulaId = '';

    SystemFormulaGlobals.listOfSystemFormulas.forEach(async formula => {
      if (formula.name === formulaName) {
        SystemFormulaGlobals.systemFormulaId = await formula.id;
      }
    });

    return SystemFormulaGlobals.systemFormulaId;
  }

  public async getFormula(formulaName: string): Promise<{}> {
    await this.getSystemFormulaId(formulaName);
    SystemFormulaGlobals.systemFormulaObj = {};

    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja') {
      SystemFormulaGlobals.systemFormulaObj = await this.httpService.get(
        this.formulaUrlStg + '/' + SystemFormulaGlobals.systemFormulaId
      );
    } else {
      SystemFormulaGlobals.systemFormulaObj = await this.httpService.get(
        this.formulaUrlDev + '/' + SystemFormulaGlobals.systemFormulaId
      );
    }
    return SystemFormulaGlobals.systemFormulaObj;
  }
}
