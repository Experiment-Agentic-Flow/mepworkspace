const jsonCommon = require('../testData/data.json')

export class UIValidationsUtil {

  public async isRedBorderBottomDisplayed(element): Promise<boolean> {

    const expectedColor = jsonCommon.borderBottom.redBorderBottom;

    let result = await element.getCssValue("border-bottom-color");

    return result === expectedColor;

  };

  public async isBlueBorderBottomDisplayed(element): Promise<boolean> {

    const expectedColor = jsonCommon.borderBottom.blueBorderBottom;

    let result = await element.getCssValue("border-bottom-color");

    return result === expectedColor;

  };

};