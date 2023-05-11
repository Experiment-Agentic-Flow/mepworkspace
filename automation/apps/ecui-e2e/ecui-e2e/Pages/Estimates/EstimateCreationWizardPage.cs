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

    private IWebElement _wizardTitle => WebDriver.FindElement(_byWizardTitle);
    private IWebElement _escButton => WebDriver.FindElement(By.Id("close-button"));
    private IWebElement _escButtonText => WebDriver.FindElement(_byEscButtonText);
    private IWebElement _createButton => WebDriver.FindElement(By.Id("okButton"));
    private IWebElement _estimateName => WebDriver.FindElement(_byEstimateName);
    private IWebElement _estimateNameBar => WebDriver.FindElement(By.Id("estimate-nameBar"));
    private IWebElement _nameError => WebDriver.FindElement(By.Id("estimate-nameError"));
    private IWebElement _projectSize => WebDriver.FindElement(By.Id("project-size"));
    private IWebElement _projectSizeBar => WebDriver.FindElement(By.Id("project-sizeBar"));
    private IWebElement _unitsDropDownArrow => WebDriver.FindElement(By.ClassName("ticons ticons-arrow_drop_down"));
    private IWebElement _unitsComboInput => WebDriver.FindElement(By.Id("units-comboInput"));
    private IWebElement _unitsComboDropDown => WebDriver.FindElement(By.Id("units-comboDropDown"));
    private IWebElement _unitsComboDropDownListItems => WebDriver.FindElement(By.CssSelector("ul[id*='units-comboDropDown'] li"));
    private IWebElement _unitsComboInputBar => WebDriver.FindElement(By.Id("units-comboInputBar"));

    public string GetWizardTitle() => ActionsHelper.ReturnText(_wizardTitle, _byWizardTitle);

    public void ClickEscButton() => ActionsHelper.Click(_escButton);

    public string GetEscButtonText() => ActionsHelper.ReturnText(_escButtonText, _byEscButtonText);

    public void ClickCreateButton() => ActionsHelper.Click(_createButton);

    public string GetEstimateName()
    { 
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byEstimateName, "title", "");
      return ActionsHelper.ReturnAttributeValue(_estimateName, _byEstimateName, "title");
    }

    public void WaitUntilEstimateNameIsNotBlank()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byEstimateName, "title", "");
    }
    public void EditEstimateName(string name)
    {
      WaitUntilEstimateNameIsNotBlank();
      ActionsHelper.ClearAndSendKeys(_estimateName, name);
    }
  }
}
