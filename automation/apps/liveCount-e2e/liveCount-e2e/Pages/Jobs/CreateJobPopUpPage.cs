using MEP.automation.core.Helpers;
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

    #region By Locators

    private By _byCreateJobPopUpTitle = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byMeasurementUnitsRadioButtons = By.ClassName("theme-radio-label");
    private By _byCancelButton = By.Id("btnCancelNewJob");
    private By _byCreateButton = By.Id("btnCreateJob");
    private By _byJobNameField = By.CssSelector("[placeholder='Enter name']");
    private By _byJobNameFieldValidationMessage = By.ClassName("theme-input-error-message");

    #endregion

    #region Methods

    public bool IsCreateProjectPopUpDisplayed()
    {
      ActionsHelper.MoveToElement(_byCreateJobPopUpTitle);
      return ActionsHelper.IsElementDisplayed(_byCreateJobPopUpTitle);
    }
    public void SendKeysJobName(string JobName) => ActionsHelper.SendKeys(_byJobNameField, JobName);
    public string ReturnTextJobNameFieldValidationMessage() => ActionsHelper.ReturnText(_byJobNameFieldValidationMessage);
    public void SelectMeasurementUnit(string unitOfMeasure) => ActionsHelper.ClickOnEqualText(_byMeasurementUnitsRadioButtons, unitOfMeasure);
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public void WaitforInvisibilityOfCreateJobButton() => WaitHelper.WaitUntilElementIsInvisible(By.Id("btnCreateJob"));
    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    #endregion
  }
}

