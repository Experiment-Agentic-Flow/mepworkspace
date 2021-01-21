import { browser } from "protractor";
import { SystemsPage } from "../../systems/pages/systems.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { PricedItemsPage } from "../../summary/pricedItems/pages/priced-items.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { browserWaitUntilElementIsClickable } from "./browser-wait-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { RegionPage } from "../../../../hceu/region-selection/pages/region.page";
import { CustomersPage } from "../../../app/pages/customers.page";
import { TermsOfServicePage } from "../../../app/pages/terms-of-service.page";
import { ContactsPage } from "../../contacts/pages/contactsPage";
import { SitesPage } from "../../sites/pages/sitesPage";
import { FullscreenTakeoff } from "../../fullscreen-takeoff/pages/fullscreen-takeoff.page";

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
  // const currentUrl = await browser.getCurrentUrl();
  // if (currentUrl !== browser.baseUrl + '/closeout') {
    await browser.get(browser.baseUrl + '/closeout');
  //}
}

export async function navigateToSystemsPage(): Promise<void> {
  const systemsPage = new SystemsPage();

  await browser.get(browser.baseUrl + '/systems');
  await browserWaitUntilElementIsClickable(systemsPage.addSystemButton, 120000);
}

export async function navigateToTakeoffPage(): Promise<void> {
  const takeoffPage = new TakeoffPage();

  await browser.get(browser.baseUrl + '/takeoff');
  const until = browser.ExpectedConditions;
  await browser.wait(until.or(
    until.elementToBeClickable(takeoffPage.setScaleButton),
    until.elementToBeClickable(takeoffPage.startTakeoffButton)
  ), 120000)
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
  await browserWaitUntilElementIsClickable(drawingsPage.browseFilesButton, 10000);
}

export async function navigateToScheduleItemsPage(): Promise<void> {
  const drawingsPage = new DrawingsPage();

  await browser.get(browser.baseUrl + '/estimate-setup/scheduleitems');
  await browserWaitUntilElementIsClickable(drawingsPage.nextSystemsButton, 1200000);
}

export async function navigateToRegionPage(): Promise<void> {
  const regionPage = new RegionPage();

  await browser.get(browser.baseUrl + '/region');
  await browserWaitUntilElementIsClickable(regionPage.regionDropDown, 1200000);
}

export async function navigateToCustomerPage(): Promise<void> {
  const customersPage = new CustomersPage();

  await browser.get(browser.baseUrl + '/customers');
  await browserWaitUntilElementIsClickable(customersPage.selectCustomersBox, 1200000);
}

export async function navigateToEULAPage(): Promise<void> {
  const termsOfServicePage = new TermsOfServicePage();

  await browser.get(browser.baseUrl + '/eula');
  await browserWaitUntilElementIsClickable(termsOfServicePage.acceptButton, 1200000);
}

export async function navigateToContactsPage(): Promise<void> {
  const contactsPage = new ContactsPage();
  
  await browser.get(browser.baseUrl + '/contacts');
  await browserWaitUntilElementIsClickable(contactsPage.createNewButton, 1200000);
}

export async function navigateToSitesPage(): Promise<void> {
  const sitesPage = new SitesPage();
  
  await browser.get(browser.baseUrl + '/sites');
  await browserWaitUntilElementIsClickable(sitesPage.createNewButton, 1200000);
}
export async function navigateToFullscreenTakeoffPage(): Promise<void> {
  const fullscreenTakeoff = new FullscreenTakeoff();

  await browser.get(browser.baseUrl + '/estimate-takeoff');
  await browserWaitUntilElementIsClickable(fullscreenTakeoff.searchIcon, 1200000);
}