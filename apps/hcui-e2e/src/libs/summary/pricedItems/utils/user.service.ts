import { HttpService } from "./http.service";
import { browser } from "protractor";


  export async function getAuthInfo() : Promise<{ accessToken: string }> {
    const authInfo = await <string><any>browser.executeScript('return localStorage.getItem(\'auth\');');
    if(!authInfo) { throw {error : 'No authorization details found in local storage.'}; }
    return JSON.parse(authInfo);
  }