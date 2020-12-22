import { first } from 'rxjs/operators';
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
import { browser, logging } from 'protractor';

describe('Basic Hanger test: ', async () => {
  const page = new AppPage();
  const browserWaitHelper = new BrowserWaitHelper();
  const sleepTime = 500;
  const sleepTime_1s = 1000;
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

  it('Check that all labels are visible on page', async () => {

    // Check that the "Default preset" label is visible on page
    // const selectDefaultPreset= page.getDefaultPreset();
    // await browserWaitHelper.verifyElementVisibility(selectDefaultPreset);

    // Check that the "Random preset 1" label is visible on page
    // const selectRandomPreset1= page.getRandomPreset1(0);
    // await browserWaitHelper.verifyElementVisibility(selectRandomPreset1);
    // page.getRandomPreset1(0).getText().then(function(text){
    //     console.log(text);
    //   })

    // Check that the "Diameter" label is visible on page
    const selectDiameter = page.getTableLabels(0);
    await browserWaitHelper.verifyElementVisibility(selectDiameter);

    // Check that the "Maximal distance between hangers" label is visible on page
    // const selectMaximalDistanceBetweenHangers= page.getTableLabels(1);
    // await browserWaitHelper.verifyElementVisibility(selectMaximalDistanceBetweenHangers);

    // Check that the "Distribute with equal distances" label is visible on page
    const selectDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
    await browserWaitHelper.verifyElementVisibility(selectDistributeWithEqualDistances);

    // Check that the "Distance from fitting" label is visible on page
    // const selectDistanceFromFitting= page.getDistanceFromFitting();
    // await browserWaitHelper.verifyElementVisibility(selectDistanceFromFitting);

    // Check that the "Place" label is visible on page
    const selectPlace = page.getPlace();
    await browserWaitHelper.verifyElementVisibility(selectPlace);

    // Check that the "Cancel" label is visible on page
    const selectCancel = page.getCancel();
    await browserWaitHelper.verifyElementVisibility(selectCancel);
  });

  //Test that the labels are correctly translated on page

  it('Check that all labels are correctly translated on page', async () => {
    // Check that the "Select system(s)" label is correctly translated on page
    const checkSelectSystems = page.getSelectSystemsText();
    const check_SelectSystems = 'Select system(s)';
    expect(checkSelectSystems).toEqual(check_SelectSystems);

    // Check that the "Default preset" label is correctly translated on page
    // const checkDefaultPreset= page.getDefaultPreset();
    // const check_DefaultPreset = 'Default preset';
    // expect(checkDefaultPreset.getText()).toBe(check_DefaultPreset);

    // Check that the "Random preset 1" label is correctly translated on page
    // const checkRandomPreset1= page.getRandomPreset1(0);
    // const check_RandomPreset1 = 'Random preset 1';
    // expect(checkRandomPreset1.getText()).toBe(check_RandomPreset1);

    // Check that the "Diameter" label is correctly translated on page
    // const checkDiameter= page.getTableLabels(0);
    // const check_Diameter = 'Diameter';
    // expect(checkDiameter.getText()).toBe(check_Diameter);

    // Check that the "Maximal distance between hangers" label is correctly translated on page
    // const checkMaximalDistanceBetweenHangers= page.getTableLabels(1);
    // const check_MaximalDistanceBetweenHangers = 'Maximal distance between hangers';
    // expect(checkMaximalDistanceBetweenHangers.getText()).toBe(check_MaximalDistanceBetweenHangers);

    // Check that the "Distribute with equal distances" label is correctly translated on page
    const checkDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
    const check_DistributeWithEqualDistances = 'Distribute with equal distances';
    expect(checkDistributeWithEqualDistances.getText()).toBe(check_DistributeWithEqualDistances);

    // Check that the "Distance from fitting" label is correctly translated on page
    // const checkDistanceFromFitting= page.getDistanceFromFitting();
    // const check_DistanceFromFitting = 'Distance from fitting';
    // expect(checkDistanceFromFitting.getText()).toBe(check_DistanceFromFitting);

    // Check that the "Place" label is correctly translated on page
    const checkPlace = page.getPlace();
    const check_Place = 'Place';
    expect(checkPlace.getText()).toBe(check_Place);

    // Check that the "Cancel" label is correctly translated on page
    const checkCancel = page.getCancel();
    const check_Cancel = 'Cancel';
    expect(checkCancel.getText()).toBe(check_Cancel);
  });

  it('Check that the Select systems(s) placeholder is present/not present on the DOM', async () => {
    const checkSelectSystemsVisible = page.getSelectSystemsVisible();
    const checkSelectSystemsInvisible = page.getSelectSystemsInvisible();
    await browserWaitHelper.verifyElementPresence(checkSelectSystemsVisible);
    await browserWaitHelper.verifyElementToNotBePresent(checkSelectSystemsInvisible);
  })

  //dropdown menus tests
  // "Select system(s)" dropdown tests
  it('Check that the "Select system(s)" dropdown icon is visible on page and clickable', async () => {
    const iconSelectSystems = page.getSelectSystemsDropDownIcon();
    await browserWaitHelper.verifyElementVisibility(iconSelectSystems);
    await browserWaitHelper.waitForElementToBeClickable(iconSelectSystems);
  });

  it('Check that when "Select system(s)" icon is clicked repeatedly, the dropdown menu appears/disappears', async () => {
    const selectSelectSystems = page.getSelectSystemsDropDownIcon();
    const checkSelectSystemsDropDown_Visible = page.getSelectSystemsDropDownMenu_Visible();
    const checkSelectSystemsDropDown_Invisible = page.getSelectSystemsDropDownMenu_Invisible();
    await browser.driver.sleep(sleepTime);
    await browserWaitHelper.verifyElementToNotBePresent(checkSelectSystemsDropDown_Visible);
    await browserWaitHelper.verifyElementToNotBePresent(checkSelectSystemsDropDown_Invisible);

    selectSelectSystems.click();
    await browser.driver.sleep(sleepTime_1s);
    await browser.driver.sleep(sleepTime_1s);
    await browserWaitHelper.verifyElementVisibility(checkSelectSystemsDropDown_Visible);
    await browserWaitHelper.verifyElementToNotBePresent(checkSelectSystemsDropDown_Invisible);

    selectSelectSystems.click();
    await browser.driver.sleep(sleepTime_1s);
    await browser.driver.sleep(sleepTime_1s);
    await browserWaitHelper.verifyElementPresence(checkSelectSystemsDropDown_Invisible);

    selectSelectSystems.click();
    await browser.driver.sleep(sleepTime_1s);
    await browser.driver.sleep(sleepTime_1s);
    await browserWaitHelper.verifyElementVisibility(checkSelectSystemsDropDown_Visible);
    await browserWaitHelper.verifyElementToNotBePresent(checkSelectSystemsDropDown_Invisible);

    selectSelectSystems.click();
    await browser.driver.sleep(sleepTime_1s);
    await browser.driver.sleep(sleepTime_1s);
    await browserWaitHelper.verifyElementPresence(checkSelectSystemsDropDown_Invisible);
  });

  it('Check that the "Select system(s)" dropdown menu has four options', async () => {
    const selectSelectSystems = page.getSelectSystemsDropDownIcon();
    selectSelectSystems.click();
    const countSelectSystemsDropDownMenu_Options = page.getSelectSystemsDropDownMenu_Options();
    expect(countSelectSystemsDropDownMenu_Options.count()).toBe(4);
  });

  it('Check that the "Select system(s)" dropdown menu does not have empty items', async () => {
    const selectSelectSystems = page.getSelectSystemsDropDownIcon();
    selectSelectSystems.click();
    const index = await page.getSelectSystemsDropDownMenu_Options().count();
    for (let i = 0; i < index; i++) {
      expect(
        await page
          .getSelectSystemsDropDownMenu_Options()
          .get(i)
          .getText()
      ).not.toEqual(page.stringEmpty);
    }
  });

  // it('Check that all "Select system(s)" dropdown menu options can be selected one by one', async () => {
  //   const selectSelectSystems = page.getSelectSystemsDropDownIcon();
  //   const countSelectSystemsDropDownMenu_Options = page.getSelectSystemsDropDownMenu_Options();
  //   selectSelectSystems.click();
  //   countSelectSystemsDropDownMenu_Options.first().click();
  //   await browser.driver.sleep(sleepTime);
  //   const checkSelectSystems = page.getSelectSystems();
  //   //expect(checkSelectSystems.getText()).toBe('System(s) of selected elements');

  //   selectSelectSystems.click();
  //   countSelectSystemsDropDownMenu_Options.get(1).click();
  //   //expect(checkSelectSystems.getText()).toBe('Selected elements');

  //   selectSelectSystems.click();
  //   countSelectSystemsDropDownMenu_Options.get(2).click();
  //   //expect(checkSelectSystems.getText()).toBe('Current view');

  //   selectSelectSystems.click();
  //   countSelectSystemsDropDownMenu_Options.last().click();
  //   //expect(checkSelectSystems.getText()).toBe('Entire model');
  // });

  // "Random preset" dropdown tests

  it('Check that the "Random preset" dropdown is clickable', async () => {
    const selectRandomPreset1 = page.getRandomPreset1(0);
    await browserWaitHelper.waitForElementToBeClickable(selectRandomPreset1);
  });

  // it('Check that when "Random preset" dropdown is clicked repeatedly, the dropdown menu appears/disappears', async () => {
  //   const selectRandomPreset1= page.getRandomPreset1(0);
  //   const checkRandomPreset_notVisible = page.getRandomPreset1_notVisible();
  //   const checkRandomPreset_Visible = page.getRandomPreset1_Visible();
  //   await browserWaitHelper.verifyElementInvisibility(checkRandomPreset_notVisible);

  //   selectRandomPreset1.click();
  //   await browser.driver.sleep(sleepTime);
  //   await browserWaitHelper.verifyElementVisibility(checkRandomPreset_Visible);

  //   selectRandomPreset1.click();
  //   await browser.driver.sleep(sleepTime);
  //   await browserWaitHelper.verifyElementInvisibility(checkRandomPreset_notVisible);

  //   selectRandomPreset1.click();
  //   await browser.driver.sleep(sleepTime);
  //   await browserWaitHelper.verifyElementVisibility(checkRandomPreset_Visible);

  //   selectRandomPreset1.click();
  //   await browser.driver.sleep(sleepTime);
  //   await browserWaitHelper.verifyElementInvisibility(checkRandomPreset_notVisible);
  // })

  // it('Check that the "Random preset" dropdown menu has five options', async () => {
  //   const selectRandomPreset1= page.getRandomPreset1(0);
  //   selectRandomPreset1.click();
  //   const countRandomPresetMenu_Options = page.getRandomPresetDropDownMenu_Options();
  //   expect(countRandomPresetMenu_Options.count()).toBe(5);
  // });

  // it('Check that the "Random preset" dropdown menu does not have empty items', async () => {
  //   const selectRandomPreset1= page.getRandomPreset1(0);
  //   selectRandomPreset1.click();
  //   const index = page.getRandomPresetDropDownMenu_Options().count();
  //   for (let i = 0; i < index; i++) {
  //     expect(
  //       await page
  //         .getRandomPresetDropDownMenu_Options()
  //         .get(i)
  //         .getText()
  //     ).not.toEqual(page.stringEmpty);
  //   }
  // });

  // it('Check that all "Random preset"  dropdown menu options can be selected one by one', async () => {
  //   const selectRandomPreset1= page.getRandomPreset1(0);
  //   const countRandomPresetMenu_Options = page.getRandomPresetDropDownMenu_Options();
  //   expect(selectRandomPreset1.getText()).toBe('Random preset 1');
  //   selectRandomPreset1.click();
  //   countRandomPresetMenu_Options.get(1).click();
  //   await browser.driver.sleep(sleepTime);
  //   expect(selectRandomPreset1.getText()).toBe('Random preset 2');

  //   selectRandomPreset1.click();
  //   countRandomPresetMenu_Options.get(2).click();
  //   await browser.driver.sleep(sleepTime);
  //   expect(selectRandomPreset1.getText()).toBe('Random preset 3');

  //   selectRandomPreset1.click();
  //   countRandomPresetMenu_Options.get(3).click();
  //   await browser.driver.sleep(sleepTime);
  //   expect(selectRandomPreset1.getText()).toBe('Random preset 4');

  //   selectRandomPreset1.click();
  //   countRandomPresetMenu_Options.get(4).click();
  //   await browser.driver.sleep(sleepTime);
  //   expect(selectRandomPreset1.getText()).toBe('Random preset 5');

  //   selectRandomPreset1.click();
  //   countRandomPresetMenu_Options.first().click();
  //   await browser.driver.sleep(sleepTime);
  //   expect(selectRandomPreset1.getText()).toBe('Random preset 1');
  // });

  it('Check that the check box is present and clickable', async () => {
    //to update after code is changed
    const selectCheckBox = page.getSelectCheckBox();
    await browserWaitHelper.verifyElementVisibility(selectCheckBox);
    selectCheckBox.click();
    await browser.driver.sleep(sleepTime);
    selectCheckBox.click();
    await browser.driver.sleep(sleepTime);
    selectCheckBox.click();
    await browser.driver.sleep(sleepTime);
    selectCheckBox.click();
    await browser.driver.sleep(sleepTime);
  });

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
