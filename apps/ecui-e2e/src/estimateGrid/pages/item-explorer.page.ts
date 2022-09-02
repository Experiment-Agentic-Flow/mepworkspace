import { element, by, ElementFinder, browser, protractor } from 'protractor';
import { EstimateGridGlobals } from '../../globals/estimate-grid-globals';
import { ItemExplorerGlobals } from '../../globals/item-explorer-dialog-global';
import { WBSServiceUtil } from '../../serviceHelper/wbs-service-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { async } from 'q';
import { generateUniqueName } from '../../common/utils/name-helper.util';
enum DataType {
  Object = 0,
  String = 1,
  Number = 2,
  Boolean = 3,
  Date = 4,
  Array = 5
}

const wbsServiceUtil = new WBSServiceUtil();
const jsonCommon = require('../../common/testData/data.json');

export class ItemExplorerPage {
  static timeout = 30000;

  itemExplorerDialog = element(by.id('dialog-item-explorer-dialog'));
  applyButton = element(by.id('item-explorer-apply-buttonButton'));
  cancelButton = element(by.id('item-exploree-cancel-buttonButton'));
  wbsTab = element(by.id('item-explorer-dialog-tab2'));
  selectedCostTypes = element(by.css("div[id*=':costTypesSel']"));
  selectedWBSes = element(by.css("div[id*=':wbsSel']"));
  itemCodeBar = element(by.css("div[id*=':code']"));
  itemCodeInputText = element(by.css("div input[id*=':code']"));
  itemCodeError = element(by.css("span[id*=':codeError']"));
  itemDescriptionBar = element(by.css("div[id*=':descriptionBar']"));
  itemDescriptionInputText = element(by.css("div input[id*=':description']"));
  itemDescriptionError = element(by.css("span[id*=':descriptionError']"));

