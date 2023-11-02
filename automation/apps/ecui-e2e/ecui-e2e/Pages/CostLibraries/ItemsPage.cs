using ecui_e2e.Helper.Common;
using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.CostLibraries
{
  public class ItemsPage : BasePageModel
  {
    private RandomGeneratorHelper _randomGeneratorHelper;
    public ItemsPage(WebDriverManager webDriverManager, RandomGeneratorHelper randomGeneratorHelper) : base(webDriverManager)
    {
      _randomGeneratorHelper = randomGeneratorHelper;
    }

    private By _byItemRows = By.ClassName("item-row-container");
    private By _byExpandCollapseIcons = By.CssSelector("div[id*=':expand-collapse'] i");
    private By _byTaxableCheckboxes = By.CssSelector("div[id*=':isTaxable'] span");
    private By _byItemCodeTextInput = By.CssSelector("input[id*=':code']");
    private By _byItemCodeUndefinedRow = By.Id("item::code");
    private By _byItemDescriptionTextInput = By.CssSelector("input[id*=':description']");
    private By _byCostTypesSelected = By.CssSelector("div[id*=':costTypesSel'] span");
    private By _byMoreButton = By.CssSelector("button[id='Button']");
    private By _byMoreDelete = By.Id("bsdropdown-noroute-item-Delete");
    private By _byMoreDuplicate = By.Id("bsdropdown-noroute-item-Duplicate");

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _itemRow => WebDriver.FindElements(_byItemRows);
    private IReadOnlyCollection<IWebElement> _itemDescriptionTextInput => WebDriver.FindElements(_byItemDescriptionTextInput);
    private IReadOnlyCollection<IWebElement> _expandCollapseIcon => WebDriver.FindElements(_byExpandCollapseIcons);
    private IReadOnlyCollection<IWebElement> _taxableCheckbox => WebDriver.FindElements(_byTaxableCheckboxes);
    private IReadOnlyCollection<IWebElement> _itemCodeTextInput => WebDriver.FindElements(_byItemCodeTextInput);
    private IReadOnlyCollection<IWebElement> _costTypesSelected => WebDriver.FindElements(_byCostTypesSelected);

    // IWebElement elements

    private IWebElement _addButton => WebDriver.FindElement(By.Id("add-itemButton"));
    private IWebElement _itemCodeUndefinedRow => WebDriver.FindElement(By.Id("item::code"));
    private IWebElement _undefinedItemRow => WebDriver.FindElement(By.Id("ircundefinedexp"));
    private IWebElement _emptyStateNoItems => WebDriver.FindElement(By.Id("undefined-noitems"));

    public void ClickAddButton() => ActionsHelper.Click(_addButton);

    public void EnterItemCodeForUndefinedRow(string code) => ActionsHelper.SendKeys(_byItemCodeUndefinedRow, code);

    public int GetCountOfItemRows() => ActionsHelper.ReturnCount(_byItemRows);

    public bool isItemRowExpanded(int index)
    {
      string result = ActionsHelper.ReturnAttributeValue(_expandCollapseIcon.ElementAt(index), _byExpandCollapseIcons, "class");
      if (result == "ticons ticons-chevron_down")
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    public void ClickExpandCollapseIcon(int index)
    {
      WaitHelper.WaitUntilElementIsVisible(_byExpandCollapseIcons);
      ActionsHelper.Click(_byExpandCollapseIcons, index);
    }

    public void EnterItemDescription(int index, string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description, index);

    public void ClickTaxableCheckBox(int index) => ActionsHelper.Click(_byTaxableCheckboxes, index);

    public string GetTaxableCheckboxBgColor(int index) => ActionsHelper.ReturnCssValue(_byTaxableCheckboxes, "background-color", index);

    public bool IsItemTaxable(int index)
    {
      string result = GetTaxableCheckboxBgColor(index);
      if (result == "rgb(55, 93, 154)")
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    public string GetItemCodeByIndex(int index) => ActionsHelper.ReturnAttributeValue(_itemCodeTextInput.ElementAt(index), _byItemCodeTextInput, "title");

    public List<string> GetListOfItemCodes() => ActionsHelper.ReturnAttributeValues(_itemCodeTextInput, _byItemCodeTextInput, "title");

    public string GetItemDescriptionByIndex(int index) => ActionsHelper.ReturnAttributeValue(_itemDescriptionTextInput.ElementAt(index), _byItemDescriptionTextInput, "title");

    public List<string> GetCostTypesSelected(int index)
    {
      List<string> costTypesSelected = new List<string>();
      string str = ActionsHelper.ReturnText(_byCostTypesSelected, index);
      var result = str.Split(',');
      foreach (var item in result)
      {
        costTypesSelected.Add(item.Trim());
      }
      return costTypesSelected;
    }

    public void ClickMoreButton(int index) => ActionsHelper.Click(_byMoreButton, index);

    public void ClickMoreDuplicate(int index) => ActionsHelper.Click(_byMoreDuplicate, index);

    public void ClickMoreDelete(int index) => ActionsHelper.Click(_byMoreDelete, index);

    public bool AreThereAnyItems() => _emptyStateNoItems.Displayed;

    public void WaitUntilItemRowCountChanges(int countBeforeTheChangeWasMade) => WaitHelper.WaitUntilCountChanges(_byItemRows, countBeforeTheChangeWasMade);

  }
}
