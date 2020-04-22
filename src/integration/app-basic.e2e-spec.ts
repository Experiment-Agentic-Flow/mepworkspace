/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';
import { AppPage } from '../support/app.po';

const { getAddHeaderUrl } = require('chrome-modheader');

describe('Product Selector - valve category', () => {
  let page: AppPage;
  let index = 0;
  const noValvesFound = 'No valves found';
  const localhost = 'http://localhost:4200/';
  const sleepTime = 500;
  const ariaLabel = 'aria-label';
  const wrongString = 'testTestTest';
  const borderRedClass = 'red-margins';
  const classAttribute = 'class';
  const ariaExpanded = 'aria-expanded';

  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    await browser.driver.get(
      getAddHeaderUrl(
        'Authorization',
        'Bearer' + requestResponse.body.access_token
      )
    );
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo();
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
    await browser.get(browser.baseUrl);
  });

  it('Test should check if page is running', () => {
    expect(browser.baseUrl).toEqual(localhost);
  });

  it('Test should check if image container is displayed', async () => {
    expect(await page.getNoSelectionContainer().isDisplayed()).toBe(true);
  });

  it('Test should check if search icon is displayed for "Search valves"', async () => {
    expect(
      await page
        .getSearchIcons()
        .get(0)
        .isDisplayed()
    ).toBe(true);
  });

  it('Test should check if "Search valves" label is displayed', async () => {
    expect(await page.getFiltersLabel(0).isDisplayed()).toBe(true);
  });

  it('Test should check if "Category" label is displayed', async () => {
    expect(await page.getFiltersLabel(1).isDisplayed()).toBe(true);
  });

  it('Test should check if "Manufacturers" label is displayed', async () => {
    expect(await page.getFiltersLabel(2).isDisplayed()).toBe(true);
  });

  it('Test should check if "Diameter" label is displayed', async () => {
    expect(await page.getFiltersLabel(3).isDisplayed()).toBe(true);
  });

  it('Test should check if "Available valves" label is displayed', async () => {
    expect(await page.getFiltersLabel(4).isDisplayed()).toBe(true);
  });

  it('Test should check if "Selected valve" label is displayed', async () => {
    expect(await page.getSelectedLabel().isDisplayed()).toBe(true);
  });

  it('Test should check if "Search valves" input is displayed', async () => {
    expect(
      await page
        .getTexteditorInputs()
        .get(0)
        .isDisplayed()
    ).toBe(true);
  });

  it('Test should check if "Category" dropdown is displayed', async () => {
    expect(
      await page
        .getDropDowns()
        .get(0)
        .isDisplayed()
    ).toBe(true);
  });

  it('Test should check if "Manufacturers" dropdown is displayed', async () => {
    expect(
      await page
        .getDropDowns()
        .get(1)
        .isDisplayed()
    ).toBe(true);
  });

  it('Test should check if "Diameter" dropdown is displayed', async () => {
    expect(
      await page
        .getDropDowns()
        .get(2)
        .isDisplayed()
    ).toBe(true);
  });

  it('Test should check if "Available valves" grid is displayed', async () => {
    expect(await page.getGridContainer().isDisplayed()).toBe(true);
  });

  it('Test should check if translate for "Search valves" label is correct', async () => {
    expect(await page.getFiltersLabel(0).getText()).toBe('Search valves');
  });

  it('Test should check if translate for "Category" label is correct', async () => {
    expect(await page.getFiltersLabel(1).getText()).toBe('Category');
  });

  it('Test should check if translate for "Manufacturers" label is correct', async () => {
    expect(await page.getFiltersLabel(2).getText()).toBe('Manufacturers');
  });

  it('Test should check if translate for "Diameter" label is correct', async () => {
    expect(await page.getFiltersLabel(3).getText()).toBe('Diameter');
  });

  it('Test should check if translate for "Available valves" label is correct', async () => {
    expect(await page.getFiltersLabel(4).getText()).toBe('Available valves');
  });

  it('Test should check if translate for "Selected valve" label is correct', async () => {
    expect(await page.getSelectedLabelText()).toEqual('Selected valve');
  });

  it('Test should check if translate for "Search valves" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(0)).toEqual('Search');
  });

  it('Test should check if translate for "Category" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(1)).toEqual('Search/select');
  });

  it('Test should check if translate for "Manufacturers" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(2)).toEqual('Search/select');
  });

  it('Test should check if translate for "Diameter" placeholder is correct', async () => {
    expect(await page.getPlaceholderText(3)).toEqual('Search/select');
  });

  it('Test should check if OkButton is displayed', async () => {
    expect(await page.getOkButton().isDisplayed()).toBe(true);
  });

  it('Test should check if translate for OkButton is correct', async () => {
    expect(await page.getOkButton().getAttribute(ariaLabel)).toEqual('Place');
  });

  it('Test should check if Cancel is displayed', async () => {
    expect(await page.getCancelButton().isDisplayed()).toBe(true);
  });

  it('Test should check if translate for Cancel is correct', async () => {
    expect(await page.getCancelButton().getAttribute(ariaLabel)).toEqual(
      'Cancel'
    );
  });

  it('Test should check if image tab title is displayed', async () => {
    expect(await page.getTabTitle(0).isDisplayed()).toBe(true);
  });

  it('Test should check if 3D tab title is displayed', async () => {
    expect(await page.getTabTitle(1).isDisplayed()).toBe(true);
  });

  it('Test should check if translate for image tab title is correct', async () => {
    expect(await page.getTabTitleText(0)).toEqual('Image');
  });

  it('Test should check if translate for 3D tab title is correct', async () => {
    expect(await page.getTabTitleText(1)).toEqual('3D');
  });

  it('Test should check if detail container is displayed', async () => {
    expect(await page.getNoSelectionContainer().isDisplayed()).toBe(true);
  });

  it('Test should check if translate for detail container is correct', async () => {
    expect(await page.getNoSelectText()).toEqual('Select a valve to preview');
  });

  it('Test should check if dropdowneditor icon appears', async () => {
    index = await page.getDropdowneditorIcons().count();
    for (let i = 0; i < index; i++) {
      expect(
        await page
          .getDropdowneditorIcons()
          .get(i)
          .isDisplayed()
      ).toEqual(true);
    }
  });

  it('Test if image tab shows up in the detail area', async () => {
    expect(await page.getImageTabText()).toBe('Image');
  });

  it('Test if 3D tab shows up in the detail area', async () => {
    expect(await page.get3DTabText()).toBe('3D');
  });

  it('Test should check if reset icon appears when type', async () => {
    index = await page.getResetButtons().count();
    for (let i = 0; i < index; i++) {
      await page
        .getTexteditorInputs()
        .get(i)
        .sendKeys(wrongString);
      expect(
        await page
          .getResetButtons()
          .get(i)
          .isDisplayed()
      ).toBe(true);
    }
  });

  it('Test should check if reset button works', async () => {
    index = await page.getResetButtons().count();
    for (let i = 0; i < index; i++) {
      await page
        .getTexteditorInputs()
        .get(i)
        .sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      await page
        .getResetButtons()
        .get(i)
        .click();
      await browser.driver.sleep(sleepTime);
      expect(
        await page
          .getTexteditorInputs()
          .get(i)
          .getText()
      ).toEqual(page.stringEmpty);
      await page
        .getTexteditorInputs()
        .get(i)
        .click();
    }
  });

  it('Test should check if reset icon disappears after click on it', async () => {
    index = await page.getResetButtons().count();
    for (let i = 0; i < index; i++) {
      await page
        .getTexteditorInputs()
        .get(i)
        .sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      await page
        .getResetButtons()
        .get(i)
        .click();
      await browser.driver.sleep(sleepTime);
      expect(
        await page
          .getResetButtons()
          .get(i)
          .isDisplayed()
      ).toBe(false);
      await page
        .getTexteditorInputs()
        .get(i)
        .click();
    }
  });

  it('Test should check if placeholder is "No valves found" if try to search non-existent item', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(sleepTime);
    await page
      .getTexteditorInputs()
      .get(0)
      .sendKeys(wrongString);
    await browser.driver.sleep(sleepTime);
    expect(await page.getDatagridNodata().getText()).toEqual(noValvesFound);
  });

  it('Test should check if dropdowns placeholder is "No result" if try to search non-existent item', async () => {
    index = await page.getSelectBoxes().count();
    for (let i = 0; i < index; i++) {
      await page.getSelectBoxInput(i).click();
      await page.getSelectBoxInput(i).sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      expect(
        await page
          .getEmptyMessages()
          .get(i)
          .isDisplayed()
      ).toBe(true);
    }
  });

  it('Test should check if select box has red border if try to search non-existent item', async () => {
    index = await page.getSelectBoxes().count();
    for (let i = 0; i < index; i++) {
      await page.getSelectBoxInput(i).click();
      await page.getSelectBoxInput(i).sendKeys(wrongString);
      await browser.driver.sleep(sleepTime);
      expect(
        await page
          .getSelectBoxes()
          .get(i)
          .getAttribute(classAttribute)
      ).toContain(borderRedClass);
    }
  });

  it('Test should check if tab working', async () => {
    index = await page.getTexteditorInputs().count();
    await browser.driver.sleep(sleepTime);
    await page
      .getTexteditorInputs()
      .get(0)
      .click();
    await browser.driver.sleep(sleepTime);
    for (let i = 1; i < index; i++) {
      await page.sendKeyEvent(protractor.Key.TAB);
      await browser.driver.sleep(sleepTime);
      expect(
        await page
          .getTexteditorInputs()
          .get(i)
          .getAttribute(ariaExpanded)
      ).toEqual('true');
    }
  });
});

