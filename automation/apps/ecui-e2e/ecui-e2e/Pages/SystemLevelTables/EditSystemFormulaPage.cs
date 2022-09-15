using OpenQA.Selenium;
using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class EditSystemFormulaPage : BasePageModel
  {
    public EditSystemFormulaPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byFormulaNameTextInput = By.CssSelector("input[id='formula-name']");
    private By _byVariableNameTextInput = By.CssSelector("input[id='variableName']");
    private By _byVariableRows = By.CssSelector("tbody#formulaVariablesTable > tr");
    private By _byMinimumTextInputField = By.CssSelector("input[id='minimum']");
    private By _byInitialTextInputField = By.CssSelector("input[id='initialValue']");
    private By _byMaximumTextInputField = By.CssSelector("input[id='maximum']");
    private By _byNoteTextInputField = By.CssSelector("textarea[id='exampleFormControlTextarea1']");
    private IWebElement _addVariableButton => WebDriver.FindElement(By.Id("add-buttonButton"));
    private IWebElement _unitSettingsTab => WebDriver.FindElement(By.CssSelector("div[id='variable-tab2']"));
    private IWebElement _minimumTextInputField => WebDriver.FindElement(_byMinimumTextInputField);
    private IWebElement _initialTextInputField => WebDriver.FindElement(_byInitialTextInputField);
    private IWebElement _maximumTextInputField => WebDriver.FindElement(_byMaximumTextInputField);
    private IWebElement _noteTextInputField => WebDriver.FindElement(_byNoteTextInputField);
    private IWebElement _variableNameTextInput => WebDriver.FindElement(_byVariableNameTextInput);
    private IWebElement _formulaNameTextInput => WebDriver.FindElement(_byFormulaNameTextInput);
    private IWebElement _moreButton => WebDriver.FindElement(By.Id("table-more-menuformulaVariablesButton"));
    private IWebElement _moreDelete => WebDriver.FindElement(By.Id("table-more-menuformulaVariables-dropdown-item-0"));


    public string GetFormulaName() => ActionsHelper.ReturnAttributeValue(_formulaNameTextInput, _byFormulaNameTextInput, "value");
    public void WaitUntilFormulaNameTextInputIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byFormulaNameTextInput);
    public void EditFormulaName(string name) => ActionsHelper.ClearAndSendKeys(_formulaNameTextInput, name);
    public void EditVariableName(string name) => ActionsHelper.ClearAndSendKeys(_variableNameTextInput, name);
    public void ClickAddVariableButton() => ActionsHelper.Click(_addVariableButton);
    public void ClickUnitSettingsTab() => ActionsHelper.Click(_unitSettingsTab);
    public void EnterMinimumValue(double value) => ActionsHelper.SendKeys(_minimumTextInputField, value.ToString());
    public void EnterInitialValue(double value) => ActionsHelper.SendKeys(_initialTextInputField, value.ToString());
    public void EnterMaximumValue(double value) => ActionsHelper.SendKeys(_maximumTextInputField, value.ToString());
    public void AddANote(string name) => ActionsHelper.SendKeys(_noteTextInputField, name);

  }
}
