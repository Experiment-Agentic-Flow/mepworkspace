using ecui_e2e.Helper.SystemLevelTables;
using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class VariablesCardPage : BasePageModel
  {
    private Formula _formula;
    private UnitsComboBoxPage _unitsComboBoxPage;
    public VariablesCardPage(WebDriverManager webDriverManager, Formula formula, UnitsComboBoxPage unitsComboBoxPage) : base(webDriverManager)
    {
      _formula = formula;
      _unitsComboBoxPage = unitsComboBoxPage;
    }

    private By _byVariableNameTextInput = By.CssSelector("input[id='variableName']");
    private By _byVariableRows = By.CssSelector("tbody#formulaVariablesTable > tr");
    private By _byVariableRowValues = By.CssSelector("div[class='useEllipses']");
    private By _byMinimumTextInputField = By.CssSelector("input[id='minimum']");
    private By _byInitialTextInputField = By.CssSelector("input[id='initialValue']");
    private By _byMaximumTextInputField = By.CssSelector("input[id='maximum']");
    private By _byNoteTextInputField = By.CssSelector("textarea[id='exampleFormControlTextarea1']");
    private By _byMoreButton = By.Id("table-more-menuformulaVariablesButton");
    private By _byMoreDelete = By.Id("table-more-menuformulaVariables-dropdown-item-0");
    private IWebElement _addVariableButton => WebDriver.FindElement(By.Id("add-buttonButton"));
    private IReadOnlyCollection<IWebElement> _variableRows => WebDriver.FindElements(_byVariableRows);
    private IReadOnlyCollection<IWebElement> _variableRowValues => WebDriver.FindElements(_byVariableRowValues);
    private IWebElement _unitSettingsTab => WebDriver.FindElement(By.CssSelector("div[id='variable-tab2']"));

    private IWebElement _variableDeleteConfirmationModalInputField => WebDriver.FindElement(By.Id("logic-formulaVariableDeleteConfirmModal"));
    private IWebElement _minimumTextInputField => WebDriver.FindElement(_byMinimumTextInputField);
    private IWebElement _initialTextInputField => WebDriver.FindElement(_byInitialTextInputField);
    private IWebElement _maximumTextInputField => WebDriver.FindElement(_byMaximumTextInputField);
    private IWebElement _noteTextInputField => WebDriver.FindElement(_byNoteTextInputField);
    private IWebElement _variableNameTextInput => WebDriver.FindElement(_byVariableNameTextInput);
    private IReadOnlyCollection<IWebElement> _moreButton => WebDriver.FindElements(_byMoreButton);
    private IReadOnlyCollection<IWebElement> _moreDelete => WebDriver.FindElements(_byMoreDelete);

    public void EditVariableName(string name)
    {
      ActionsHelper.ClearAndSendKeys(_variableNameTextInput, name);
      _formula.VariableName = GetVariableName();
    }
    public void ClickAddVariableButton() => ActionsHelper.Click(_addVariableButton);
    public void ClickVariableRow(int index) => ActionsHelper.Click(_variableRows.ElementAt(0));
    public void ClickUnitSettingsTab() => ActionsHelper.Click(_unitSettingsTab);
    public void EnterMinimumValue(double value)
    {
      ActionsHelper.SendKeys(_minimumTextInputField, value.ToString());
      _formula.Minimum = Convert.ToDouble(GetMinimValue());
    }
    public void EnterInitialValue(double value)
    {
      ActionsHelper.SendKeys(_initialTextInputField, value.ToString());
      _formula.InitialValue = Convert.ToDouble(GetInitialValue());
    }
    public void EnterMaximumValue(double value)
    {
      ActionsHelper.SendKeys(_maximumTextInputField, value.ToString());
      _formula.Maximum = Convert.ToDouble(GetMaximumValue());
    }
    public void AddANote(string name)
    {
      ActionsHelper.SendKeys(_noteTextInputField, name);
      _formula.Note = GetNote();
    }
    public void SelectAUnit(string unitName)
    {
      _formula.Unit = unitName;
      _unitsComboBoxPage.SelectAUnit(0, unitName);
    }
    public string GetVariableName() => ActionsHelper.ReturnAttributeValue(_variableNameTextInput, _byVariableNameTextInput, "title");
    public string GetNote() => ActionsHelper.ReturnAttributeValue(_noteTextInputField, _byNoteTextInputField, "title");
    public string GetMinimValue() => ActionsHelper.ReturnAttributeValue(_minimumTextInputField, _byMinimumTextInputField, "title");
    public string GetInitialValue() => ActionsHelper.ReturnAttributeValue(_initialTextInputField, _byInitialTextInputField, "title");
    public string GetMaximumValue() => ActionsHelper.ReturnAttributeValue(_maximumTextInputField, _byMaximumTextInputField, "title");
    public void WaitUntilVariableRowCountChanges() => WaitHelper.WaitUntilCountChanges(_byVariableRows, 0);
    public void WaitUntilVariableRowIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byVariableRows);
    public List<string> GetVariableRowValues()
    {
      return ActionsHelper.ReturnTexts(_variableRowValues, _byVariableRowValues);
    }
    public void ClickMoreButtonByIndex(int index) => ActionsHelper.Click(_moreButton.ElementAt(index));
    public void ClickMoreDeleteByIndex(int index) => ActionsHelper.Click(_moreDelete.ElementAt(index));
    public void DeleteAUsedVariable()
    {
      ActionsHelper.SendKeys(_variableDeleteConfirmationModalInputField, "Delete");
      WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Enter);
    }
  }
}
