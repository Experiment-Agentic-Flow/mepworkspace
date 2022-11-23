using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;

namespace hcui_e2e.Pages.CustomItem
{
  public class CreateAndTakeoffItemSliderPage : BasePageModel
  {
    private IWebElement _customItemSidePanel => WebDriver.FindElement(By.Id("customItemSidePanel"));
    private IWebElement _itemDescriptionTxtBox => WebDriver.FindElement(By.Id("txtItemDescription"));
    private IWebElement _catalogueNumberTxtBox => WebDriver.FindElement(By.Id("txtCatalogNumber"));
    private IWebElement _itemIsDropDownBox => WebDriver.FindElement(By.CssSelector("#measureTypeSelect > div > div > div.ng-input"));
    private IWebElement _selectedItemIsOption => WebDriver.FindElement(By.CssSelector("#measureTypeSelect > div > div > div.ng-value > span.ng-value-label"));
    private IWebElement _itemIsDropDownList => WebDriver.FindElement(By.CssSelector("#measureTypeSelect > ng-dropdown-panel"));
    private IWebElement _countBasedOption => _itemIsDropDownList.FindElement(By.XPath("//span[text()=' Count Based ']"));
    private IWebElement _lengthBasedOption => _itemIsDropDownList.FindElement(By.XPath("//span[text()=' Length Based ']"));
    private IWebElement _quantityTxtBox => WebDriver.FindElement(By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input"));
    private IWebElement _addWBSIcon => WebDriver.FindElement(By.CssSelector("#manageWbsEmpty > i"));
    private IWebElement _wbsDropDownList => WebDriver.FindElement(By.CssSelector("#wbsSelectionExtended > dx-drop-down-box > div.dx-dropdowneditor-input-wrapper > div > div.dx-texteditor-input-container > input"));
    private IWebElement _wbsTable => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody"));
    private IList<IWebElement> _allRowsInWBSTable => _wbsTable.FindElements(By.TagName("tr"));
    private IWebElement _manageWBSButton => WebDriver.FindElement(By.Id("manageWbsButton"));
    private IWebElement _sizeOneTxtBox => WebDriver.FindElement(By.Id("txtSizeOne"));
    private IWebElement _sizeOneClearButton => WebDriver.FindElement(By.Id("txtSizeOneClearBtn"));
    private IWebElement _sizeTwoTxtBox => WebDriver.FindElement(By.Id("txtSizeTwo"));
    private IWebElement _sizeTwoClearButton => WebDriver.FindElement(By.Id("txtSizeTwoClearBtn"));
    private IWebElement _sizeThreeTxtBox => WebDriver.FindElement(By.Id("txtSizeThree"));
    private IWebElement _sizeThreeClearButton => WebDriver.FindElement(By.Id("txtSizeThreeClearBtn"));
    private IWebElement _itemTypeTxtBox => WebDriver.FindElement(By.Id("itemTypeInput"));
    private IWebElement _manufacturerTxtBox => WebDriver.FindElement(By.Id("manufacturerInput"));
    private IWebElement _pricingGrid => WebDriver.FindElement(By.Id("takeoffPricingGrid"));
    private IWebElement _price => _pricingGrid.FindElement(By.CssSelector("div[data-test-field='price']"));
    private IWebElement _priceInputBox => WebDriver.FindElement(By.CssSelector("#tbPrice > div > div.dx-texteditor-input-container > input"));
    private IWebElement _laborGrid => WebDriver.FindElement(By.Id("takeoffLaborGrid"));
    private IWebElement _labor => _laborGrid.FindElement(By.CssSelector("div[data-test-field='labor']"));
    private IWebElement _laborUnit => _pricingGrid.FindElement(By.CssSelector("div[data-test-field='priceLaborUnit']"));
    private IWebElement _laborInputBox => WebDriver.FindElement(By.CssSelector("#tbLabor > div > div.dx-texteditor-input-container > input"));
    private IWebElement _priceLaborUnit => _laborGrid.FindElement(By.CssSelector("div[data-test-field='priceLaborUnit']"));
    private IWebElement _priceLaborUnitInputBox => _laborGrid.FindElement(By.CssSelector("#tbPriceLaborUnit > div > div.dx-texteditor-input-container > input"));
    private IWebElement _createAndCommitButton => WebDriver.FindElement(By.Id("submitButton"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("cancelButton"));
    private By _selectWBSComboBox = By.CssSelector("#wbsSelectionExtended > dx-drop-down-box > div.dx-dropdowneditor-input-wrapper > div > div.dx-texteditor-input-container > input");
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
    public void EnterItemDescription(string itemDescription) => ActionsHelper.SendKeys(_itemDescriptionTxtBox, itemDescription);
    public void EnterCatalogueNumber(string catalogueNumber) => ActionsHelper.SendKeys(_catalogueNumberTxtBox, catalogueNumber);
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
    public void EnterQuantity(string quantity) => ActionsHelper.SendKeys(_quantityTxtBox, quantity);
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
    public void ClickAddWBSIcon() => ActionsHelper.Click(_addWBSIcon);
    public void ClickWbsDropDownList() => ActionsHelper.Click(_wbsDropDownList);
    public bool IsWBSTagAlreadyAdded() { return (this._wbsTagRow != null); }
    public void ClickManageWbsButton() => ActionsHelper.Click(_manageWBSButton);
    public void EnterSizeOne(string sizeOne) =>  ActionsHelper.SendKeys(_sizeOneTxtBox, sizeOne);
    public void EnterSizeTwo(string sizeTwo) => ActionsHelper.SendKeys(_sizeTwoTxtBox, sizeTwo);
    public void EnterSizeThree(string sizeThree) => ActionsHelper.SendKeys(_sizeThreeTxtBox, sizeThree);
    public void EnterItemType(string itemType) => ActionsHelper.SendKeys(_itemTypeTxtBox, itemType);
    public void EnterManufacturer(string manufacturer) => ActionsHelper.SendKeys(_manufacturerTxtBox, manufacturer);
    public void EnterPrice(string price)
    {
      ActionsHelper.Click(_price);
      ActionsHelper.SendKeys(_priceInputBox, price);
    }
    public void EnterLabor(string labor)
    {
      ActionsHelper.Click(_labor);
      ActionsHelper.SendKeys(_laborInputBox, labor);
    }
    public void EnterPriceLaborUnit(string priceLaborUnit)
    {
      ActionsHelper.Click(_priceLaborUnit);
      ActionsHelper.BackspaceAndSendKeys(_priceLaborUnitInputBox, priceLaborUnit);
    }
    public void ClickCreateAndCommitButton() => ActionsHelper.Click(_createAndCommitButton);
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);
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
      WaitHelper.WaitUntilElementIsVisible(_selectWBSComboBox);
    }

    public void WaitForItemDescriptionToBeVisible(string itemDescription)
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("div[title='" + itemDescription + "']"), Times.THIRTY_SECONDS);
    }
  }
}
