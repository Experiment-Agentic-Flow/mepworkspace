import { browser, protractor, ElementFinder } from 'protractor';

export async function waitForTextToBePresentInElement(ele: ElementFinder, txt) {
  try {
    const EC = await protractor.ExpectedConditions;
    await browser.wait(EC.textToBePresentInElementValue(ele, txt), 30000);
  } catch (error) {}
}

export async function waitForElementNotToBeClickable(ele: ElementFinder) {
  const EC = await protractor.ExpectedConditions;
  await browser.wait(EC.not(EC.elementToBeClickable(ele)), 30000);
}

export async function waitUntilElementIsPresent(ele: ElementFinder) {
  const EC = await protractor.ExpectedConditions;
  await browser.wait(EC.presenceOf(ele), 30000);
}

export async function waitForExpectedConditionsUsingAndOperator(ele1: ElementFinder, txt1: string, ele2: ElementFinder, txt2: string) {
  const EC = await protractor.ExpectedConditions;
  const containsEC1 = await EC.textToBePresentInElementValue(ele1, txt1);
  const containsEC2 = await EC.textToBePresentInElementValue(ele2, txt2);
  await browser.wait(EC.and(containsEC1, containsEC2), 1000);
}

export async function waitForElement(ele: ElementFinder) {
  const EC = await protractor.ExpectedConditions;
  await browser.wait(EC.visibilityOf(ele), 40000);
}

export async function browserWaitUntilStalenessOf(elementName: ElementFinder, timeout: number) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.stalenessOf(elementName), timeout);
}

export async function browserWaitUntilVisibilityOf(elementName: ElementFinder, timeout: number) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.visibilityOf(elementName), timeout);
}

export async function browserWaitUntilInvisibilityOf(elementName: ElementFinder, timeout: number) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.invisibilityOf(elementName), timeout);
}

export async function browserWaitUntilUrlIs(url: string, timeout: number) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.urlIs(url), timeout);
}

export async function browserWaitUntilElementIsClickable(elementName: ElementFinder, timeout: number) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.elementToBeClickable(elementName), timeout);
}

export async function browserWaitUntilNot(elementName: ElementFinder, timeout: number) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.elementToBeClickable(elementName), timeout);
}

export async function browserWaitUntilVisibilityOfUsingOr(condition1, condition2, timeout) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.or(condition1, condition2), timeout);
}

export async function browserWaitUntiTitleIs(title: string, timeout: number) {
  const until = await protractor.ExpectedConditions;
  await browser.wait(until.titleIs(title), timeout);
}
