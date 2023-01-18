using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;

namespace hcui_e2e.Pages.CustomItem
{
  public class CreateAndTakeoffItemSliderPage : BasePageModel
  {

    // By Locators
    private By _byAddWBSIcon = By.CssSelector("#manageWbsEmpty > i");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCatalogueNumberTxtBox = By.Id("txtCatalogNumber");
    private By _byCountBase = By.CssSelector("span[class='ng-option-label'][ng-reflect-ng-item-label=' Count Based ']");
    private By _byCreateAndCommitButton = By.Id("submitButton");
    private By _byCustomItemSidePanel = By.Id("customItemSidePanel");
    private By _byItemDescriptionTxtBox = By.Id("txtItemDescription");
    private By _byItemIsDropDownBox = By.Id("measureTypeSelect");
    private By _byItemIsDropDownList = By.CssSelector("#measureTypeSelect > ng-dropdown-panel");
    private By _byItemTypeTxtBox = By.Id("itemTypeInput");
    private By _byLabor = By.CssSelector("div[data-test-field='labor']");
    private By _byLaborGrid = By.Id("takeoffLaborGrid");
    private By _byLaborInputBox = By.CssSelector("#tbLabor > div > div.dx-texteditor-input-container > input");
    private By _byLengthBase = By.CssSelector("span[class='ng-option-label'][ng-reflect-ng-item-label=' Length Based ']");
    private By _byManageWBSButton = By.Id("manageWbsButton");
    private By _byManufacturerTxtBox = By.Id("manufacturerInput");
    private By _byPrice = By.CssSelector("div[data-test-field='price']");
    private By _byPricingGrid = By.Id("takeoffPricingGrid");
    private By _byPriceInputBox = By.CssSelector("#tbPrice > div > div.dx-texteditor-input-container > input");
    private By _byQuantityTxtBox = By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input");
    private By _bySelectedItem = By.CssSelector("#measureTypeSelect > div > div > div.ng-value > span.ng-value-label");
    private By _bySelectWBSComboBox = By.CssSelector("#wbsSelectionExtended > dx-drop-down-box > div.dx-dropdowneditor-input-wrapper > div > div.dx-texteditor-input-container > input");
    private By _bySizeOneTxtBox = By.Id("txtSizeOne");
    private By _bySizeThreeTxtBox = By.Id("txtSizeThree");
    private By _bySizeTwoTxtBox = By.Id("txtSizeTwo");
    private By _byTableRow = By.TagName("tr");
    private By _byWbsDropDownList = By.CssSelector("#wbsSelectionExtended > dx-drop-down-box > div.dx-dropdowneditor-input-wrapper > div > div.dx-texteditor-input-container > input");


    // WebElements    
    private IWebElement _customItemSidePanel => WebDriver.FindElement(_byCustomItemSidePanel);
    private IWebElement _itemIsDropDownBox => WebDriver.FindElement(_byItemIsDropDownBox);
    private IWebElement _selectedItemIsOption => WebDriver.FindElement(_bySelectedItem);
    private IWebElement _itemIsDropDownList => WebDriver.FindElement(_byItemIsDropDownList);
    private IWebElement _countBasedOption => _itemIsDropDownList.FindElement(_byCountBase);
    private IWebElement _lengthBasedOption => _itemIsDropDownList.FindElement(_byLengthBase);
    private IWebElement _addWBSIcon => WebDriver.FindElement(_byAddWBSIcon);
    private IWebElement _wbsTable => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody"));
    private IList<IWebElement> _allRowsInWBSTable => _wbsTable.FindElements(_byTableRow);
    private IWebElement _pricingGrid => WebDriver.FindElement(_byPricingGrid);
    private IWebElement _price => _pricingGrid.FindElement(_byPrice);
    private IWebElement _laborGrid => WebDriver.FindElement(_byLaborGrid);
    private IWebElement _labor => _laborGrid.FindElement(_byLabor);

    public IWebElement _wbsTagRow;

