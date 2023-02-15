using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;

namespace hcui_e2e.Pages.CustomItem
{
  public class CreateAndTakeoffItemSliderPage : BasePageModel
  {
    public CreateAndTakeoffItemSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
   
    // By Locators
    private By _byCustomItemSidePanel = By.Id("customItemSidePanel");
    private By _byItemDescriptionTxtBox = By.Id("txtItemDescription");
    private By _byCatalogueNumberTxtBox = By.Id("txtCatalogNumber");
    private By _byQuantityTxtBox = By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input");
    private By _bySizeOneTxtBox = By.Id("txtSizeOne");
    private By _bySizeTwoTxtBox = By.Id("txtSizeTwo");
    private By _bySizeThreeTxtBox = By.Id("txtSizeThree");
    private By _byItemTypeTxtBox = By.Id("itemTypeInput");
    private By _byManufacturerTxtBox = By.Id("manufacturerInput");
    private By _byPrice = By.CssSelector("div[data-test-field='price']");
    private By _byPricingGrid = By.Id("takeoffPricingGrid");
    private By _byPriceInputBox = By.CssSelector("#tbPrice > div > div.dx-texteditor-input-container > input");
    private By _byLabor = By.CssSelector("div[data-test-field='labor']");
    private By _byLaborGrid = By.Id("takeoffLaborGrid");
    private By _byLaborInputBox = By.CssSelector("#tbLabor > div > div.dx-texteditor-input-container > input");
    private By _byCreateAndCommitButton = By.Id("submitButton");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byTableRow = By.TagName("tr");
    private By _byAddWBSIcon = By.CssSelector("#manageWbsEmpty > i");
    private By _bySelectWBSComboBox = By.CssSelector("#wbsSelectionExtended > dx-drop-down-box > div.dx-dropdowneditor-input-wrapper > div > div.dx-texteditor-input-container > input");
    private By _byWbsDropDownList = By.CssSelector("#wbsSelectionExtended > dx-drop-down-box > div.dx-dropdowneditor-input-wrapper > div > div.dx-texteditor-input-container > input");
    private By _byManageWBSButton = By.Id("manageWbsButton");

    //IWebElements
    private IWebElement _itemIsDropdown => WebDriver.FindElement(By.Id("measureTypeSelect"));
    public IWebElement _wbsTagRow;
    private IWebElement _wbsTable => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody"));
    private IList<IWebElement> _allRowsInWBSTable => _wbsTable.FindElements(_byTableRow);

    //IReadOnlyCollection<IWebElement>
    private IReadOnlyCollection<IWebElement> _itemIsCombobox => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));

    // methods
    public void EnterItemDescription(string itemDescription) => ActionsHelper.SendKeys(_byItemDescriptionTxtBox, itemDescription);
    public void EnterCatalogueNumber(string catalogueNumber) => ActionsHelper.SendKeys(_byCatalogueNumberTxtBox, catalogueNumber);
    public void EnterQuantity(string quantity) => ActionsHelper.SendKeys(_byQuantityTxtBox, quantity);
    public void ClickItemIsDropdown() => ActionsHelper.Click(_itemIsDropdown);
    public void SelectItemIs(string itemIs)
    {
      ClickItemIsDropdown();
      ActionsHelper.ClickSpecificRecord(_itemIsCombobox, itemIs);
    }
    public void EnterSizeOne(string sizeOne) => ActionsHelper.SendKeys(_bySizeOneTxtBox, sizeOne);
    public void EnterSizeTwo(string sizeTwo) => ActionsHelper.SendKeys(_bySizeTwoTxtBox, sizeTwo);
    public void EnterSizeThree(string sizeThree) => ActionsHelper.SendKeys(_bySizeThreeTxtBox, sizeThree);
    public void EnterItemType(string itemType) => ActionsHelper.SendKeys(_byItemTypeTxtBox, itemType);
    public void EnterManufacturer(string manufacturer) => ActionsHelper.SendKeys(_byManufacturerTxtBox, manufacturer);
    public void EnterPrice(string price)
    {
      ActionsHelper.Click(_byPrice);
      ActionsHelper.SendKeys(_byPriceInputBox, price);
    }
    public void EnterLabor(string labor)
    {
      ActionsHelper.Click(_byLabor);
      ActionsHelper.SendKeys(_byLaborInputBox, labor);
    }
    public void ClickCreateAndCommitButton() => ActionsHelper.Click(_byCreateAndCommitButton);
    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);
    public void WaitForItemDescriptionToBeVisible(string itemDescription) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("div[title='" + itemDescription + "']"), Times.THIRTY_SECONDS);
    public void ClickAddWBSIcon() => ActionsHelper.Click(_byAddWBSIcon);
    public void ClickWbsDropDownList() => ActionsHelper.Click(_byWbsDropDownList);
    public void ClickManageWbsButton() => ActionsHelper.Click(_byManageWBSButton);
    public bool IsWBSTagAlreadyAdded() { return (this._wbsTagRow != null); }
    public void WaitForWBSComboToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySelectWBSComboBox);
   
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

    public bool IsAddWBSIconDisplayed()
    {
      bool isDisplayed = ActionsHelper.IsElementDisplayed(_byAddWBSIcon);
      return isDisplayed;
    }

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
          isDisplayed = ActionsHelper.IsElementDisplayed(By.CssSelector("div[title='" + tagName + "']"));
          ClickWbsDropDownList();
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }
  }
}
