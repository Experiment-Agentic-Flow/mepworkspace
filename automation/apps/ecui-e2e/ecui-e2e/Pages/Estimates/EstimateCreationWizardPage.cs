using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Estimates
{
  public class EstimateCreationWizardPage : BasePageModel
  {
    public EstimateCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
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

    public void EditEstimateName(string name)
    {
      WaitUntilEstimateNameIsNotBlank();
      ActionsHelper.Click(_byEstimateName);
      ActionsHelper.Clear(_byEstimateName);
      ActionsHelper.SendKeys(_byEstimateName, name);
    }

    public string GetEscButtonText() => ActionsHelper.ReturnText(_byEscButtonText);

    public string GetEstimateName()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byEstimateName, "title", "");
      return ActionsHelper.ReturnAttributeValue(_byEstimateName, "title");
    }

    public string GetWizardTitle() => ActionsHelper.ReturnText(_byWizardTitle);

    public void WaitUntilEstimateNameIsNotBlank()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byEstimateName, "title", "");
    }

    #endregion // Methods
  }
}
