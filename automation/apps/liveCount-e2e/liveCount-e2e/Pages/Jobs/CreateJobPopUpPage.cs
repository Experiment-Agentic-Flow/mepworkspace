<<<<<<< HEAD
=======
using MEP.automation.core.Helpers;
>>>>>>> develop
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace liveCount_e2e.Pages.Jobs
{
  [Binding]
  public class CreateJobPopUpPage : BasePageModel
  {
    public CreateJobPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    //Elements
    private IWebElement CreateJobPopUpTitle => WebDriver.FindElement(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
    private IWebElement JobNameField => WebDriver.FindElement(By.Id("estimateName"));
    private IWebElement JobNameFieldValidationMessage => WebDriver.FindElement(By.ClassName("theme-input-error-message"));
    private IReadOnlyCollection<IWebElement> MeasurementUnitsRadioButtons => WebDriver.FindElements(By.ClassName("theme-radio-label"));
    private IWebElement CreateButton => WebDriver.FindElement(By.Id("btnCreateNewEstimate"));
    private IWebElement CancelButton => WebDriver.FindElement(By.Id("btnCancelNewEstimate"));

    //Methods
    public bool IsCreateProjectPopUpDisplayed()
    {
      ActionsHelper.MoveToElement(CreateJobPopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
      return ActionsHelper.IsElementDisplayed(CreateJobPopUpTitle);
    }
    public void SendKeysJobName(string JobName)
    {
      ActionsHelper.SendKeys(JobNameField, JobName);
    }
    public string ReturnTextJobNameFieldValidationMessage() => ActionsHelper.ReturnText(JobNameFieldValidationMessage, By.ClassName("theme-input-error-message"));
    public void SelectMeasurementUnit(string unitOfMeasure) => ActionsHelper.ClickSpecificRecord(MeasurementUnitsRadioButtons, unitOfMeasure);
    public void ClickCreateButton() => ActionsHelper.Click(CreateButton);
    public bool WaitforInvisibilityOfCreateJobButton() => ActionsHelper.IsElementInvisible(By.Id("btnCreateNewEstimate"));
    public void ClickCancelButton() => ActionsHelper.Click(CancelButton);

  }
}

