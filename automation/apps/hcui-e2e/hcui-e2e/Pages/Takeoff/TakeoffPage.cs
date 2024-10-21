using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Takeoff
{
  public class TakeoffPage : BasePageModel
  {
    public TakeoffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    #region By elements

    private By _byLaborValue = By.CssSelector("[data-test-field = 'labor']");
    #endregion By elements

    #region // Methods
    public void WaitForURLToContainEstimateTakeoff()
    {
      WaitHelper.WaitUntilUrlContains("/estimate-takeoff");
    }
    public string ReturnTextForLaborValue() => ActionsHelper.ReturnText(_byLaborValue);
    #endregion // Methods
  }
}
