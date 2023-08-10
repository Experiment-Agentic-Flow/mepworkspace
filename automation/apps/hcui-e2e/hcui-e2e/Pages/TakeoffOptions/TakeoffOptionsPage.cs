using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.TakeoffOptions
{
  public class TakeoffOptionsPage : BasePageModel
  {
    public TakeoffOptionsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byContinueWithDrawingButton = By.Id("btnNavigateDrawings");
    private By _byContinueWithoutDrawingButton = By.Id("btnNavigateAuditTrail");

    #endregion

    #region Methods

    public void ClickContinueWithDrawingButton() => ActionsHelper.Click(_byContinueWithDrawingButton);

    public void ClickContinueWithoutDrawingButton()
    {
      WaitHelper.WaitUntilUrlContains("takeoff-options");
      ActionsHelper.Click(_byContinueWithoutDrawingButton);
    }

    public void WaitForPageLoad()
    {
      WaitHelper.WaitUntilUrlContains("/takeoff-options");
      WaitHelper.WaitUntilElementIsVisible(_byContinueWithoutDrawingButton);
      WaitHelper.WaitUntilElementToBeClickable(_byContinueWithDrawingButton);
    }

    #endregion
  }
}
