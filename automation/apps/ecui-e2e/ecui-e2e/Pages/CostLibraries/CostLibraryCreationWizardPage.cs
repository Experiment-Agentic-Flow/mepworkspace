using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.CostLibraries
{
  public class CostLibraryCreationWizardPage : BasePageModel
  {
    public CostLibraryCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators
    private By _byCostLibraryName = By.CssSelector("input[id='name']");
    private By _byCostLibraryNameSaved = By.Id("bcrumb1");
    private By _byCreateButton => By.Id("createButton");
    private By _byWbsName = By.Id("03003368-749d-43fa-8812-65515947a01a");
    #endregion // By Locators

    #region // Methods

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public string GetCostLibraryName()
    {
      return ActionsHelper.ReturnAttributeValue(_byCostLibraryNameSaved, "title");
    }
    public void ClickWbsName()
    {
      ActionsHelper.IsElementVisible(_byWbsName);
      ActionsHelper.Click(_byWbsName);
    }
    public void AddCostLibraryName(string name)
    {
      ActionsHelper.SendKeys(_byCostLibraryName, name);
    }
    #endregion // Methods
  }
}
