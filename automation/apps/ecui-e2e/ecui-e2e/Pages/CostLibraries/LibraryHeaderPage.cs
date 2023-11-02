using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.CostLibraries
{
  public class LibraryHeaderPage : BasePageModel
  {
    public LibraryHeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byAddWBSButton = By.Id("panelWbsTypesAddButton");
    private By _byAddWBSEditor = By.Id("panelWbsTypes-editor");
    private By _byItemsRadioButton = By.Id("itemsRadioButton");
    private By _byWBSChipText = By.CssSelector("div[id*='panelWbsTypes-'] div[id*='-text']");

    #endregion // By Locators

    #region // Methods

    public void AddWBS(string wbsHierarchyName)
    {
      ClickAddWBSButton();
      WaitHelper.WaitUntilElementIsVisible(_byAddWBSEditor);
      WebDriver.SwitchTo().ActiveElement().SendKeys(wbsHierarchyName + Keys.Enter);
    }

    public void ClickAddWBSButton() => ActionsHelper.Click(_byAddWBSButton);

    public void ClickItemsRadioButton() => ActionsHelper.Click(_byItemsRadioButton);

    public List<string> GetWBSChipTexts() => ActionsHelper.ReturnTextFromWebElementsCollection(_byWBSChipText);

    public bool IsItemsRadioButtonSelected() => ActionsHelper.ReturnIsElementSelected(_byItemsRadioButton);

    #endregion // Methods
  }
}
