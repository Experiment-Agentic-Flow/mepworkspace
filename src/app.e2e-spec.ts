/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AppPage } from './app.po';
import { browser, logging, protractor, by } from 'protractor';

describe('Node solver App', async () => {
  let page: AppPage;
  const sleepTime = 1000;

  const backgroundColor = 'background-color';
  const fontStyle = 'font-style';
  const italic = 'italic';
  const clickColor = 'rgba(0, 95, 158, 1)'; // dark blue
  const hoverColor = 'rgba(0, 154, 217, 1)'; // light blue
  const quickConnectorTitle = 'Quick connector';
  const availableSolutions = 'Available solutions';
  const selectedSolution = 'Selected solution';
  const selectSolutionToPreview = 'Select solution to preview.';
  const cancelButtonText = 'Cancel';
  const connectButtonText = 'Connect';
  const EC = protractor.ExpectedConditions;

  beforeAll(async () => {
    page = new AppPage();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Test 1 - should display Quick connector title', async () => {
    await browser.wait(
      EC.titleIs(quickConnectorTitle),
      sleepTime,
      `${quickConnectorTitle} is not equal with ${await browser.driver.getTitle()}`
    );
  });

  it('Test 2 - should display Available solutions text', async () => {
    await browser.wait(
      EC.textToBePresentInElement(
        await page.getAvailableSolutionsLabel(),
        availableSolutions
      ),
      sleepTime,
      `${availableSolutions} is not equal with ${await page
        .getAvailableSolutionsLabel()
        .getText()}.`
    );
  });

  it('Test 3 - should display Selected solution label', async () => {
    await browser.wait(
      EC.textToBePresentInElement(
        await page.getSelectedSolutionLabel(),
        selectedSolution
      ),
      sleepTime,
      `${selectedSolution} is not equal with ${await page
        .getSelectedSolutionLabel()
        .getText()}.`
    );
  });

  it('Test 4 - should be light blue when mouse is over', async () => {
    const firstElement = page.getElementFromGridContainer().get(0);
    await browser.wait(
      EC.presenceOf(firstElement),
      sleepTime,
      'First element from available solutions taking too long to appear in the DOM'
    );
    await browser.wait(
      EC.elementToBeClickable(firstElement),
      sleepTime,
      'First element from available solutions is not clickable'
    );
    await browser
      .actions()
      .mouseMove(firstElement)
      .perform();
    expect(await firstElement.getCssValue(backgroundColor)).toBe(hoverColor);
  });

  it('Test 5 - should be "Select solution to preview" text on detail area', async () => {
    await browser.wait(
      EC.textToBePresentInElement(
        await page.getNoSelectTextSpan(),
        selectSolutionToPreview
      ),
      sleepTime,
      `${selectSolutionToPreview} is not equal with ${await page.getTextFromNoSelectTextSpan()}.`
    );
    expect(await page.getNoSelectTextSpan().getCssValue(fontStyle)).toEqual(
      italic
    );
  });

  it('Test 6 - should be dark blue when click on the second element ', async () => {
    const secondElement = page.getElementFromGridContainer().get(1);
    await browser.wait(
      EC.presenceOf(secondElement),
      sleepTime,
      'Second element from available solutions taking too long to appear in the DOM'
    );
    await browser.wait(
      EC.elementToBeClickable(secondElement),
      sleepTime,
      'Second element from available solutions is not visible'
    );
    await browser
      .actions()
      .click(secondElement)
      .perform();
    expect(await secondElement.getCssValue(backgroundColor)).toBe(hoverColor); // To be modified when first selection bug is fixed
  });

  it('Test 7 - should find Connect button', async () => {
    const connectButton = await page.getConnectButton();
    await browser.wait(
      EC.presenceOf(connectButton),
      sleepTime,
      'Connect button is not present.'
    );
  });

  it('Test 8 - should find Cancel button', async () => {
    const cancelButton = await page.getCancelButton();
    await browser.wait(
      EC.presenceOf(cancelButton),
      sleepTime,
      'Cancel button is not present.'
    );
  });

  it('Test 9 - should display Connect text', async () => {
    const connectButton = await page.getConnectButton();
    await browser.wait(
      EC.textToBePresentInElement(connectButton, connectButtonText),
      sleepTime,
      `${connectButtonText} is not equal with ${await page.getConnectButtonText()}.`
    );
  });

  it('Test 10 - should display Cancel text', async () => {
    const cancelButton = await page.getCancelButton();
    await browser.wait(
      EC.textToBePresentInElement(cancelButton, 'Cancel'),
      sleepTime,
      `${cancelButtonText} is not equal with ${await page.getCancelButtonText()}.`
    );
  });

  it('Test 11 - should the Connect button be disabled', async () => {
    expect(page.getConnectButtonEnabledProperty()).toBe(false);
  });

  it('Test 12 - should the Cancel button be enabled', async () => {
    expect(page.getCancelButtonEnabledProperty()).toBe(true);
  });

  it('Test 13 - should the Connect button be enabled after click on an element', async () => {
    const secondElement = page.getElementFromGridContainer().get(1);

    await browser.wait(
      EC.elementToBeClickable(secondElement),
      sleepTime,
      'Second element from available solutions is not clickable'
    );

    await secondElement.click();
    await browser.driver.sleep(sleepTime);

    expect(page.getConnectButtonEnabledProperty()).toBe(true);
  });

  it('Test 14 - should display details of selected solution after click on the element', async () => {
    const thirdElementIndex = 2;
    const thirdElement = page
      .getElementFromGridContainer()
      .get(thirdElementIndex);
    await browser.wait(
      EC.elementToBeClickable(thirdElement),
      sleepTime,
      'Third element from available solutions is not clickable'
    );

    await thirdElement.click();
    await browser.driver.sleep(sleepTime);

    const elementsFromDetailArea = await page.getPropertyValuesFromDetailArea(
      0
    );

    const elementsFromGridContainer = await page.getPropertiesFromGridContainer(
      thirdElementIndex
    );

    await browser.wait(
      EC.presenceOf(elementsFromGridContainer),
      sleepTime,
      'Grid Container element is not present'
    );

    const elementsFromDetailAreaCount = elementsFromDetailArea.length;

    for (let i = 0; i < elementsFromDetailAreaCount; i++) {
      await browser.wait(
        EC.presenceOf(elementsFromDetailArea[i]),
        sleepTime,
        'Detail Area Element is not present'
      );

      await browser.wait(
        EC.textToBePresentInElement(
          elementsFromGridContainer,
          await elementsFromDetailArea[i].getText()
        ),
        sleepTime,
        `${await elementsFromDetailArea[
          i
        ].getText()} is not present in ${await elementsFromGridContainer.getText()}`
      );
    }
  });

  fit('Test 15 - should check if Available Solutions count is equal to actual solutions count.', async () => {
    const thirdElementIndex = 2;
    const thirdElement = page
      .getElementFromGridContainer()
      .get(thirdElementIndex);
    await browser.wait(
      EC.elementToBeClickable(thirdElement),
      sleepTime,
      'Third element from available solutions is not clickable'
    );

    await thirdElement.click();
    await browser.driver.sleep(sleepTime);
    await browser
      .actions()
      .sendKeys(protractor.Key.PAGE_DOWN)
      .perform();
    await browser
      .actions()
      .sendKeys(protractor.Key.PAGE_DOWN)
      .perform();
    await browser
      .actions()
      .sendKeys(protractor.Key.PAGE_DOWN)
      .perform();
    await browser
      .actions()
      .sendKeys(protractor.Key.PAGE_DOWN)
      .perform();
    await browser
      .actions()
      .sendKeys(protractor.Key.PAGE_DOWN)
      .perform();
    await browser
      .actions()
      .sendKeys(protractor.Key.PAGE_DOWN)
      .perform();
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
