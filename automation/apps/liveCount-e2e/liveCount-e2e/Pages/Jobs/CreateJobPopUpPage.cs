using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using System;

namespace liveCount_e2e.Pages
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
    private IWebElement ImperialUnitsRadioButton => WebDriver.FindElement(By.XPath("//label[@for='UsScale']"));
    private IWebElement MetricUnitsRadioButton => WebDriver.FindElement(By.XPath("//label[@for='MetricScale']"));
    //private IWebElement MetricUnitsRadioButton => WebDriver.FindElement(By.Id("MetricScale"));
    private IWebElement CreateButton => WebDriver.FindElement(By.Id("btnCreateNewEstimate"));
    private IWebElement CancelButton => WebDriver.FindElement(By.Id("btnCancelNewEstimate"));

    private IReadOnlyCollection<IWebElement> MeasurementUnitsRadioButtons => WebDriver.FindElements(By.ClassName("theme-radio-label"));

    //Methods
    public bool IsCreateProjectPopUpDisplayed()
    {
      ActionsHelper.MoveToElement(CreateJobPopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
      return CreateJobPopUpTitle.Displayed;
    }

    public void SendKeysJobName()
    {
      DateTime localDate = DateTime.Now;
      ActionsHelper.SendKeys(JobNameField, "LCC " + localDate);
    }

    public string ReturnTextJobNameFieldValidationMessage() => JobNameFieldValidationMessage.Text;
    public void ClickImperialUnitsRadioButton() => ActionsHelper.Click(ImperialUnitsRadioButton);
    public void ClickMetricUnitsRadioButton() => ActionsHelper.Click(MetricUnitsRadioButton);
    public void ClickCreateButton() => ActionsHelper.Click(CreateButton);
    public void ClickCancelButton() => ActionsHelper.Click(CancelButton);

    public void SelectMeasurementUnit(string unitOfMeasure) => MeasurementUnitsRadioButtons.First(x => x.Text == unitOfMeasure).Click();
  }
}

