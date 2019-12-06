import { protractor } from "protractor/built/ptor";
import { browser } from "protractor";

export async function waitForTextToBePresentInElement(ele, txt) {

  const EC = protractor.ExpectedConditions;

  await browser.wait(EC.textToBePresentInElement(ele, txt), 30000);

};

export async function waitForElementNotToBeClickable(ele) {

  const EC = protractor.ExpectedConditions;

  await browser.wait(EC.not(EC.elementToBeClickable(ele)), 30000);
  
};