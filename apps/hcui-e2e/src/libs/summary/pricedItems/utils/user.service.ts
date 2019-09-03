import { HttpService } from "./http.service";
import { browser } from "protractor";

export class UserService {
  async getAuthInfo(): Promise<{ accessToken: string }> {
    const authInfo: string = await browser.executeScript('return localStorage.getItem(\'auth\');');
    if(!authInfo) { throw 'No authorization details found in local storage.'; }
    return JSON.parse(authInfo);
  }
}