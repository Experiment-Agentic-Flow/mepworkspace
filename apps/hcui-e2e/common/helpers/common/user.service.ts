import { browser } from "protractor";

export async function getAuthInfo(): Promise<{ token: { accessToken: string } }> {
  const authInfo = await <string><any>browser.executeScript('return localStorage.getItem(\'mepauthenticate\');');

  if (!authInfo) { throw { error: 'No authorization details found in local storage.' }; }
  return JSON.parse(authInfo);
}