import { isThisHour } from 'date-fns';
import { browser, protractor, ElementFinder, element } from 'protractor/built';
import { BrowserWaitHelper } from '../helpers/common/browser-wait.helper';
import * as CommonResources from '../resources/common.resources.json';

export class EventHandler {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  BrowserWaitHelper: BrowserWaitHelper;

  public async Click(element: any, index?: number, timeout?: number) {
    timeout == null
      ? await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element)
      : await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element, timeout);
    index == null ? await element.click() : await element.get(index).click();
  }

  public async ClearAndClick(element: any, index?: number, timeout?: number) {
    await element.clear();
    await this.Click(element, index, timeout);
  }

  public async ClickAndGetElementText(element: any) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    await browser.sleep(100);
    await this.Click(element);
    return await element.getText();
  }

  public async CountOfElements(element: any) {
    return await element.count();
  }

  public async DoubleClick(element) {
    await browser
      .actions()
      .mouseMove(element)
      .perform()
      .then(async function(x) {
        await browser
          .actions()
          .doubleClick(protractor.Button.LEFT)
          .perform();
      });
  }

  public async GetElementAttribute(element: any, attribute: string, index?: number) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return index == null ? await element.getAttribute(attribute) : await element.get(index).getAttribute(attribute);
  }

  public async GetElementMaxLength(element: any) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return await element.getAttribute(CommonResources.MaxLength);
  }

  public async GetElementPlaceholder(element: any) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return await element.getAttribute(CommonResources.Placeholder);
  }

  public async GetElementValue(element: any) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return await element.getAttribute(CommonResources.Value);
  }

  public async GetElementText(element: any, index?) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    return index == null ? await element.getText() : await element.get(index).getText();
  }

  public async GetValueFromRadioButton(element: any) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element);
    let value = null;
    const count = await element.count();
    for (let i = 0; i < count; i++) {
      value = await element.get(i).getAttribute('aria-checked');
      if (value === 'true') {
        return await element.get(i).getText();
      }
    }
    return null;
  }

  public async IsElementEnabled(element: any) {
    return await element.isEnabled();
  }

  public async IsElementPresent(element: any) {
    return element.isPresent();
  }

  public async IsElementInvisible(element: any) {
    try {
      await this.BrowserWaitHelper.BrowserWaitUntilInvisibilityOf(element);
      return true;
    } catch (error) {
      return false;
    }
  }

  public async LoopThroughElements(element, nameToFind, getText?) {
    const count = await this.CountOfElements(element);

    for (let i = 0; i < count; i++) {
      const nameFound = await this.GetElementText(element, i);
      if (nameFound === nameToFind) {
        if (getText == null) {
          await this.Click(element.get(i));
          break;
        } else {
          return await this.GetElementText(element.get(i));
        }
      }
    }
  }

  public async MouseDown(element: any) {
    await browser
      .actions()
      .mouseDown(element)
      .perform();
  }

  public async MouseMove(element: any, opt_offset?) {
    await browser
      .actions()
      .mouseMove(element, opt_offset)
      .perform();
  }

  public async MouseUp(element: any) {
    await browser
      .actions()
      .mouseMove(element)
      .perform();
  }

  public async SelectValueFromElement(element: any, value: string, timeout?: number) {
    timeout == null
      ? await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element)
      : await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(element, timeout);
    let index = 0;
    const count = await element.count();
    for (let i = 0; i < count; i++) {
      index = await element
        .get(i)
        .getText()
        .then(function (test: string) {
          if (test === value) {
            index = i;
          }
          return index;
        });
    }
    await this.Click(element, index);
    await browser.sleep(500);
  }

  public async SendKeys(value: string, element?: any) {
    if(!element) {
      await browser
        .actions()
        .sendKeys(value)
        .perform()
    }
    else {
      await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(element, 5000);
      await element.sendKeys(value);
    }
  }

  public async SendKeysPrepend(value: string) {
    // Set the cursor to the beginning of the existing text and add value
    await browser
      .actions()
      .sendKeys(protractor.Key.HOME)
      .sendKeys(value)
      .perform();
  }

  public async sendKeys(value: string, element?: ElementFinder): Promise<void> {
    if (!element) {
      await browser.actions().sendKeys(value).perform();
    } else {
      await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(element, 5000);
      await element.click();
      await element.clear();
      await element.sendKeys(value);
    }
  }

  public async isElementDisplayed(element: ElementFinder): Promise<boolean> {
    return element.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  public async clearInputBoxUsingBackspace(element: ElementFinder): Promise<void> {
    const existingText = await element.getAttribute('value');
    for (let i = 0; i < existingText.length; i++) {
      await this.sendKeys(protractor.Key.BACK_SPACE, element);
    }
  }
}
