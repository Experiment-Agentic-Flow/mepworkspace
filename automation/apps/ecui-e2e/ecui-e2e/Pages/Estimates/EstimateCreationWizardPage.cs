using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;

namespace ecui_e2e.Pages.Estimates
{
  public class EstimateCreationWizardPage : BasePageModel
  {
    public EstimateCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {

    }

    private By _byWizardTitle = By.Id("wizard-title");
    private By _byEscButtonText = By.Id("esc-text");
    private By _byEstimateName = By.Id("estimate-name");
    private By _byEscButton = By.Id("close-button");
    private By _byCreateButton = By.Id("okButton");

    public string GetWizardTitle() => ActionsHelper.ReturnText(_byWizardTitle);

    public void ClickEscButton() => ActionsHelper.Click(_byEscButton);

    public string GetEscButtonText() => ActionsHelper.ReturnText(_byEscButtonText);

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);

    public string GetEstimateName()
    { 
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byEstimateName, "title", "");
      return ActionsHelper.ReturnAttributeValue(_byEstimateName, "title");
    }

    public void WaitUntilEstimateNameIsNotBlank()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byEstimateName, "title", "");
    }
    public void EditEstimateName(string name)
    {
      WaitUntilEstimateNameIsNotBlank();
      ActionsHelper.Click(_byEstimateName);
      ActionsHelper.Clear(_byEstimateName);
      ActionsHelper.SendKeys(_byEstimateName, name);
    }
  }
}
