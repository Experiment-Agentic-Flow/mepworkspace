using MEP.automation.core;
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
    private By _byAddWBSEditor = By.Id("panelWbsTypes-editor");
    private By _byItemsRadioButton = By.Id("itemsRadioButton");
    private By _byAddWBSButton = By.Id("panelWbsTypesAddButton");

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _wbsChipText => WebDriver.FindElements(_byWBSChipText);

    // IWebElement elements

    private IWebElement _addWBSEditor => WebDriver.FindElement(_byAddWBSEditor);

    public bool IsItemsRadioButtonSelected() => _itemsRadioButton.Selected;

    public void ClickItemsRadioButton() => ActionsHelper.Click(_byItemsRadioButton);

    public void ClickAddWBSButton() => ActionsHelper.Click(_byAddWBSButton);

    public void AddWBS(string wbsHierarchyName)
    {
      ClickAddWBSButton();
      WaitHelper.WaitUntilElementIsVisible(_byAddWBSEditor);
      WebDriver.SwitchTo().ActiveElement().SendKeys(wbsHierarchyName + Keys.Enter);
    }

    public List<string> GetWBSChipTexts() => ActionsHelper.ReturnTexts(_wbsChipText, _byWBSChipText);
  }
}
