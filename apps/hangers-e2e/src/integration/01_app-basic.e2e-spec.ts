/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
import { browser, logging } from 'protractor';
describe('Basic Hanger test: ', () => {
  const page = new AppPage();
  const browserWaitHelper = new BrowserWaitHelper();
  const sleepTime_500ms = 500;
  const localhost = 'http://localhost:4200/';

  beforeEach(async () => {
    await page.navigateTo();
    browser.manage().window().maximize();
    await browser.waitForAngularEnabled();
    await browser.driver.sleep(sleepTime_500ms);
  });

  it('Test that the page is running', async () => {
    expect(browser.baseUrl).toEqual(localhost);
    browser.sleep(3000);
  });

  //Add after updates are done: test to check if image container is dislayed
  //Test if the labels are visible on page

  // it('Check that all labels are visible on page', async () => {
  //   //Check that the "Select" label is visible on page
  //   const selectSelect = page.getSelectText();
  //   await browserWaitHelper.verifyElementVisibility(selectSelect);

  //   //Check that the "(0 selected)" label is visible on page
  //   const selectSelectionLabel = page.getSelectionLabel();
  //   await browserWaitHelper.verifyElementVisibility(selectSelectionLabel);

  //   // Check that the "Diameters and distances" label is visible on page
  //   const selectDiametersDistances = page.getDiametersDistances();
  //   await browserWaitHelper.verifyElementVisibility(selectDiametersDistances);

  //   // Check that the "Diameter" label is visible on page
  //   const selectDiameter = page.getDiameter();
  //   await browserWaitHelper.verifyElementVisibility(selectDiameter);

  //   // Check that the "Maximal distance between hangers" label is visible on page
  //   const selectMaximalDistanceBetweenHangers = page.getMaximalDistanceBetweenHangers();
  //   await browserWaitHelper.verifyElementVisibility(selectMaximalDistanceBetweenHangers);

  //   // Check that the "Distribute with equal distances" label is visible on page
  //   const selectDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
  //   await browserWaitHelper.verifyElementVisibility(selectDistributeWithEqualDistances);

  //   // Check that the "Distance from fitting" label is visible on page
  //   const selectDistanceFromFitting = page.getDistanceFromFitting();
  //   await browserWaitHelper.verifyElementVisibility(selectDistanceFromFitting);

  //   // Check that the "Place" label is visible on page
  //   const selectPlace = page.getPlace();
  //   await browserWaitHelper.verifyElementVisibility(selectPlace);

  //   // Check that the "Cancel" label is visible on page
  //   const selectCancel = page.getCancel();
  //   await browserWaitHelper.verifyElementVisibility(selectCancel);
  // });

  // //Test that the labels are correctly translated on page

  // it('Check that all labels are correctly translated on page', async () => {
  //   // Check that the "Select" label is correctly translated on page
  //   const checkSelect = page.getSelectText();
  //   const check_Select = 'Select';
  //   expect(await checkSelect.getText()).toBe(check_Select);

  //   //Check that the "(0 selected)" label is correctly translated on page
  //   const checkSelectionLabel = page.getSelectionLabel();
  //   const check_SelectionLabel = '(0 selected)';
  //   expect(await checkSelectionLabel.getText()).toBe(check_SelectionLabel);

  //   // Check that the "Diameters and distances" label is correctly translated on page
  //   const checkDiametersDistances = page.getDiametersDistances();
  //   const check_DiametersDistances = 'Diameters and distances';
  //   expect(await checkDiametersDistances.getText()).toBe(check_DiametersDistances);

  //   // Check that the "Please select..." label is correctly translated on page
  //   const checkPleaseSelectPlaceholder = page.getPresetPlaceholder();
  //   const check_PleaseSelectPlaceholder = 'Please select...';
  //   expect(await checkPleaseSelectPlaceholder).toEqual(check_PleaseSelectPlaceholder);

  //   // Check that the "Diameter" label is correctly translated on page
  //   const checkDiameter = page.getDiameter();
  //   const check_Diameter = 'Diameter (mm)';
  //   expect(await checkDiameter.getText()).toBe(check_Diameter);

  //   // Check that the "Maximal distance between hangers" label is correctly translated on page
  //   const checkMaximalDistanceBetweenHangers = page.getMaximalDistanceBetweenHangers();
  //   const check_MaximalDistanceBetweenHangers = 'Maximal distance between hangers (m)';
  //   expect(await checkMaximalDistanceBetweenHangers.getText()).toBe(check_MaximalDistanceBetweenHangers);

  //   // Check that the "Distribute with equal distances" label is correctly translated on page
  //   const checkDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
  //   const check_DistributeWithEqualDistances = 'Distribute with equal distances';
  //   expect(await checkDistributeWithEqualDistances.getText()).toBe(check_DistributeWithEqualDistances);

  //   // Check that the "Distance from fitting" label is correctly translated on page
  //   const checkDistanceFromFitting = page.getDistanceFromFitting();
  //   const check_DistanceFromFitting = 'Distance from fitting';
  //   expect(await checkDistanceFromFitting.getText()).toBe(check_DistanceFromFitting);

  //   // Check that the "Place" label is correctly translated on page
  //   const checkPlace = page.getPlace();
  //   const check_Place = 'Place';
  //   expect(await checkPlace.getText()).toBe(check_Place);

  //   // Check that the "Cancel" label is correctly translated on page
  //   const checkCancel = page.getCancel();
  //   const check_Cancel = 'Cancel';
  //   expect(await checkCancel.getText()).toBe(check_Cancel);
  // });

  // it('Check that the "Distribute with equal distances" icon is visible on page, hoverable and clickable', async () => {
  //   //Check that the icon is visible
  //   const iconDistributeWithEqualDistances = page.getDistributeWithEqualDistancesIcon();
  //   await browserWaitHelper.verifyElementVisibility(iconDistributeWithEqualDistances);

  //   //Check that the icon is hoverable
  //   await browser.actions().mouseMove(page.getDistributeWithEqualDistances()).perform();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   expect(await page.getDistributeWithEqualDistancesHoverON()).toEqual("false");

  //   await browser.actions().mouseMove(page.getDistanceFromFitting()).perform();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   expect(await page.getDistributeWithEqualDistancesHoverOFF()).toEqual("false");

  //   //Check that the icon is clickable
  //   await browserWaitHelper.waitForElementToBeClickable(iconDistributeWithEqualDistances);

  //   await iconDistributeWithEqualDistances.click();
  //   const checkDistributeWithEqualDistancesClickedON = page.getDistributeWithEqualDistancesClickedON();
  //   expect(await checkDistributeWithEqualDistancesClickedON).toEqual("true");

  //   await iconDistributeWithEqualDistances.click();
  //   const checkDistributeWithEqualDistancesClickedOFF = page.getDistributeWithEqualDistancesClickedOFF();
  //   expect(await checkDistributeWithEqualDistancesClickedOFF).toEqual("false");
  // });

  // afterEach(async () => {
  //   // Assert that there are no errors emitted from the browser
  //   const logs = await browser.manage().logs().get(logging.Type.BROWSER);
  //   expect(logs).not.toContain(
  //     jasmine.objectContaining({
  //       level: logging.Level.SEVERE,
  //     } as logging.Entry)
  //   );
  // });
});
