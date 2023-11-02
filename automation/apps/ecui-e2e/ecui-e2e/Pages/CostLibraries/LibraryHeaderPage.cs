using MEP.automation.core;
using MEP.automation.core.Helpers;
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

    private IWebElement _addWBSEditor => WebDriver.FindElement(_byAddWBSEditor);

    public bool IsItemsRadioButtonSelected() => ActionsHelper.ReturnIsElementSelected(_byItemsRadioButton);

    public void ClickItemsRadioButton() => ActionsHelper.Click(_byItemsRadioButton);

    public void ClickAddWBSButton() => ActionsHelper.Click(_byAddWBSButton);

    public void AddWBS(string wbsHierarchyName)
    {
      ClickAddWBSButton();
      WaitHelper.WaitUntilElementIsVisible(_byAddWBSEditor);
      WebDriver.SwitchTo().ActiveElement().SendKeys(wbsHierarchyName + Keys.Enter);
    }

    public List<string> GetWBSChipTexts() => ActionsHelper.ReturnTextFromWebElementsCollection(_byWBSChipText);
  }
}
