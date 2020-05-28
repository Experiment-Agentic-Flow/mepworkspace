import { browser, protractor } from "protractor";

export async function waitForTextToBePresentInElement(ele, txt) {
  try {
    const EC = protractor.ExpectedConditions;
    await browser.wait(EC.textToBePresentInElementValue(ele, txt), 30000);
  }
  catch (error) {

  }
};

export async function waitForElementNotToBeClickable(ele) {
  const EC = protractor.ExpectedConditions;
  await browser.wait(EC.not(EC.elementToBeClickable(ele)), 30000);
};

export async function waitForExpectedConditionsUsingAndOperator(ele1, txt1, ele2, txt2) {
  const EC = await protractor.ExpectedConditions;
  const containsEC1 = await EC.textToBePresentInElementValue(ele1, txt1);
  const containsEC2 = await EC.textToBePresentInElementValue(ele2, txt2);
  await browser.wait(EC.and(containsEC1, containsEC2), 1000);
};

export async function waitForElement(ele) {
  const EC = await protractor.ExpectedConditions;
  await browser.wait(EC.visibilityOf(ele), 40000);
};