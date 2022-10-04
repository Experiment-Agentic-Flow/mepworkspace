using ecui_e2e.Helper.Common;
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
    private UnitsComboBoxPage _unitsComboBoxPage;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private Formula _formula;
    public VariablesCardPage(WebDriverManager webDriverManager, UnitsComboBoxPage unitsComboBoxPage, RandomGeneratorHelper randomGeneratorHelper, Formula formula) : base(webDriverManager)
    {

      _unitsComboBoxPage = unitsComboBoxPage;
      _randomGeneratorHelper = randomGeneratorHelper;
      _formula = formula;
    }

    private By _byVariableNameTextInput = By.CssSelector("input[id='variableName']");
    private By _byVariableRows = By.CssSelector("tbody#formulaVariablesTable > tr");
    private By _byMinimumTextInputField = By.Id("minimum");
    private By _byInitialTextInputField = By.Id("initialValue");
    private By _byMaximumTextInputField = By.Id("maximum");
    private By _byNoteTextInputField = By.Id("exampleFormControlTextarea1");
    private By _byMoreButton = By.Id("table-more-menuformulaVariablesButton");
    private By _byMoreDelete = By.Id("table-more-menuformulaVariables-dropdown-item-0");
    private By _byConfirmDeleteVariableModalHeader = By.Id("title-formulaVariableDeleteConfirmModal");
    private By _byVariableNameList = By.XPath("//tr/td[3]/div[@class='useEllipses']");

    private IWebElement _addVariableButton => WebDriver.FindElement(By.Id("add-buttonButton"));
    private IReadOnlyCollection<IWebElement> _variableRows => WebDriver.FindElements(_byVariableRows);
    private IReadOnlyCollection<IWebElement> _variableNameList => WebDriver.FindElements(_byVariableNameList);
    private IReadOnlyCollection<IWebElement> _byvar => WebDriver.FindElements(_byVariableNameList);
    private IWebElement _unitSettingsTab => WebDriver.FindElement(By.CssSelector("div[id='variable-tab2']"));

    private IWebElement _variableDeleteConfirmationModalInputField => WebDriver.FindElement(By.Id("logic-formulaVariableDeleteConfirmModal"));
    private IWebElement _minimumTextInputField => WebDriver.FindElement(_byMinimumTextInputField);
    private IWebElement _initialTextInputField => WebDriver.FindElement(_byInitialTextInputField);
    private IWebElement _maximumTextInputField => WebDriver.FindElement(_byMaximumTextInputField);
    private IWebElement _noteTextInputField => WebDriver.FindElement(_byNoteTextInputField);
    private IWebElement _variableNameTextInput => WebDriver.FindElement(_byVariableNameTextInput);
    private IWebElement _confirmDeleteVariableModalHeader => WebDriver.FindElement(_byConfirmDeleteVariableModalHeader);
    private IReadOnlyCollection<IWebElement> _moreButton => WebDriver.FindElements(_byMoreButton);
    private IReadOnlyCollection<IWebElement> _moreDelete => WebDriver.FindElements(_byMoreDelete);

    public void EditVariableName(string name)
    {
      ActionsHelper.ClearAndSendKeys(_variableNameTextInput, name);
    }
    public void ClickAddVariableButton() => ActionsHelper.Click(_addVariableButton);
    public void ClickUnitSettingsTab() => ActionsHelper.Click(_unitSettingsTab);
    public void EditMinimumValue(double value)
    {
      ActionsHelper.ClearAndSendKeys(_minimumTextInputField, value.ToString());
    }
    public void EditInitialValue(double value)
    {
      ActionsHelper.ClearAndSendKeys(_initialTextInputField, value.ToString());
    }

    public void EditMaximumValue(double value)
    {
      ActionsHelper.ClearAndSendKeys(_maximumTextInputField, value.ToString());
    }
    public void AddANote(string name)
    {
      _formula.Note = name;
      ActionsHelper.SendKeys(_noteTextInputField, name);
    }
    public void AddAnVariable(string variableName, string unit, double minimum, double initial, double maximum)
    {
      ClickAddVariableButton();
      EditVariableName(variableName);
      AddANote(_randomGeneratorHelper.RandomString(4));
      ClickUnitSettingsTab();
      _unitsComboBoxPage.SelectAUnit(0, unit);
      EditMinimumValue(minimum);
      EditInitialValue(initial);
      EditMaximumValue(maximum);
    }
    public string GetVariableName() => ActionsHelper.ReturnAttributeValue(_variableNameTextInput, _byVariableNameTextInput, "title");
    public string GetNote() => ActionsHelper.ReturnAttributeValue(_noteTextInputField, _byNoteTextInputField, "title");
    public string GetMinimValue() => ActionsHelper.ReturnAttributeValue(_minimumTextInputField, _byMinimumTextInputField, "title");
    public string GetInitialValue() => ActionsHelper.ReturnAttributeValue(_initialTextInputField, _byInitialTextInputField, "title");
    public string GetMaximumValue() => ActionsHelper.ReturnAttributeValue(_maximumTextInputField, _byMaximumTextInputField, "title");
    public List<string> GetVariableNameList() => ActionsHelper.ReturnAttributeValues(_variableNameList, _byVariableNameList, "title");
    public List<string> GetValuesFromAVariableRow(string variableName)
    {
      var byValuesFromAVariableRow = By.XPath("//div[@title='" + variableName + "']/ancestor::tr/td/div[@class='useEllipses']");
      var valuesFromAVariableRow = WebDriver.FindElements(byValuesFromAVariableRow);
      return ActionsHelper.ReturnAttributeValues(valuesFromAVariableRow, byValuesFromAVariableRow, "title");
    }
    public void ClickVariableRowByIndex(int index) => ActionsHelper.Click(_variableRows.ElementAt(index));
    public void ClickMoreButtonByIndex(int index) => ActionsHelper.Click(_moreButton.ElementAt(index));
    public void ClickMoreDeleteByIndex(int index) => ActionsHelper.Click(_moreDelete.ElementAt(index));
    public void DeleteAVariable(int index)
    {
      ClickMoreButtonByIndex(index);
      ClickMoreDeleteByIndex(index);
      string result = ActionsHelper.ReturnText(_confirmDeleteVariableModalHeader, _byConfirmDeleteVariableModalHeader);
      if (result == "Confirm Delete Variable")
      {
        WebDriver.SwitchTo().ActiveElement().SendKeys("Delete");
        WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Enter);
      }
    }
  }
}

