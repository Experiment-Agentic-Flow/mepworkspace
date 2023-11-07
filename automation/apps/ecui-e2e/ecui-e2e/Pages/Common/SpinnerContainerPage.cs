using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class SpinnerContainerPage : BasePageModel
  {
    public SpinnerContainerPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _bySpinner = By.ClassName("spinner-container");

    #endregion // By Locators

    #region // Methods

    public bool IsSpinnerVisible() => ActionsHelper.IsElementVisible(_bySpinner, 1000);

    public void WaitForSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_bySpinner);

    public void WaitForSpinnerToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySpinner);

    #endregion // Methods
  }
}
