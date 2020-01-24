import { browser } from "protractor";
import { SystemsPage } from "../../systems/pages/systems.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { PricedItemsPage } from "../../summary/pricedItems/pages/priced-items.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { browserWaitUntilElementIsClickable } from "./browser-wait-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";

export async function navigateToEstimatesPage(): Promise<void> {
  const estimatesPage = new EstimatesPage(); 

  await browser.get(browser.baseUrl + '/estimates');
  const until = browser.ExpectedConditions;
  await browser.wait(until.or(
    until.elementToBeClickable(estimatesPage.createYourFirstEstimateButton),
    until.elementToBeClickable(estimatesPage.createEstimateButton)
), 120000)
}

export async function navigateToCloseoutPage(): Promise<void> {
  await browser.get(browser.baseUrl + '/closeout');
}

export async function navigateToSystemsPage(): Promise<void> {
  const systemsPage = new SystemsPage();

  await browser.get(browser.baseUrl + '/systems');
  await browserWaitUntilElementIsClickable(systemsPage.addSystemButton, 120000);
}

export async function navigateToTakeoffPage(): Promise<void> {
  const takeoffPage = new TakeoffPage();

  await browser.get(browser.baseUrl + '/takeoff');
  await browserWaitUntilElementIsClickable(takeoffPage.setScaleButton, 120000);
}

export async function navigateToTicksheetPage(): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await browser.get(browser.baseUrl + '/ticksheet');
  await browserWaitUntilElementIsClickable(ticksheetPage.startTakeoffButton, 120000);
}

export async function navigateToSummaryPage(): Promise<void> {
  const pricedItemsPage = new PricedItemsPage();

  await browser.get(browser.baseUrl + '/summary');
  await browserWaitUntilElementIsClickable(pricedItemsPage.closeoutLink, 1200000);
}

export async function navigateToDrawingsPage(): Promise<void> {
  const drawingsPage = new DrawingsPage();

  await browser.get(browser.baseUrl + '/drawings');
  await browserWaitUntilElementIsClickable(drawingsPage.selectSystemsButton, 1200000);
}