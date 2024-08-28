using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Typicals
{
  public class TypicalsPage : BasePageModel
  {
    public TypicalsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byTypicalIcon = By.Id("dropDownIconButton");
    private By _byCreateTypicalButton = By.Id("createTypicalButton");
    private By _byCreateTypicalDialog = By.CssSelector("createTypicalButton");
    private By _byTypicalNameTextbox = By.Id("typicalsName");
    private By _byCreateButton = By.Id("btnCreateTypicals");
    #endregion By locators

    #region methods
    public void ClickTypicalIcon() => ActionsHelper.Click(_byTypicalIcon);
    public void ClickCreateTypicalButton() => ActionsHelper.Click(_byCreateTypicalButton);
    public void WaitUntilTypicalsContentIsVisible() => ActionsHelper.IsElementVisible(_byCreateTypicalDialog);
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public void EnterTypicalName(string typicalName)
    {
      ActionsHelper.Click(_byTypicalNameTextbox);
      ActionsHelper.SendKeys(_byTypicalNameTextbox, typicalName);
    }
    #endregion methods

  }
}
