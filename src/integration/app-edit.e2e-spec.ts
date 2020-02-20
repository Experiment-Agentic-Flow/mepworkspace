/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, by, By } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';
import { using } from 'jasmine-test-cases';

let page: AppPage;
const browserWaitHelper = new BrowserWaitHelper();
const pipeCategory = 'flowpath';
const fittingCategory = 'fittings';
const pipeTrimbleId = 'fd89f27f-04e4-4190-a155-7d842c40d9ae';
const fittingTrimbleId = 'c97a193c-ac0e-4905-bbff-9bd9fc118511';
const valveTrimbleId = '67cf5854-fbb8-408d-9409-9f7ed9f4a917';
const pumpTrimbleId = '0b3c3ecf-6d08-4dc2-8101-c9fa707be429';
const wrongTrimbleId = 'wrong_id';
const classAttribute = 'class';
const dxListItem = 'dx-list-item';
const stateDisabled = 'dx-state-disabled';
const selectedItemClass = 'dx-list-item-selected';
const textEditorInput = 'dx-texteditor-input';
const defaultTime = 500;

describe('Element Selector Edit - fittings category', () => {
  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo(undefined, fittingTrimbleId);
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);
  });

  it('Check that every property is preselected', async () => {
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();

    for (let index = 0; index < numberOfSelectableProperties; index++) {
      const selectablePropertiesById = page
        .getSelectablePropertiesById(index)
        .all(by.className(selectedItemClass));

      expect(await selectablePropertiesById).toBeDefined();
    }
  });

  it('Check that every searchBox has preselected value inside', async () => {
    const inputsCount = await page.getSearchSelectBox().count();

    for (let index = 0; index < inputsCount; ++index) {
      expect(
        (await page
          .getSearchSelectBox()
          .get(index)
          .all(By.className(textEditorInput))
          .first()
          .getAttribute('value')).length
      ).toBeGreaterThan(0);
    }
  });

  it('OK button should be disabled untill selection has changed', async () => {
    expect(await page.getOkButton().getAttribute(classAttribute)).toContain(
      stateDisabled
    );

    const selectablePropertiesById = page
      .getSelectablePropertiesById(0)
      .all(by.className(dxListItem))
      .get(1);

    await browserWaitHelper.waitForElementToBeClickable(
      selectablePropertiesById
    );

    await selectablePropertiesById.click();
    await browser.driver.sleep(defaultTime);
    await browserWaitHelper.waitForElementToBeClickable(page.getOkButton());

    expect(await page.getOkButton().getAttribute(classAttribute)).not.toContain(
      stateDisabled
    );
  });

  using
    .cases(
      [fittingCategory, wrongTrimbleId],
      [fittingCategory, pipeCategory],
      [fittingCategory, valveTrimbleId],
      [fittingCategory, pumpTrimbleId]
    )
    .it(
      'No property is selected and a warning is shown when given a wrong id',
      async (category, trimbleId) => {
        await page.navigateTo(category, trimbleId);
        await browser.driver.sleep(defaultTime);

        await browserWaitHelper.verifyElementPresence(await page.getAllert());
        expect(await page.getAllert().isDisplayed()).toBe(true);

        const numberOfSelectableProperties = await page
          .getSelectableProperties()
          .count();

        for (let index = 0; index < numberOfSelectableProperties; index++) {
          const selectablePropertiesById = page
            .getSelectablePropertiesById(index)
            .all(by.className(selectedItemClass));

          expect((await selectablePropertiesById).length).toBe(0);
        }
      }
    );

  it('No property is selected and a warning is shown when given a pipe id', async () => {
    await page.navigateTo(undefined, pipeTrimbleId);
    await browser.driver.sleep(defaultTime);

    await browserWaitHelper.verifyElementPresence(await page.getAllert());
    expect(await page.getAllert().isDisplayed()).toBe(true);

    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();

    for (let index = 0; index < numberOfSelectableProperties; index++) {
      const selectablePropertiesById = page
        .getSelectablePropertiesById(index)
        .all(by.className(selectedItemClass));

      expect((await selectablePropertiesById).length).toBe(0);
    }
  });

  it('Switching fitting type should reset the properties', async () => {
    await browserWaitHelper.waitForElementToBeClickable(
      page.getFittingsFilter()
    );
    const fittings = await page.getFittingsFilter();
    fittings.click();
    const lastItem = page.getItems().last();
    await browserWaitHelper.waitForElementToBeClickable(lastItem);
    lastItem.click();

    await browser.sleep(defaultTime);

    // Check selectable properties
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();

    for (let index = 0; index < numberOfSelectableProperties; index++) {
      const selectablePropertiesById = page
        .getSelectablePropertiesById(index)
        .all(by.className(selectedItemClass));

      expect((await selectablePropertiesById).length).toBe(0);

      const inputsCount = await page.getSearchSelectBox().count();

      // Check searchboxes
      for (index = 0; index < inputsCount; ++index) {
        expect(
          (await page
            .getSearchSelectBox()
            .get(index)
            .all(By.className(textEditorInput))
            .first()
            .getAttribute('value')).length
        ).toBe(0);
      }
    }
  });

  it('Check that properties reset when changing the productline', async () => {
    const productLine = page.getManufacturer(2);
    await browserWaitHelper.waitForElementToBeClickable(productLine);

    await productLine.click();
    await browser.driver.sleep(defaultTime);

    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();

    for (let index = 1; index < numberOfSelectableProperties; index++) {
      const selectablePropertiesById = page
        .getSelectablePropertiesById(index)
        .all(by.className(selectedItemClass));

      expect((await selectablePropertiesById).length).toBe(0);
    }
  });
});