  public async isItemExplorerDialogDisplayed(): Promise<boolean> {
    return await this.itemExplorerDialog.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickCancelButton() {
    await this.cancelButton.click();
  }

  public async isApplyButtonEnabled(): Promise<boolean> {
    return await this.applyButton.isEnabled();
  }

  public async clickWBSTab() {
    await this.wbsTab.click();
  }

  public async getSelectedCostTypesFromMultiSelectCombobox(): Promise<string[]> {
    ItemExplorerGlobals.selectedCostTypes = await [];
    const text = await this.selectedCostTypes.getText();
    if (text.includes(', ')) {
      ItemExplorerGlobals.selectedCostTypes = await text.split(', ');
    } else {
      ItemExplorerGlobals.selectedCostTypes = await [text];
    }
    return await ItemExplorerGlobals.selectedCostTypes;
  }

  public async getSelectedWBSFromMultiSelectCombobox(): Promise<string[]> {
    ItemExplorerGlobals.selectedWBSes = await [];
    const text = await this.selectedWBSes.getText();
    if (text.includes(', ')) {
      ItemExplorerGlobals.selectedWBSes = await text.split(', ');
    } else {
      ItemExplorerGlobals.selectedWBSes = await [text];
    }
    return await ItemExplorerGlobals.selectedWBSes;
  }

  public async getSelectedWorkBreakdownMinorCodeFromWBSTypeCombobox(wbsName: string) {
    ItemExplorerGlobals.selectedWorkBreakdownMinorCode = await '';
    const wbsTypeCombobox = element
      .all(
        by.xpath(
          "//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'" +
            wbsName +
            "')]//ancestor::div[contains(@id,'hierwbsType')]//child::div[@class='wbs-cell']"
        )
      )
      .last();
    const text = await wbsTypeCombobox.getText();
    if (text !== '') {
      const results = await text.split(/ (.*)/);
      return (ItemExplorerGlobals.selectedWorkBreakdownMinorCode = await results[0]);
    } else {
      return (ItemExplorerGlobals.selectedWorkBreakdownMinorCode = await text);
    }
  }

  public async getSelectedWorkBreakdownMinorIds(selectedWBSesArr: string[]) {
    ItemExplorerGlobals.selectedWorkBreakdownMinorIds = await [];
    for (const wbs of selectedWBSesArr) {
      const minorCode = await this.getSelectedWorkBreakdownMinorCodeFromWBSTypeCombobox(wbs);
      await wbsServiceUtil.getMinorWorkBreakdownIdByCode(wbs, minorCode);
      await ItemExplorerGlobals.selectedWorkBreakdownMinorIds.push(WBSGlobals.workBreakdownId);
    }
    return await ItemExplorerGlobals.selectedWorkBreakdownMinorIds.sort();
  }

  public async parseValueFromElement(elem: ElementFinder, dataType: DataType): Promise<string | number | boolean> {
    let valueFromElement: string | number | boolean;
    await browser
      .actions()
      .mouseMove(elem)
      .perform();
    const text = await elem.getAttribute('title');
    if (text) {
      if (dataType === DataType.Number) {
        valueFromElement = await 0;

        if (text.includes('$')) {
          await text.replace('$', '');
        }
        await text.trim();
        valueFromElement = await Number(text);
      } else if (dataType === DataType.String) {
        valueFromElement = await '';
        valueFromElement = await text;
      } else if (dataType === DataType.Boolean) {
        valueFromElement = await false;
        if (text && text !== 'false') valueFromElement = await true;
      }
    }
    return await valueFromElement;
  }

  public async getValueFromService(itemInfoFromService: {}, fieldName: string): Promise<string | number | boolean> {
    let valueFromService: string | number | boolean;

    if (fieldName.indexOf(':') >= 0) {
      const keys = await fieldName.split(':');
      if (keys[0] === 'cost') {
        const costTypeCode = await keys[1];
        const fieldNameForCost = await keys[2];
        if (fieldNameForCost.includes('Input')) {
          const result = await fieldNameForCost.replace('Input', '');
          valueFromService = await itemInfoFromService['costs'][costTypeCode][result];
        } else {
          valueFromService = await itemInfoFromService['costs'][costTypeCode][fieldNameForCost];
        }
      } else if (keys[0] === 'grand') {
        const fieldNameForCost = await keys[1];
        valueFromService = await itemInfoFromService[fieldNameForCost];
      }
    } else if (fieldName.includes('takeoffUnit')) {
      const result = await fieldName.replace('Input', '');
      valueFromService = await itemInfoFromService[result];
    } else {
      valueFromService = await itemInfoFromService[fieldName];
    }
    return await valueFromService;
  }

  public async isRelevantInfoDisplayedInIE(itemInfoFromService: {}): Promise<boolean> {
    const fieldInfos = await [
      { fieldName: 'code', dataType: DataType.String },
      { fieldName: 'description', dataType: DataType.String },
      { fieldName: 'takeoffQuantity', dataType: DataType.Number },
      { fieldName: 'takeoffQuantityMultiplier', dataType: DataType.Number },
      { fieldName: 'takeoffQuantityAdjusted', dataType: DataType.Number },
      { fieldName: 'takeoffUnitInput', dataType: DataType.String },
      { fieldName: 'grand:totalUnitCost', dataType: DataType.Number },
      { fieldName: 'grand:total', dataType: DataType.Number },

      // Labor

      { fieldName: 'cost:Labor:conversion', dataType: DataType.Number },
      {
        fieldName: 'cost:Labor:quantityAdjustment',
        dataType: DataType.Number
      },
      { fieldName: 'cost:Labor:conversionAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Labor:rate', dataType: DataType.Number },
      { fieldName: 'cost:Labor:quantity', dataType: DataType.Number },
      { fieldName: 'cost:Labor:unitCost', dataType: DataType.Number },
      { fieldName: 'cost:Labor:costAdjustment', dataType: DataType.Number },
      { fieldName: 'cost:Labor:unitCostAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Labor:quantityAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Labor:rateAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Labor:total', dataType: DataType.Number },
      { fieldName: 'cost:Labor:totalAdjusted', dataType: DataType.Number },

      // Material

      { fieldName: 'cost:Material:conversion', dataType: DataType.Number },
      { fieldName: 'cost:Material:conversionAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Material:costAdjustment', dataType: DataType.Number },
      { fieldName: 'cost:Material:rate', dataType: DataType.Number },
      { fieldName: 'cost:Material:rateAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Material:quantity', dataType: DataType.Number },
      { fieldName: 'cost:Material:quantityAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Material:total', dataType: DataType.Number },
      { fieldName: 'cost:Material:unitInput', dataType: DataType.String },
      { fieldName: 'cost:Material:unitCost', dataType: DataType.Number },
      { fieldName: 'cost:Material:unitCostAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Material:quantityAdjustment', dataType: DataType.Number },

      // Equipment

      { fieldName: 'cost:Equipment:conversion', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:quantityAdjustment', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:conversionAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:rate', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:quantity', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:unitCost', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:costAdjustment', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:unitCostAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:quantityAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:rateAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:total', dataType: DataType.Number },
      { fieldName: 'cost:Equipment:totalAdjusted', dataType: DataType.Number },

      // Subcontractor

      { fieldName: 'cost:Subcontractor:conversion', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:quantityAdjustment', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:conversionAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:quantity', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:unitCost', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:costAdjustment', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:unitCostAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:quantityAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:total', dataType: DataType.Number },
      { fieldName: 'cost:Subcontractor:totalAdjusted', dataType: DataType.Number },

      // Other

      { fieldName: 'cost:Other:unitCost', dataType: DataType.Number },
      { fieldName: 'cost:Other:costAdjustment', dataType: DataType.Number },
      { fieldName: 'cost:Other:unitCostAdjusted', dataType: DataType.Number },
      { fieldName: 'cost:Other:total', dataType: DataType.Number },
      { fieldName: 'cost:Other:totalAdjusted', dataType: DataType.Number }
    ];

    const results: boolean[] = await [];
    let valueFromPage: string | number | boolean;
    let valueFromService: string | number | boolean;

    for (const fieldInfo of fieldInfos) {
      const fieldName = await fieldInfo.fieldName;
      const elementId = (await 'item:') + itemInfoFromService['id'] + ':' + fieldName;
      const elem = await element(by.css("input[id='" + elementId + "']"));

      const keys = await fieldName.split(':');
      if (keys[0] === 'cost') {
        if (EstimateGridGlobals.takeoffRecordSelectedCostTypes.indexOf(keys[1]) === -1) {
          continue;
        }
      }

      valueFromPage = await this.parseValueFromElement(elem, fieldInfo.dataType);
      valueFromService = await this.getValueFromService(itemInfoFromService, fieldName);
      await results.push(valueFromService === valueFromPage);
    }
    await this.getSelectedWBSFromMultiSelectCombobox();
    await this.clickWBSTab();
    await this.getSelectedWorkBreakdownMinorIds(ItemExplorerGlobals.selectedWBSes);
    await results.push(
      JSON.stringify(ItemExplorerGlobals.selectedWorkBreakdownMinorIds) ===
        JSON.stringify(EstimateGridGlobals.WBSMinorIdsLinkedToTakeoffRecord)
    );

    return await results.every(result => result === true);
  }

  public async isItemCodeFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.itemCodeBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isItemCodeFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.itemCodeBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async clickItemCodeField() {
    await this.itemCodeInputText.click();
  }

  public async getCode(): Promise<string> {
    return (ItemExplorerGlobals.itemCode = await this.itemCodeInputText.getAttribute('title'));
  }

  public async clearTheItemCodeField() {
    await this.clickItemCodeField();
    await this.getCode();
    for (let i = 0; i < ItemExplorerGlobals.itemCode.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async editItemCode(itemCode: string = generateUniqueName(4)) {
    await this.clearTheItemCodeField();
    await this.itemCodeInputText.sendKeys(itemCode);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await this.getCode();
  }

  public async getItemCodeErrorString(): Promise<string> {
    return await this.itemCodeError.getText();
  }

  public async isItemDescriptionFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.itemDescriptionBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isItemDescriptionFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.itemDescriptionBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async clickItemDescriptionField() {
    await this.itemDescriptionInputText.click();
  }

  public async getDescription(): Promise<string> {
    return (ItemExplorerGlobals.itemDescription = await this.itemDescriptionInputText.getAttribute('title'));
  }

  public async clearTheItemDescriptionField() {
    await this.clickItemDescriptionField();
    await this.getDescription();
    for (let i = 0; i < ItemExplorerGlobals.itemDescription.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async editItemDescription(itemDescription: string = generateUniqueName(4)) {
    await this.clearTheItemDescriptionField();
    await this.itemDescriptionInputText.sendKeys(itemDescription);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await this.getDescription();
  }

  public async getItemDescriptionErrorString(): Promise<string> {
    return await this.itemDescriptionError.getText();
  }
}
