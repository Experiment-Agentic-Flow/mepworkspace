using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Estimates
{
  public class CreateEstimatePage : BasePageModel
  {
    public CreateEstimatePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators
    private By _byCreateButton = By.Id("okButton");
    private By _byEstimateName = By.Id("estimate-name");
    #endregion // By Locators

    #region // Methods
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public void ClearEstimateDefaultName() => ActionsHelper.Clear(_byEstimateName);
    public void ClickOnEstimateDefaultName() => ActionsHelper.Click(_byEstimateName);
    public void SendKeysEstimateName(string name) => ActionsHelper.SendKeys(_byEstimateName, name);

    #endregion // Methods
  }
}
