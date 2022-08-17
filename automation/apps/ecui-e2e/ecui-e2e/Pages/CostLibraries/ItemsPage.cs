using ecui_e2e.Helper.Common;
using MEP.automation.core;
using MEP.automation.core.Pages;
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

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> _itemRows => WebDriver.FindElements(By.ClassName("item-row-container"));
    private IReadOnlyCollection<IWebElement> _itemDescriptionTextInputs => WebDriver.FindElements(By.CssSelector("input[id*=':description']"));
    private IReadOnlyCollection<IWebElement> _isTaxableCheckboxes => WebDriver.FindElements(By.CssSelector("div[id*=':isTaxable'] span"));

    // IWebElement elements
    private IWebElement _addButton => WebDriver.FindElement(By.Id("add-itemButton"));
    private IWebElement _itemCodeUndefinedRow => WebDriver.FindElement(By.Id("item::code"));
    private IWebElement _undefinedItemRow => WebDriver.FindElement(By.Id("ircundefinedexp"));

    public void ClickAddButton() => ActionsHelper.Click(_addButton);

    public void EnterItemCodeForUndefinedRow() => ActionsHelper.SendKeys(_itemCodeUndefinedRow, _randomGeneratorHelper.RandomString(5));

  }
}