    public IWebElement GetWBSTagRow(string wbsTag)
    {
      foreach (IWebElement row in _allRowsInWBSTable)
      {
        IWebElement wbsTagRow = row.FindElement(By.TagName("td"));
        if (wbsTagRow.Text.Equals(wbsTag))
        {
          _wbsTagRow = wbsTagRow;
          break;
        };
      }
      return _wbsTagRow;
    }

    public enum ItemIsOptions
    {
      CountBased,
      LengthBased
    }

    public CreateAndTakeoffItemSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public bool IsCustomItemPanelDisplayed()
    {
      try
      {
        return _customItemSidePanel.Displayed;
      }
      catch
      {
        return false;
      }
    }
    public void EnterItemDescription(string itemDescription) => ActionsHelper.SendKeys(_byItemDescriptionTxtBox, itemDescription);
    public void EnterCatalogueNumber(string catalogueNumber) => ActionsHelper.SendKeys(_byCatalogueNumberTxtBox, catalogueNumber);
    public void SelectItemIsOption(string itemIs)
    {
      string selectedOption = _selectedItemIsOption.Text.Replace(" ", "");
      ItemIsOptions selectedOptionAsEnum = (ItemIsOptions)Enum.Parse(typeof(ItemIsOptions), selectedOption);

      ItemIsOptions selectOption = (ItemIsOptions)Enum.Parse(typeof(ItemIsOptions), itemIs);

      _itemIsDropDownBox.Click();

      if (selectOption != selectedOptionAsEnum)
      {
        ActionsHelper.Click(selectOption == ItemIsOptions.CountBased ? _countBasedOption : _lengthBasedOption);
      }
    }
    public void EnterQuantity(string quantity) => ActionsHelper.SendKeys(_byQuantityTxtBox, quantity);
    public bool IsAddWBSIconDisplayed()
    {
      try
      {
        return _addWBSIcon.Displayed;
      }
      catch
      {
        return false;
      }
    }
    public void ClickAddWBSIcon() => ActionsHelper.Click(_byAddWBSIcon);
    public void ClickWbsDropDownList() => ActionsHelper.Click(_byWbsDropDownList);
    public bool IsWBSTagAlreadyAdded() { return (this._wbsTagRow != null); }
    public void ClickManageWbsButton() => ActionsHelper.Click(_byManageWBSButton);
    public void EnterSizeOne(string sizeOne) => ActionsHelper.SendKeys(_bySizeOneTxtBox, sizeOne);
    public void EnterSizeTwo(string sizeTwo) => ActionsHelper.SendKeys(_bySizeTwoTxtBox, sizeTwo);
    public void EnterSizeThree(string sizeThree) => ActionsHelper.SendKeys(_bySizeThreeTxtBox, sizeThree);
    public void EnterItemType(string itemType) => ActionsHelper.SendKeys(_byItemTypeTxtBox, itemType);
    public void EnterManufacturer(string manufacturer) => ActionsHelper.SendKeys(_byManufacturerTxtBox, manufacturer);
    public void EnterPrice(string price)
    {
      ActionsHelper.Click(_price);
      ActionsHelper.SendKeys(_byPriceInputBox, price);
    }
    public void EnterLabor(string labor)
    {
      ActionsHelper.Click(_labor);
      ActionsHelper.SendKeys(_byLaborInputBox, labor);
    }

    public void ClickCreateAndCommitButton() => ActionsHelper.Click(_byCreateAndCommitButton);
    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);
    public bool IsWBSTagDisplayedInCombo(string tagName)
    {
      bool isDisplayed;
      try
      {
        if (IsAddWBSIconDisplayed() == true)
        {
          isDisplayed = false;
        }
        else
        {
          ClickWbsDropDownList();
          IWebElement TagName = WebDriver.FindElement(By.CssSelector("div[title='" + tagName + "']"));
          isDisplayed = ActionsHelper.IsElementDisplayed(TagName);
          ClickWbsDropDownList();
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }
    public void WaitForWBSComboToBeVisible()
    {
      WaitHelper.WaitUntilElementIsVisible(_bySelectWBSComboBox);
    }

    public void WaitForItemDescriptionToBeVisible(string itemDescription)
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("div[title='" + itemDescription + "']"), Times.THIRTY_SECONDS);
    }
  }
}
