using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.EstimateAssemblies
{
  public class EstimateAssembliesPage : BasePageModel
  {
    public EstimateAssembliesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byEstimateAssemblyLink = By.Id("estimateAssembliesTakeoff");
    private By _byEstimateAssemblyTakeoffButton = By.Id("createButton");
    private By _byRowSelector = By.CssSelector("td[class=\"row-selector read-only-cell\"]");

    #endregion By Locators

    #region Methods

    public void ClickEstimateAssembliesLink() => ActionsHelper.Click(_byEstimateAssemblyLink);

    public void ClickEstimateAssemblyTakeoffButton() => ActionsHelper.Click(_byEstimateAssemblyTakeoffButton);

    public void ClickRowSelector() => ActionsHelper.Click(_byRowSelector);

    #endregion Methods
  }
}