describe('Element Selector Edit - pipes category', () => {
  beforeAll(async () => {
    page = new AppPage();
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo(pipeCategory, pipeTrimbleId);
    await browser.waitForAngular();
    await browser.driver.sleep(defaultTime);
  });

  it('Check that every property is preselected', async () => {
    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();

    for (let index = 0; index < numberOfSelectableProperties; index++) {
      const selectablePropertiesById = page
        .getSelectablePropertiesById(index)
        .all(by.className(selectedItemClass));

      expect(await selectablePropertiesById).toBeDefined();
    }
  });

  it('Check that every searchBox has preselected value inside', async () => {
    const inputsCount = await page.getSearchSelectBox().count();

    for (let index = 0; index < inputsCount; ++index) {
      expect(
        (await page
          .getSearchSelectBox()
          .get(index)
          .all(By.className(textEditorInput))
          .first()
          .getAttribute('value')).length
      ).toBeGreaterThan(0);
    }
  });

  it('OK button should be disabled untill selection has changed', async () => {
    expect(await page.getOkButton().getAttribute(classAttribute)).toContain(
      stateDisabled
    );

    const selectablePropertiesById = page
      .getSelectablePropertiesById(0)
      .all(by.className(dxListItem))
      .get(1);

    await browserWaitHelper.waitForElementToBeClickable(
      selectablePropertiesById
    );

    await selectablePropertiesById.click();
    await browser.driver.sleep(defaultTime);
    await browserWaitHelper.waitForElementToBeClickable(page.getOkButton());

    expect(await page.getOkButton().getAttribute(classAttribute)).not.toContain(
      stateDisabled
    );
  });

  using
    .cases(
      [pipeCategory, wrongTrimbleId],
      [pipeCategory, fittingTrimbleId],
      [pipeCategory, valveTrimbleId],
      [pipeCategory, pumpTrimbleId]
    )
    .it(
      'No property is selected and a warning is shown when given a wrong id',
      async (category, trimbleId) => {
        await page.navigateTo(category, trimbleId);
        await browser.driver.sleep(defaultTime);

        await browserWaitHelper.verifyElementPresence(await page.getAllert());
        expect(await page.getAllert().isDisplayed()).toBe(true);

        const numberOfSelectableProperties = await page
          .getSelectableProperties()
          .count();

        for (let index = 0; index < numberOfSelectableProperties; index++) {
          const selectablePropertiesById = page
            .getSelectablePropertiesById(index)
            .all(by.className(selectedItemClass));

          expect((await selectablePropertiesById).length).toBe(0);
        }
      }
    );

  it('Check that properties reset when changing the productline', async () => {
    const productLine = page.getManufacturer(1);
    await browserWaitHelper.waitForElementToBeClickable(productLine);

    await productLine.click();
    await browser.driver.sleep(defaultTime);

    const numberOfSelectableProperties = await page
      .getSelectableProperties()
      .count();

    for (let index = 1; index < numberOfSelectableProperties; index++) {
      const selectablePropertiesById = page
        .getSelectablePropertiesById(index)
        .all(by.className(selectedItemClass));

      expect((await selectablePropertiesById).length).toBe(0);
    }
  });
});