describe('Product Selector - pump category', () => {
  let page: AppPage;
  const sleepTime = 500;
  const pumpUrl = 'http://localhost:4200/?category=pump';
  const searchPumps = 'Search pumps';
  const availablePumps = 'Available pumps';
  const selectedPump = 'Selected pump';
  const wrongString = 'testTestTest';
  const noPumpsFound = 'No pumps found';
  const EC = protractor.ExpectedConditions;

  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    await browser.driver.get(
      getAddHeaderUrl(
        'Authorization',
        'Bearer' + requestResponse.body.access_token
      )
    );
    await browser.driver
      .manage()
      .window()
      .maximize();
  });

  beforeEach(async () => {
    await page.navigateTo('pump');
    await browser.waitForAngular();
    await browser.driver.sleep(sleepTime);
  });

  it('Test if "Search pumps" label is displayed', async () => {
    expect(await page.getFiltersLabel(0).isDisplayed()).toBe(true);
  });

  it('Test if "Search pumps" label is correctly translated', async () => {
    expect(await page.getFiltersLabel(0).getText()).toBe(searchPumps);
  });

  it('Test if "Available pumps" label is displayed', async () => {
    expect(await page.getFiltersLabel(4).isDisplayed()).toBe(true);
  });

  it('Test if "Available pumps" label is correctly translated', async () => {
    expect(await page.getFiltersLabel(4).getText()).toBe(availablePumps);
  });

  it('Test if "Selected pump" label is displayed', async () => {
    expect(await page.getSelectedLabel().isDisplayed()).toBe(true);
  });

  it('Test if "Selected pump" label is correctly translated', async () => {
    expect(await page.getSelectedLabel().getText()).toEqual(selectedPump);
  });

  it('Test if "No pumps found" text displays if try to search a non-existing item', async () => {
    await page
      .getTexteditorInputs()
      .get(0)
      .sendKeys(wrongString);
    await browser.driver.sleep(sleepTime);
    expect(await page.getDatagridNodata().getText()).toEqual(noPumpsFound);
  });

  it('Test if Diameter is empty', async () => {
    const diameterSelectBox = page.getTexteditorInputs().get(3);
    await diameterSelectBox.sendKeys(wrongString);
    await browser.driver.sleep(sleepTime);
    await page
      .getTexteditorInputs()
      .get(1)
      .click();
    await browser.driver.sleep(sleepTime);

    await page
      .getItems()
      .get(0)
      .click();
    await browser.driver.sleep(sleepTime);

    expect(
      await page
        .getTexteditorInputs()
        .get(3)
        .getText()
    ).toBe('');
  });

  // TODO
  // it('Test if Diameter is empty', async () => {
  //   const diameterSelectBox = page.getTexteditorInputs().get(3);
  //   await diameterSelectBox.sendKeys(wrongString);
  //   const searchTextbox = page.getTexteditorInputs().get(0);
  //   await searchTextbox.sendKeys(wrongString);

  //   await browser.wait(
  //     EC.elementToBeClickable(page.getTexteditorInputs().get(1)),
  //     sleepTime,
  //     'Category SelectBox taking too long to appear in the DOM'
  //   );
  //   await page
  //     .getTexteditorInputs()
  //     .get(1)
  //     .click();
  //   await browser.wait(
  //     EC.elementToBeClickable(page.getItems().get(0)),
  //     sleepTime,
  //     'Category SelectBox item taking too long to appear in the DOM'
  //   );
  //   await page
  //     .getItems()
  //     .get(0)
  //     .click();
  //   expect(
  //     await page
  //       .getTexteditorInputs()
  //       .get(3)
  //       .getText()
  //   ).toBe('');
  // });
});
