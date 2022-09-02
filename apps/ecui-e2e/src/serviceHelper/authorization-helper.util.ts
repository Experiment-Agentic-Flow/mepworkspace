import { browser } from 'protractor';

export class AuthorizationUtil {
  public async getAuthInfo(): Promise<{ accessToken: string }> {
    const authInfo = <any>browser.executeScript("return JSON.parse(localStorage.getItem('auth'));");
    if (!authInfo) {
      throw { error: 'No authorization details found in local storage.' };
    }
    return authInfo;
  }
}
