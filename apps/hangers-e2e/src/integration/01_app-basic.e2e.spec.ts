/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '@playwright/test';
import { AppPage } from '../support/app.po';
import { test } from '../../playwright.base';

test.describe('Basic Hanger test: ', () => {
  const sleepTime_500ms = 500;
  let pageObject: AppPage;

  test.beforeAll(async () => {
    pageObject = new AppPage();
  });

  test.beforeEach(async ({ page }) => {
    pageObject.page = page;
    const computedUrl = pageObject.computeUrl();
    await pageObject.navigateTo(computedUrl);
  });

  test('Test that the page is running', async () => {
    const computedUrl = pageObject.computeUrl();
    await pageObject.navigateTo(computedUrl);
    await pageObject.page.waitForTimeout(3000);
  });

  //Add after updates are done: test to check if image container is dislayed
  //Test if the labels are visible on page

  test('Check that all labels are visible on page', async () => {
    //Check that the "Select" label is visible on page
    const selectSelect = await pageObject.getSelectText();
    expect(selectSelect).toBeVisible();

    //Check that the "(0 elements selected)" label is visible on page
    const selectSelectionLabel = await pageObject.getSelectionLabel();
    expect(selectSelectionLabel).toBeVisible();

    // Check that the "Diameters and distances" label is visible on page
    const selectDiametersDistances = await pageObject.getDiametersDistances();
    expect(selectDiametersDistances).toBeVisible();

    // Check that the "Diameter" label is visible on page
    const selectDiameter = await pageObject.getDiameter();
    expect(selectDiameter).toBeVisible();

    // Check that the "Maximal distance between hangers" label is visible on page
    const selectMaximalDistanceBetweenHangers = await pageObject.getMaximalDistanceBetweenHangers();
    expect(selectMaximalDistanceBetweenHangers).toBeVisible();

    // Check that the "Distribute with equal distances" label is visible on page
    const selectDistributeWithEqualDistances = await pageObject.getDistributeWithEqualDistances();
    expect(selectDistributeWithEqualDistances).toBeVisible();

    // Check that the "Distance from fitting" label is visible on page
    const selectDistanceFromFitting = await pageObject.getDistanceFromFitting();
    expect(selectDistanceFromFitting).toBeVisible();

    // Check that the "Place" label is visible on page
    const selectPlace = await pageObject.getPlace();
    expect(selectPlace).toBeVisible();

    // Check that the "Cancel" label is visible on page
    const selectCancel = await pageObject.getCancel();
    await expect(selectCancel).toBeVisible();
  });

  //Test that the labels are correctly translated on page

  test('Check that all labels are correctly translated on page', async () => {
    // Check that the "Select" label is correctly translated on page
    const checkSelect = await pageObject.getSelectText();
    const check_Select = 'Select';
    expect(await checkSelect.textContent()).toContain(check_Select);

    //Check that the "(0 selected)" label is correctly translated on page
    const checkSelectionLabel = await pageObject.getSelectionLabel();
    const check_SelectionLabel = '0 Elements selected';
    expect(await checkSelectionLabel.textContent()).toContain(check_SelectionLabel);

    // Check that the "Diameters and distances" label is correctly translated on page
    const checkDiametersDistances = await pageObject.getDiametersDistances();
    const check_DiametersDistances = 'Diameters and distances';
    expect(await checkDiametersDistances.textContent()).toContain(check_DiametersDistances);

    // Check that the "Please select..." label is correctly translated on page
    const checkPleaseSelectPlaceholder = await pageObject.getPresetPlaceholder();
    const check_PleaseSelectPlaceholder = 'Please select...';
    expect(checkPleaseSelectPlaceholder).toContain(check_PleaseSelectPlaceholder);

    // Check that the "Diameter" label is correctly translated on page
    const checkDiameter = await pageObject.getDiameter();
    const check_Diameter = 'Diameter (mm)';
    expect(await checkDiameter.textContent()).toContain(check_Diameter);

    // Check that the "Maximal distance between hangers" label is correctly translated on page
    const checkMaximalDistanceBetweenHangers = await pageObject.getMaximalDistanceBetweenHangers();
    const check_MaximalDistanceBetweenHangers = 'Maximum spacing (m)';
    expect(await checkMaximalDistanceBetweenHangers.textContent()).toContain(check_MaximalDistanceBetweenHangers);

    // Check that the "Distribute with equal distances" label is correctly translated on page
    const checkDistributeWithEqualDistances = await pageObject.getDistributeWithEqualDistances();
    const check_DistributeWithEqualDistances = 'Distribute with equal distances';
    expect(await checkDistributeWithEqualDistances.textContent()).toContain(check_DistributeWithEqualDistances);

    // Check that the "Distance from fitting" label is correctly translated on page
    const checkDistanceFromFitting = await pageObject.getDistanceFromFitting();
    const check_DistanceFromFitting = 'Distance from fitting';
    expect(await checkDistanceFromFitting.textContent()).toContain(check_DistanceFromFitting);

    // Check that the "Place" label is correctly translated on page
    const checkPlace = await pageObject.getPlace();
    const check_Place = 'Place';
    expect(await checkPlace.textContent()).toContain(check_Place);

    // Check that the "Cancel" label is correctly translated on page
    const checkCancel = await pageObject.getCancel();
    const check_Cancel = 'Cancel';
    expect(await checkCancel.textContent()).toContain(check_Cancel);
  });

  test('Check that the "Distribute with equal distances" icon is visible on page, hoverable and clickable', async () => {
    //Check that the icon is visible
    const iconDistributeWithEqualDistances = await pageObject.getDistributeWithEqualDistancesIcon();
    expect(iconDistributeWithEqualDistances).toBeVisible();

    //Check that the icon is hoverable
    const hoverColor = 'rgb(0, 154, 217)';
    await iconDistributeWithEqualDistances.hover();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    const backgroundColor = await pageObject.getCssProperty(iconDistributeWithEqualDistances, 'border-color');
    expect(backgroundColor).toBe(hoverColor);

    const distributeWithEqualDistances = await pageObject.getDistributeWithEqualDistances();
    await distributeWithEqualDistances.hover();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    const distributeWithEqualDistancesHoverON = await pageObject.getDistributeWithEqualDistancesHoverON();
    expect(distributeWithEqualDistancesHoverON).toEqual("false");

    const getDistanceFromFitting = await pageObject.getDistanceFromFitting();
    await getDistanceFromFitting.hover();
    await pageObject.page.waitForTimeout(sleepTime_500ms);
    const distributeWithEqualDistancesHoverOFF = await pageObject.getDistributeWithEqualDistancesHoverOFF();
    expect(distributeWithEqualDistancesHoverOFF).toEqual("false");

    //Check that the icon is clickable
    await iconDistributeWithEqualDistances.click();
    const checkDistributeWithEqualDistancesClickedON = pageObject.getDistributeWithEqualDistancesClickedON();
    expect(await checkDistributeWithEqualDistancesClickedON).toEqual("true");

    await iconDistributeWithEqualDistances.click();
    const checkDistributeWithEqualDistancesClickedOFF = pageObject.getDistributeWithEqualDistancesClickedOFF();
    expect(await checkDistributeWithEqualDistancesClickedOFF).toEqual("false");
  });
});
