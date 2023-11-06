using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class VariablesCardPage : BasePageModel
  {
    public VariablesCardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byAddVariableButton = By.Id("add-buttonButton");
    private By _byInitialTextInputField = By.Id("initialValue");
    private By _byMaximumTextInputField = By.Id("maximum");
    private By _byMinimumTextInputField = By.Id("minimum");
    private By _byMoreButton = By.Id("table-more-menuformulaVariablesButton");
    private By _byMoreDelete = By.Id("table-more-menuformulaVariables-dropdown-item-0");
    private By _byNoteTextInputField = By.Id("exampleFormControlTextarea1");
    private By _byUnitSettingsTab = By.CssSelector("div[id='variable-tab2']");
    private By _byVariableNameList = By.XPath("//tr/td[3]/div[@class='useEllipses']");
    private By _byVariableNameTextInput = By.CssSelector("input[id='variableName']");
    private By _byVariableRows = By.CssSelector("tbody#formulaVariablesTable > tr");

    #endregion // By Locators

    #region // Methods

    public void AddANote(string name)
    {
      ActionsHelper.SendKeys(_byNoteTextInputField, name);
    }

    public void ClickAddVariableButton() => ActionsHelper.Click(_byAddVariableButton);

    public void ClickMoreButtonByIndex(int index) => ActionsHelper.Click(_byMoreButton, index);

    public void ClickMoreDeleteByIndex(int index) => ActionsHelper.Click(_byMoreDelete, index);

    public void ClickUnitSettingsTab() => ActionsHelper.Click(_byUnitSettingsTab);

    public void ClickVariableRowByIndex(int index) => ActionsHelper.Click(_byVariableRows, index);

    public void EditInitialValue(double value)
    {
      ActionsHelper.Clear(_byInitialTextInputField);
      ActionsHelper.SendKeys(_byInitialTextInputField, value.ToString());
    }

    public void EditMaximumValue(double value)
    {
      ActionsHelper.Clear(_byMaximumTextInputField);
      ActionsHelper.SendKeys(_byMaximumTextInputField, value.ToString());
    }

    public void EditMinimumValue(double value)
    {
      ActionsHelper.Clear(_byMinimumTextInputField);
      ActionsHelper.SendKeys(_byMinimumTextInputField, value.ToString());
    }

    public void EditVariableName(string name)
    {
      ActionsHelper.Click(_byVariableNameTextInput);
      ActionsHelper.Clear(_byVariableNameTextInput);
      ActionsHelper.SendKeys(_byVariableNameTextInput, name);
    }

    public string GetInitialValue() => ActionsHelper.ReturnAttributeValue(_byInitialTextInputField, "title");

    public string GetMaximumValue() => ActionsHelper.ReturnAttributeValue(_byMaximumTextInputField, "title");

    public string GetMinimValue() => ActionsHelper.ReturnAttributeValue(_byMinimumTextInputField, "title");

    public string GetNote() => ActionsHelper.ReturnAttributeValue(_byNoteTextInputField, "title");

    public List<string> GetVariableAttributeValuesByVariableName(string variableName)
    {
      var byValuesFromAVariableRow = By.XPath("//div[@title='" + variableName + "']/ancestor::tr/td/div[@class='useEllipses']");
      return ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(byValuesFromAVariableRow, "title");
    }

    public string GetVariableName() => ActionsHelper.ReturnAttributeValue(_byVariableNameTextInput, "title");

    public List<string> GetVariableNameList() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byVariableNameList, "title");

    public int GetVariableRowsCount()
    {
      return ActionsHelper.ReturnCount(_byVariableRows);
    }

    #endregion // Methods
  }
}
