/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
//Tests are commented until they are updated according to code changes
// import { AppPage } from '../support/app.po';
// import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
// import { browser, logging } from 'protractor';
// import { first } from 'rxjs/operators';

// describe('Basic Hanger test: ', () => {
//   const page = new AppPage();
//   const browserWaitHelper = new BrowserWaitHelper();
//   const sleepTime_500ms = 500;
//   const sleepTime_1s = 1000;
//   const localhost = 'http://localhost:4200/';

//   beforeEach(async () => {
//     await page.navigateTo();
//     browser
//       .manage()
//       .window()
//       .maximize();
//     await browser.waitForAngular();
//     await browser.driver.sleep(sleepTime_500ms);
//   });

//   it('Test that the page is running', async () => {
//     expect(browser.baseUrl).toEqual(localhost);
//     browser.sleep(3000);
//   });


  // //Add after updates are done: test to check if image container is dislayed

  // //Test if the labels are visible on page

  // it('Check that all labels are visible on page', async () => {

  //   //Check that the "(0 selected)" label is visible on page
  //   const selectSelectionLabel= page.getSelectionLabel();
  //   await browserWaitHelper.verifyElementVisibility(selectSelectionLabel);

  //   // Check that the "Default preset" label is visible on page
  //   // const selectDefaultPreset= page.getDefaultPreset();
  //   // await browserWaitHelper.verifyElementVisibility(selectDefaultPreset);

  //   // Check that the "Random preset 1" label is visible on page
  //   // const selectRandomPreset1= page.getRandomPreset1(0);
  //   // await browserWaitHelper.verifyElementVisibility(selectRandomPreset1);
  //   // page.getRandomPreset1(0).getText().then(function(text){
  //   //     console.log(text);
  //   //   })

  //   // Check that the "Diameter" label is visible on page
  //   const selectDiameter = page.getTableLabels(0);
  //   await browserWaitHelper.verifyElementVisibility(selectDiameter);

  //   // Check that the "Maximal distance between hangers" label is visible on page
  //   // const selectMaximalDistanceBetweenHangers= page.getTableLabels(1);
  //   // await browserWaitHelper.verifyElementVisibility(selectMaximalDistanceBetweenHangers);

  //   // Check that the "Distribute with equal distances" label is visible on page
  //   const selectDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
  //   await browserWaitHelper.verifyElementVisibility(selectDistributeWithEqualDistances);

  //   // Check that the "Distance from fitting" label is visible on page
  //   // const selectDistanceFromFitting= page.getDistanceFromFitting();
  //   // await browserWaitHelper.verifyElementVisibility(selectDistanceFromFitting);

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
  //   expect(await checkSelect).toEqual(check_Select);

  //   //Check that the "(0 selected)" label is correctly translated on page
  //   const checkSelectionLabel= page.getSelectionLabel();
  //   const check_SelectionLabel = '(0 selected)';
  //   expect(await checkSelectionLabel.getText()).toBe(check_SelectionLabel);


  //   // Check that the "Default preset" label is correctly translated on page
  //   // const checkDefaultPreset= page.getDefaultPreset();
  //   // const check_DefaultPreset = 'Default preset';
  //   // expect(await checkDefaultPreset.getText()).toBe(check_DefaultPreset);

  //   // Check that the "Random preset 1" label is correctly translated on page
  //   // const checkRandomPreset1= page.getRandomPreset1(0);
  //   // const check_RandomPreset1 = 'Random preset 1';
  //   // expect(await checkRandomPreset1.getText()).toBe(check_RandomPreset1);

  //   // Check that the "Diameter" label is correctly translated on page
  //   // const checkDiameter= page.getTableLabels(0);
  //   // const check_Diameter = 'Diameter';
  //   // expect(await checkDiameter.getText()).toBe(check_Diameter);

  //   // Check that the "Maximal distance between hangers" label is correctly translated on page
  //   // const checkMaximalDistanceBetweenHangers= page.getTableLabels(1);
  //   // const check_MaximalDistanceBetweenHangers = 'Maximal distance between hangers';
  //   // expect(await checkMaximalDistanceBetweenHangers.getText()).toBe(check_MaximalDistanceBetweenHangers);

  //   // Check that the "Distribute with equal distances" label is correctly translated on page
  //   const checkDistributeWithEqualDistances = page.getDistributeWithEqualDistances();
  //   const check_DistributeWithEqualDistances = 'Distribute with equal distances';
  //   expect(await checkDistributeWithEqualDistances.getText()).toBe(check_DistributeWithEqualDistances);

  //   // Check that the "Distance from fitting" label is correctly translated on page
  //   // const checkDistanceFromFitting= page.getDistanceFromFitting();
  //   // const check_DistanceFromFitting = 'Distance from fitting';
  //   // expect(await checkDistanceFromFitting.getText()).toBe(check_DistanceFromFitting);

  //   // Check that the "Place" label is correctly translated on page
  //   const checkPlace = page.getPlace();
  //   const check_Place = 'Place';
  //   expect(await checkPlace.getText()).toBe(check_Place);

  //   // Check that the "Cancel" label is correctly translated on page
  //   const checkCancel = page.getCancel();
  //   const check_Cancel = 'Cancel';
  //   expect(await checkCancel.getText()).toBe(check_Cancel);
  // });

  // it('Check that the Select placeholder is present/not present on the DOM', async () => {
  //   const checkSelectVisible = page.getSelectVisible();
  //   const checkSelectInvisible = page.getSelectInvisible();
  //   await browserWaitHelper.verifyElementPresence(checkSelectVisible);
  //   await browserWaitHelper.verifyElementToNotBePresent(checkSelectInvisible);
  // })

  // //dropdown menus tests
  // // "Select" dropdown tests
  // it('Check that the "Select" dropdown icon is visible on page and clickable', async () => {
  //   const iconSelect = page.getSelectDropDownIcon();
  //   await browserWaitHelper.verifyElementVisibility(iconSelect);
  //   await browserWaitHelper.waitForElementToBeClickable(iconSelect);
  // });

  // it('Check that when "Select" icon is clicked repeatedly, the dropdown menu appears/disappears', async () => {
  //   const selectSelect = page.getSelectDropDownIcon();
  //   const checkSelectDropDown_Visible = page.getSelectDropDownMenu_Visible();
  //   const checkSelectDropDown_Invisible = page.getSelectDropDownMenu_Invisible();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await browserWaitHelper.verifyElementToNotBePresent(checkSelectDropDown_Visible);
  //   await browserWaitHelper.verifyElementToNotBePresent(checkSelectDropDown_Invisible);

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await browserWaitHelper.verifyElementVisibility(checkSelectDropDown_Visible);

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await browserWaitHelper.verifyElementPresence(checkSelectDropDown_Invisible);

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await browserWaitHelper.verifyElementVisibility(checkSelectDropDown_Visible);

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await browserWaitHelper.verifyElementPresence(checkSelectDropDown_Invisible);
  // });

  // it('Check that the "Select" dropdown menu has four options', async () => {
  //   const selectSelect = page.getSelectDropDownIcon();
  //   await selectSelect.click();
  //   const countSelectDropDownMenu_Options = page.getSelectDropDownMenu_Options();
  //   const index = await page.getSelectDropDownMenu_Options().count();
  //   expect (index).toBe(4);

  //   const listItems=[
  //     "System(s) of selected elements",
  //     "Selected elements",
  //     "Current view",
  //     "Entire model",
  //   ]

  //   for (let i = 0; i < index; i++) {
  //   await page
  //          .getSelectDropDownMenu_Options()
  //          .get(i)
  //          .getText().then(function(text){
  //           expect (text).toBe(listItems[i]);
  //              })
  //             }
  // });

  // it('Check that the "Select" dropdown menu does not have empty items', async () => {
  //   const selectSelect = page.getSelectDropDownIcon();
  //   await selectSelect.click();
  //   const index = await page.getSelectDropDownMenu_Options().count();

  //   for (let i = 0; i < index; i++) {
  //     expect(
  //       await page
  //         .getSelectDropDownMenu_Options()
  //         .get(i)
  //         .getText()
  //     ).not.toEqual(page.stringEmpty);
  //   }
  // });

  // it('Check that all "Select" dropdown menu options can be selected one by one', async () => {
  //   const selectSelect = page.getSelectDropDownIcon();
  //   const countSelectDropDownMenu_Options = page.getSelectDropDownMenu_Options();

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await countSelectDropDownMenu_Options.first().click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   const checkSelectFirstOption= await page.getHiddenValue();
  //   const check_Select_firstOption = [ 'SELECTELEMENTSSYSTEM', 'System(s) of selected elements' ];
  //   expect(checkSelectFirstOption).toEqual(check_Select_firstOption);

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await countSelectDropDownMenu_Options.get(1).click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   const checkSelectSecondOption= await page.getHiddenValue();
  //   const check_Select_SecondOption = [ 'SELECTELEMENTS', 'Selected elements' ];
  //   expect(checkSelectSecondOption).toEqual(check_Select_SecondOption);

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   countSelectDropDownMenu_Options.get(2).click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   const checkSelectThirdOption= await page.getHiddenValue();
  //   const check_Select_ThirdOption = [ 'SELECTVIEW', 'Current view' ];
  //   expect(checkSelectThirdOption).toEqual(check_Select_ThirdOption);

  //   await selectSelect.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await countSelectDropDownMenu_Options.last().click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   const checkSelectFourthOption= await page.getHiddenValue();
  //   const check_Select_FourthOption = [ 'SELECTMODEL', 'Entire model' ];
  //   expect(checkSelectFourthOption).toEqual(check_Select_FourthOption);
  // });

  // // "Random preset" dropdown tests

  // it('Check that the "Random preset" dropdown is clickable', async () => {
  //   const selectRandomPreset1 = page.getRandomPreset1(0);
  //   await browserWaitHelper.waitForElementToBeClickable(selectRandomPreset1);
  // });

  // // it('Check that when "Random preset" dropdown is clicked repeatedly, the dropdown menu appears/disappears', async () => {
  // //   const selectRandomPreset1= page.getRandomPreset1(0);
  // //   const checkRandomPreset_notVisible = page.getRandomPreset1_notVisible();
  // //   const checkRandomPreset_Visible = page.getRandomPreset1_Visible();
  // //   await browserWaitHelper.verifyElementInvisibility(checkRandomPreset_notVisible);

  // //   selectRandomPreset1.click();
  // //   await browser.driver.sleep(sleepTime);
  // //   await browserWaitHelper.verifyElementVisibility(checkRandomPreset_Visible);

  // //   selectRandomPreset1.click();
  // //   await browser.driver.sleep(sleepTime);
  // //   await browserWaitHelper.verifyElementInvisibility(checkRandomPreset_notVisible);

  // //   selectRandomPreset1.click();
  // //   await browser.driver.sleep(sleepTime);
  // //   await browserWaitHelper.verifyElementVisibility(checkRandomPreset_Visible);

  // //   selectRandomPreset1.click();
  // //   await browser.driver.sleep(sleepTime);
  // //   await browserWaitHelper.verifyElementInvisibility(checkRandomPreset_notVisible);
  // // })

  // // it('Check that the "Random preset" dropdown menu has five options', async () => {
  // //   const selectRandomPreset1= page.getRandomPreset1(0);
  // //   selectRandomPreset1.click();
  // //   const countRandomPresetMenu_Options = page.getRandomPresetDropDownMenu_Options();
  // //   expect(countRandomPresetMenu_Options.count()).toBe(5);
  // // });

  // // it('Check that the "Random preset" dropdown menu does not have empty items', async () => {
  // //   const selectRandomPreset1= page.getRandomPreset1(0);
  // //   selectRandomPreset1.click();
  // //   const index = page.getRandomPresetDropDownMenu_Options().count();
  // //   for (let i = 0; i < index; i++) {
  // //     expect(
  // //       await page
  // //         .getRandomPresetDropDownMenu_Options()
  // //         .get(i)
  // //         .getText()
  // //     ).not.toEqual(page.stringEmpty);
  // //   }
  // // });

  // // it('Check that all "Random preset"  dropdown menu options can be selected one by one', async () => {
  // //   const selectRandomPreset1= page.getRandomPreset1(0);
  // //   const countRandomPresetMenu_Options = page.getRandomPresetDropDownMenu_Options();
  // //   expect(selectRandomPreset1.getText()).toBe('Random preset 1');
  // //   selectRandomPreset1.click();
  // //   countRandomPresetMenu_Options.get(1).click();
  // //   await browser.driver.sleep(sleepTime);
  // //   expect(selectRandomPreset1.getText()).toBe('Random preset 2');

  // //   selectRandomPreset1.click();
  // //   countRandomPresetMenu_Options.get(2).click();
  // //   await browser.driver.sleep(sleepTime);
  // //   expect(selectRandomPreset1.getText()).toBe('Random preset 3');

  // //   selectRandomPreset1.click();
  // //   countRandomPresetMenu_Options.get(3).click();
  // //   await browser.driver.sleep(sleepTime);
  // //   expect(selectRandomPreset1.getText()).toBe('Random preset 4');

  // //   selectRandomPreset1.click();
  // //   countRandomPresetMenu_Options.get(4).click();
  // //   await browser.driver.sleep(sleepTime);
  // //   expect(selectRandomPreset1.getText()).toBe('Random preset 5');

  // //   selectRandomPreset1.click();
  // //   countRandomPresetMenu_Options.first().click();
  // //   await browser.driver.sleep(sleepTime);
  // //   expect(selectRandomPreset1.getText()).toBe('Random preset 1');
  // // });

  // it('Check that the check box is present and clickable', async () => {
  //   //to update after code is changed
  //   const selectCheckBox = page.getSelectCheckBox();
  //   await browserWaitHelper.verifyElementVisibility(selectCheckBox);
  //   await selectCheckBox.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await selectCheckBox.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await selectCheckBox.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  //   await selectCheckBox.click();
  //   await browser.driver.sleep(sleepTime_500ms);
  // });

  // afterEach(async () => {
  //   // Assert that there are no errors emitted from the browser
  //   const logs = await browser
  //     .manage()
  //     .logs()
  //     .get(logging.Type.BROWSER);
  //   expect(logs).not.toContain(
  //     jasmine.objectContaining({
  //       level: logging.Level.SEVERE
  //     } as logging.Entry)
  //   );
  // });
// });
