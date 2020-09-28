/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor } from 'protractor';
import { AppPage } from '../support/app.po';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.utils';

let page: AppPage;
let accessToken: string;
describe('Product Selector', () => {
  beforeAll(async () => {
    page = new AppPage();
    const requestResponse = await page.getAccessToken();
    accessToken = requestResponse.body.access_token;
    await browser.driver
      .manage()
      .window()
      .maximize();
  });
  describe('Product Selector - valve category', () => {
    let index = 0;
    const noValvesFound = 'No valves found';
    const localhost = 'http://localhost:4200/';
    const sleepTime = 500;
    const ariaLabel = 'aria-label';
    const wrongString = 'testTestTest';
    const borderRedClass = 'red-margins';
    const classAttribute = 'class';
    const ariaExpanded = 'aria-expanded';
    const browserWaitHelper = new BrowserWaitHelper();

    beforeEach(async () => {
      await page.navigateTo(accessToken);
      await browser.waitForAngular();

      await browser.driver.sleep(sleepTime * 2);
    });

    it('Test should check if page is running', () => {
      expect(browser.baseUrl).toEqual(localhost);
    });

    it('Test should check if image container is displayed', async () => {
      const imageContainer = page.getNoSelectionContainer();
      await browserWaitHelper.verifyElementVisibility(imageContainer);
    });

    // TODO: decomment when search is added back
    // it('Test should check if search icon is displayed for "Search valves"', async () => {
    //   const searchIcon = page.getSearchIcons().get(0);
    //   await browserWaitHelper.verifyElementVisibility(searchIcon);
    // });

    // TODO: decomment when search is added back
    // it('Test should check if "Search valves" label is displayed', async () => {
    //   const searchLabel = page.getFiltersLabel(0);
    //   await browserWaitHelper.verifyElementVisibility(searchLabel);
    // });

    it('Test should check if "Category" label is displayed', async () => {
      const categoryFilterLabel = page.getFiltersLabel(0);  //  TODO: change to 1 when search is added back
      await browserWaitHelper.verifyElementVisibility(categoryFilterLabel);
    });

    it('Test should check if "Manufacturers" label is displayed', async () => {
      const manufacturerFilterLabel = page.getFiltersLabel(1);  //  TODO: change to 2 when search is added back
      await browserWaitHelper.verifyElementVisibility(manufacturerFilterLabel);
    });

    it('Test should check if "Diameter" label is displayed', async () => {
      const diamterFilterLabel = page.getFiltersLabel(2);   //  TODO: change to 3 when search is added back
      await browserWaitHelper.verifyElementVisibility(diamterFilterLabel);
    });

    it('Test should check if "Available valves" label is displayed', async () => {
      const availableValvesLabel = page.getFiltersLabel(3);   //  TODO: change to 4 when search is added back
      await browserWaitHelper.verifyElementVisibility(availableValvesLabel);
    });

    it('Test should check if "Selected valve" label is displayed', async () => {
      const selectedLabel = page.getSelectedLabel();
      await browserWaitHelper.verifyElementVisibility(selectedLabel);
    });

    //TODO: decomment when search is added back
    // it('Test should check if "Search valves" input is displayed', async () => {
    //   const searchInput = page.getTexteditorInputs().get(0);
    //   await browserWaitHelper.verifyElementVisibility(searchInput);
    // });

    it('Test should check if "Category" dropdown is displayed', async () => {
      const categoryDropdown = page.getDropDowns().get(0);
      await browserWaitHelper.verifyElementVisibility(categoryDropdown);
    });

    it('Test should check if "Manufacturers" dropdown is displayed', async () => {
      const manufacturerDropdown = page.getDropDowns().get(1);
      await browserWaitHelper.verifyElementVisibility(manufacturerDropdown);
    });

    it('Test should check if "Diameter" dropdown is displayed', async () => {
      await browser.driver.sleep(5 * sleepTime);
      const diameterDropdown = page.getDropDowns().get(2);
      await browserWaitHelper.verifyElementVisibility(diameterDropdown);
    });

    it('Test should check if "Available valves" grid is displayed', async () => {
      const availableValveGrid = page.getGridContainer();
      await browserWaitHelper.verifyElementVisibility(availableValveGrid);
    });

    // TODO: decomment when search is added back
    // it('Test should check if translate for "Search valves" label is correct', async () => {
    //   const firstFilterLabel = page.getFiltersLabel(0);
    //   await browserWaitHelper.verifyElementTextPresence(
    //     firstFilterLabel,
    //     'Search valves'
    //   );
    // });

    it('Test should check if translate for "Category" label is correct', async () => {
      const secondFilterLabel = page.getFiltersLabel(0);  //  TODO: change to 1 when search is added back
      await browserWaitHelper.verifyElementTextPresence(
        secondFilterLabel,
        'Category'
      );
    });

    it('Test should check if translate for "Manufacturers" label is correct', async () => {
      const thirdFilterLabel = page.getFiltersLabel(1);   //  TODO: change to 2 when search is added back
      await browserWaitHelper.verifyElementTextPresence(
        thirdFilterLabel,
        'Manufacturers'
      );
    });

    it('Test should check if translate for "Diameter" label is correct', async () => {
      const fourthFilterLabel = page.getFiltersLabel(2);    //  TODO: change to 3 when search is added back
      await browserWaitHelper.verifyElementTextPresence(
        fourthFilterLabel,
        'Diameter'
      );
    });

    it('Test should check if translate for "Available valves" label is correct', async () => {
      const fifthFilterLabel = page.getFiltersLabel(3);   //  TODO: change to 4 when search is added back
      await browserWaitHelper.verifyElementTextPresence(
        fifthFilterLabel,
        'Available valves'
      );
    });

    it('Test should check if translate for "Selected valve" label is correct', async () => {
      const selectedLabelText = page.getSelectedLabelText();
      await browserWaitHelper.verifyElementTextPresence(
        selectedLabelText,
        'Selected valve'
      );
    });

    // TODO: decomment when search is added back
    // it('Test should check if translate for "Search valves" placeholder is correct', async () => {
    //   expect(await page.getPlaceholderText(0)).toEqual('Search');
    // });

    it('Test should check if translate for "Category" placeholder is correct', async () => {
      expect(await page.getPlaceholderText(0)).toEqual('Search/select');    // TODO: change to 1 when search is added back
    });

    it('Test should check if translate for "Manufacturers" placeholder is correct', async () => {
      expect(await page.getPlaceholderText(1)).toEqual('Search/select');    // TODO: change to 2 when search is added back
    });

    it('Test should check if translate for "Diameter" placeholder is correct', async () => {
      browser.driver.sleep(sleepTime * 5);
      expect(await page.getPlaceholderText(2)).toEqual('Search/select');    // TODO: change to 3 when search is added back
    });

    it('Test should check if OkButton is displayed', async () => {
      const okButton = page.getOkButton();
      await browserWaitHelper.verifyElementVisibility(okButton);
    });

    it('Test should check if translate for OkButton is correct', async () => {
      expect(await page.getOkButton().getAttribute(ariaLabel)).toEqual('Place');
    });

    it('Test should check if Cancel is displayed', async () => {
      const cancelButton = page.getCancelButton();
      await browserWaitHelper.verifyElementVisibility(cancelButton);
    });

    it('Test should check if translate for Cancel is correct', async () => {
      expect(await page.getCancelButton().getAttribute(ariaLabel)).toEqual(
        'Cancel'
      );
    });

    it('Test should check if image tab title is displayed', async () => {
      const imageTabTitle = page.getTabTitle(0);
      await browserWaitHelper.verifyElementVisibility(imageTabTitle);
    });

    it('Test should check if 3D tab title is displayed', async () => {
      const tab3DTitle = page.getTabTitle(1);
      await browserWaitHelper.verifyElementVisibility(tab3DTitle);
    });

    it('Test should check if translate for image tab title is correct', async () => {
      const imageTabTitleText = page.getTabTitleText(0);
      await browserWaitHelper.verifyElementTextPresence(
        imageTabTitleText,
        'Image'
      );
    });

    it('Test should check if translate for 3D tab title is correct', async () => {
      const tab3DTitleText = page.getTabTitleText(1);
      await browserWaitHelper.verifyElementTextPresence(tab3DTitleText, '3D');
    });

    it('Test should check if detail container is displayed', async () => {
      const detailContainer = page.getNoSelectionContainer();
      await browserWaitHelper.verifyElementVisibility(detailContainer);
    });

    it('Test should check if translate for detail container is correct', async () => {
      const noSelectedText = page.getNoSelectText();
      await browserWaitHelper.verifyElementTextPresence(
        noSelectedText,
        'Select a valve to preview'
      );
    });

    it('Test should check if dropdowneditor icon appears', async () => {
      index = await page.getDropdowneditorIcons().count();
      for (let i = 0; i < index; i++) {
        const dropdownEditorIcon = page.getDropdowneditorIcons().get(i);
        await browserWaitHelper.verifyElementVisibility(dropdownEditorIcon);
      }
    });

    it('Test if image tab shows up in the detail area', async () => {
      const imageTabText = page.getImageTabText();
      await browserWaitHelper.verifyElementTextPresence(imageTabText, 'Image');
    });

    it('Test if 3D tab shows up in the detail area', async () => {
      const tab3DText = page.get3DTabText();
      await browserWaitHelper.verifyElementTextPresence(tab3DText, '3D');
    });

    it('Test should check if reset icon appears when type', async () => {
      index = await page.getResetButtons().count();
      for (let i = 0; i < index; i++) {
        await page
          .getTexteditorInputs()
          .get(i)
          .sendKeys(wrongString);
        const resetIcon = page.getResetButtons().get(i);
        await browserWaitHelper.verifyElementVisibility(resetIcon);
      }
    });

    it('Test should check if reset button works', async () => {
      index = await page.getResetButtons().count();
      for (let i = 0; i < index; i++) {
        const textEditorInputs = page.getTexteditorInputs().get(i);

        await textEditorInputs.sendKeys(wrongString);
        await browser.driver.sleep(sleepTime);
        const resetButtons = page.getResetButtons().get(i);
        await browserWaitHelper.waitForElementToBeClickable(resetButtons);

        await resetButtons.click();
        await browser.driver.sleep(sleepTime);

        await browserWaitHelper.verifyElementTextPresence(
          textEditorInputs,
          page.stringEmpty
        );

        await browserWaitHelper.waitForElementToBeClickable(textEditorInputs);

        await textEditorInputs.click();
        await browser.driver.sleep(sleepTime);
      }
    });

    it('Test should check if reset icon disappears after click on it', async () => {
      index = await page.getResetButtons().count();
      for (let i = 0; i < index; i++) {
        const textEditorInputs = page.getTexteditorInputs().get(i);

        await textEditorInputs.sendKeys(wrongString);
        await browser.driver.sleep(sleepTime);
        const resetButtons = page.getResetButtons().get(i);
        await browserWaitHelper.waitForElementToBeClickable(resetButtons);

        await resetButtons.click();
        await browser.driver.sleep(sleepTime);
        expect(await resetButtons.isDisplayed()).toBe(false);
        await browserWaitHelper.waitForElementToBeClickable(textEditorInputs);

        await textEditorInputs.click();
        await browser.driver.sleep(sleepTime);
      }
    });

    //TODO: decomment when search is added back
    // it('Test should check if placeholder is "No valves found" if try to search non-existent item', async () => {
    //   index = await page.getTexteditorInputs().count();
    //   await browser.driver.sleep(sleepTime);
    //   await page
    //     .getTexteditorInputs()
    //     .get(0)
    //     .sendKeys(wrongString);
    //   await browser.driver.sleep(sleepTime);
    //   const datagridNodata = page.getDatagridNodata();
    //   await browserWaitHelper.verifyElementTextPresence(
    //     datagridNodata,
    //     noValvesFound
    //   );
    // });

    it('Test should check if dropdowns placeholder is "No result" if try to search non-existent item', async () => {
      index = await page.getSelectBoxes().count();
      for (let i = 0; i < index; i++) {
        const selectedBoxInput = page.getSelectBoxInput(i);
        await browserWaitHelper.waitForElementToBeClickable(selectedBoxInput);

        await selectedBoxInput.click();
        await browser.driver.sleep(sleepTime);
        await selectedBoxInput.sendKeys(wrongString);
        await browser.driver.sleep(sleepTime);

        const noResultMessage = page.getEmptyMessages().get(0);
        await browserWaitHelper.verifyElementVisibility(noResultMessage);
      }
    });

    it('Test should check if select box has red border if try to search non-existent item', async () => {
      index = await page.getSelectBoxes().count();
      for (let i = 0; i < index; i++) {
        const selectedBoxInput = page.getSelectBoxInput(i);
        await browserWaitHelper.waitForElementToBeClickable(selectedBoxInput);

        await selectedBoxInput.click();
        await browser.driver.sleep(sleepTime);
        await selectedBoxInput.sendKeys(wrongString);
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
      const textEditorInputs = page.getTexteditorInputs().get(0);
      await browserWaitHelper.waitForElementToBeClickable(textEditorInputs);

      await textEditorInputs.click();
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
    const sleepTime = 500;
    const searchPumps = 'Search pumps';
    const availablePumps = 'Available pumps';
    const selectedPump = 'Selected pump';
    const wrongString = 'testTestTest';
    const noPumpsFound = 'No pumps found';
    const browserWaitHelper = new BrowserWaitHelper();

    beforeEach(async () => {
      await page.navigateTo(accessToken, 'pump');
      await browser.waitForAngular();
      await browser.driver.sleep(sleepTime);
    });

    //TODO: decomment when search is added back
    // it('Test if "Search pumps" label is displayed', async () => {
    //   const searchLabel = page.getFiltersLabel(0);
    //   await browserWaitHelper.verifyElementVisibility(searchLabel);
    // });

    //TODO: decomment when search is added back
    // it('Test if "Search pumps" label is correctly translated', async () => {
    //   const firstFilterLabel = page.getFiltersLabel(0);
    //   await browserWaitHelper.verifyElementTextPresence(
    //     firstFilterLabel,
    //     searchPumps
    //   );
    // });

    it('Test if "Available pumps" label is displayed', async () => {
      const availablePumpsLabel = page.getFiltersLabel(3);  // TODO: change to 4 when search is added back
      await browserWaitHelper.verifyElementVisibility(availablePumpsLabel);
    });

    it('Test if "Available pumps" label is correctly translated', async () => {
      const fourthFilterLabel = page.getFiltersLabel(3);  // TODO: change to 4 when search is added back
      await browserWaitHelper.verifyElementTextPresence(
        fourthFilterLabel,
        availablePumps
      );
    });

    it('Test if "Selected pump" label is displayed', async () => {
      const selectedLabel = page.getSelectedLabel();
      await browserWaitHelper.verifyElementVisibility(selectedLabel);
    });

    it('Test if "Selected pump" label is correctly translated', async () => {
      const selectedLabel = page.getSelectedLabel();
      await browserWaitHelper.verifyElementTextPresence(
        selectedLabel,
        selectedPump
      );
    });

    // TODO: decomment THIS test only when search is added back.
    // it('Test if "No pumps found" text displays if try to search a non-existing item', async () => {
    //   await page
    //     .getTexteditorInputs()
    //     .get(0)
    //     .sendKeys(wrongString);
    //   await browser.driver.sleep(sleepTime);
    //   const datagridNodata = page.getDatagridNodata();
    //   await browserWaitHelper.verifyElementTextPresence(
    //     datagridNodata,
    //     noPumpsFound
    //   );
    // });

    // it('Test if Diameter is empty', async () => {
    //   await browser.driver.sleep(50 * sleepTime);
    //   const diameterSelectBox = page.getTexteditorInputs().get(3);
    //   await diameterSelectBox.sendKeys(wrongString);
    //   await browser.driver.sleep(sleepTime);

    //   const textEditorInputSecond = page.getTexteditorInputs().get(1);
    //   await browserWaitHelper.waitForElementToBeClickable(
    //     textEditorInputSecond
    //   );

    //   await textEditorInputSecond.click();
    //   await browser.driver.sleep(sleepTime);

    //   const getItems = page.getItems().get(0);
    //   await browserWaitHelper.waitForElementToBeClickable(getItems);

    //   await getItems.click();
    //   await browser.driver.sleep(sleepTime);

    //   const textEditorInputFourth = page.getTexteditorInputs().get(3);
    //   await browserWaitHelper.verifyElementTextPresence(
    //     textEditorInputFourth,
    //     ''
    //   );
    // });
  });
});
