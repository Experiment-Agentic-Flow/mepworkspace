using MEP.automation.core;
using MEP.automation.core.Values;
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
    private By _byEscButton = By.Id("close-button");
    private By _byEscButtonText = By.Id("esc-text");
    private By _byEstimateName = By.Id("estimate-name");
    private By _byWizardTitle = By.Id("wizard-title");
    #endregion // By Locators

    #region // Methods
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public void ClickEscButton() => ActionsHelper.Click(_byEscButton);
    public void ClearEstimateDefaultName() => ActionsHelper.Clear(_byEstimateName);
    public void ClickOnEstimateDefaultName() => ActionsHelper.Click(_byEstimateName);
    public string GetEscButtonText() => ActionsHelper.ReturnText(_byEscButtonText);
    public string GetEstimateName() => ActionsHelper.ReturnAttributeValue(_byEstimateName, "title");
    public string GetWizardTitle() => ActionsHelper.ReturnText(_byWizardTitle);
    public void SendKeysEstimateName(string name) => ActionsHelper.SendKeys(_byEstimateName, name);
    public void WaitUntilEstimateNameIsNotBlank() => ActionsHelper.IsElementVisible(_byEstimateName, Times.FIVE_SECONDS);
    #endregion // Methods
  }
}
