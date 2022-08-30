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
  public class LibraryHeaderPage : BasePageModel
  {
    public LibraryHeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byWBSChipText = By.CssSelector("div[id*='panelWbsTypes-'] div[id*='-text']");

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _wbsChipText => WebDriver.FindElements(_byWBSChipText);

    // IWebElement elements

    private IWebElement _itemsRadioButton => WebDriver.FindElement(By.Id("itemsRadioButton"));
    private IWebElement _addWBSButton => WebDriver.FindElement(By.Id("panelWbsTypesAddButton"));
    private IWebElement _addWBSEditor => WebDriver.FindElement(By.Id("panelWbsTypes-editor"));

    public bool IsItemsRadioButtonSelected() => _itemsRadioButton.Selected;

    public void ClickItemsRadioButton() => ActionsHelper.Click(_itemsRadioButton);

    public void ClickAddWBSButton() => ActionsHelper.Click(_addWBSButton);

    public void AddWBS(string wbsHierarchyName)
    {
      ClickAddWBSButton();
      WebDriver.SwitchTo().ActiveElement().SendKeys(wbsHierarchyName + Keys.Enter);
    }

    public List<string> GetWBSChipTexts() => ActionsHelper.ReturnTexts(_wbsChipText, _byWBSChipText);
  }
}
