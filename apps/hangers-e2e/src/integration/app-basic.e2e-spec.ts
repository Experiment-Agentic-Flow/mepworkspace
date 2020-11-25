/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
import { browser, logging } from 'protractor';

describe('Basic Hanger test: ', async () => {
  const page = new AppPage();
  const browserWaitHelper = new BrowserWaitHelper();
  const sleepTime = 1000;
  const localhost = 'http://localhost:4200/';

  beforeEach(async () => {
    await page.navigateTo();
    browser
      .manage()
      .window()
      .maximize();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Test that the page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
    browser.sleep(3000);
  });

  //Add after updates are done: test to check if image container is dislayed

  //Test if the labels are visible on page

  it('Check that the "Select system(s)" label is visible on page', async () => {
    const selectSelectSystems = page.getSelectSystems(0);
    await browserWaitHelper.verifyElementVisibility(selectSelectSystems);
  });

  //remove comment after updates are done on the HTML page
  //   it('Check that the "Default preset" label is visible on page', async () => {
  //   const selectDefaultPreset= page.getDefaultPreset();
  //   await browserWaitHelper.verifyElementVisibility(selectDefaultPreset);
  // })

  // it('Check that the "Random preset 1" label is visible on page', async () => {
  //   const selectRandomPreset1= page.getRandomPreset1(0);
  //   await browserWaitHelper.verifyElementVisibility(selectRandomPreset1);
  //   page.getRandomPreset1(0).getText().then(function(text){
  //     console.log(text);
  //   })
  // })

  it('Check that the "Diameter" label is visible on page', async () => {
    const selectDiameter = page.getTableLabels(0);
    await browserWaitHelper.verifyElementVisibility(selectDiameter);
  });

  //remove comment after updates are done on the HTML page
  // it('Check that the "Maximal distance between hangers" label is visible on page', async () => {
  //   const selectMaximalDistanceBetweenHangers= page.getTableLabels(1);
  //   await browserWaitHelper.verifyElementVisibility(selectMaximalDistanceBetweenHangers);
  // })

  it('Check that the "Distribute with equal distances" label is visible on page', async () => {
    const selectDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
    await browserWaitHelper.verifyElementVisibility(selectDistributeWithEqualDistances);
  });

  //remove comment after updates are done on the HTML page
  // it('Check that the "Distance from fitting" label is visible on page', async () => {
  //   const selectDistanceFromFitting= page.getDistanceFromFitting();
  //   await browserWaitHelper.verifyElementVisibility(selectDistanceFromFitting);
  // })

  it('Check that the "Place" label is visible on page', async () => {
    const selectPlace = page.getPlace();
    await browserWaitHelper.verifyElementVisibility(selectPlace);
  });

  it('Check that the "Cancel" label is visible on page', async () => {
    const selectCancel = page.getCancel();
    await browserWaitHelper.verifyElementVisibility(selectCancel);
  });

  //Test that the labels are correctly translated on page

  it('Check that the "Select system(s)" label is correctly translated on page', async () => {
    const checkSelectSystems = page.getSelectSystems(0);
    const check_SelectSystems = 'Select system(s)';
    expect(checkSelectSystems.getText()).toBe(check_SelectSystems);
  });

  //remove comment after updates are done on the HTML page
  //   it('Check that the "Default preset" label is correctly translated on page', async () => {
  //   const checkDefaultPreset= page.getDefaultPreset();
  //   const check_DefaultPreset = 'Default preset';
  //   expect(checkDefaultPreset.getText()).toBe(check_DefaultPreset);
  // })

  // it('Check that the "Random preset 1" label is correctly translated on page', async () => {
  //   const checkRandomPreset1= page.getRandomPreset1(0);
  //   const check_RandomPreset1 = 'Random preset 1';
  //   expect(checkRandomPreset1.getText()).toBe(check_RandomPreset1);
  // })

  //remove comment after updates are done on the HTML page
  // it('Check that the "Diameter" label is correctly translated on page', async () => {
  //   const checkDiameter= page.getTableLabels(0);
  //   const check_Diameter = 'Diameter';
  //   expect(checkDiameter.getText()).toBe(check_Diameter);
  // })

  //remove comment after updates are done on the HTML page
  // it('Check that the "Maximal distance between hangers" label is correctly translated on page', async () => {
  //   const checkMaximalDistanceBetweenHangers= page.getTableLabels(1);
  //   const check_MaximalDistanceBetweenHangers = 'Maximal distance between hangers';
  //   expect(checkMaximalDistanceBetweenHangers.getText()).toBe(check_MaximalDistanceBetweenHangers);
  // })

  it('Check that the "Distribute with equal distances" label is correctly translated on page', async () => {
    const checkDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
    const check_DistributeWithEqualDistances = 'Distribute with equal distances';
    expect(checkDistributeWithEqualDistances.getText()).toBe(check_DistributeWithEqualDistances);
  });

  //remove comment after updates are done on the HTML page
  // it('Check that the "Distance from fitting" label is correctly translated on page', async () => {
  //   const checkDistanceFromFitting= page.getDistanceFromFitting();
  //   const check_DistanceFromFitting = 'Distance from fitting';
  //   expect(checkDistanceFromFitting.getText()).toBe(check_DistanceFromFitting);
  // })

  it('Check that the "Place" label is correctly translated on page', async () => {
    const checkPlace = page.getPlace();
    const check_Place = 'Place';
    expect(checkPlace.getText()).toBe(check_Place);
  });

  it('Check that the "Cancel" label is correctly translated on page', async () => {
    const checkCancel = page.getCancel();
    const check_Cancel = 'Cancel';
    expect(checkCancel.getText()).toBe(check_Cancel);
  });

  //dropdown menus tests

  afterEach(async () => {
    // Assert that there are no errors emitted from the browser
    const logs = await browser
      .manage()
      .logs()
      .get(logging.Type.BROWSER);
    expect(logs).not.toContain(
      jasmine.objectContaining({
        level: logging.Level.SEVERE
      } as logging.Entry)
    );
  });
});
