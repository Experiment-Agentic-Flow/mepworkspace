using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class FormulasTableHelper
  {
    private WebDriverManager _webDriverManager;
    private FormulasTablePage _formulasTablePage;
    private EditSystemFormulaPage _editSystemFormulaPage;
    private BreadcrumbsPage _breadcrumbsPage;
    private VariablesCardPage _variablesCardPage;
    private UnitsComboBoxPage _unitsComboBoxPage;
    private DeleteConfirmationModalPage _deleteConfirmationModalPage;
    public Formula Formula;
    public Variable Variable;
    public FormulasTableHelper(WebDriverManager webDriverManager, FormulasTablePage formulasTablePage, EditSystemFormulaPage editSystemFormulaPage, BreadcrumbsPage breadcrumbsPage, Formula formula, VariablesCardPage variablesCardPage, Variable variable, UnitsComboBoxPage unitsComboBoxPage, DeleteConfirmationModalPage deleteConfirmationModalPage)
    {
      _webDriverManager = webDriverManager;
      _formulasTablePage = formulasTablePage;
      _editSystemFormulaPage = editSystemFormulaPage;
      _breadcrumbsPage = breadcrumbsPage;
      Formula = formula;
      _variablesCardPage = variablesCardPage;
      Variable = variable;
      _unitsComboBoxPage = unitsComboBoxPage;
      _deleteConfirmationModalPage = deleteConfirmationModalPage;
    }
    public void ClickAddButton()
    {
      _formulasTablePage.ClickAddButton();
      _editSystemFormulaPage.WaitUntilTextToBePresentInFormulaNameInputField();
      Formula.FormulaName = _editSystemFormulaPage.GetFormulaName();
    }

    public void ClickBreadcrumbOnTheEditSystemFormulaPage()
    {
      _breadcrumbsPage.ClickBreadcrumbAt0thPosition();
      _formulasTablePage.WaitUntilVisibilityOfAllFormulaNames();
    }

    public void OpenASystemFormulaPage()
    {
      List<string> formulas = _formulasTablePage.GetListOfFormulas();
      if (formulas.Count > 0)
      {
        _formulasTablePage.ClickMoreButtonByIndex(0);
        _formulasTablePage.ClickMoreEditByIndex(0);
      }
      else
      {
        ClickAddButton();
      }
    }

    public void AddAVariable(string variableName, string unit, string note, double initial, double minimum, double maximum)
    {
      _variablesCardPage.ClickAddVariableButton();
      _variablesCardPage.EditVariableName(variableName);
      _variablesCardPage.AddANote(note);
      _variablesCardPage.ClickUnitSettingsTab();
      _unitsComboBoxPage.SelectAUnit(0, unit);
      _variablesCardPage.EditInitialValue(initial);
      _variablesCardPage.EditMinimumValue(minimum);
      _variablesCardPage.EditMaximumValue(maximum);
    }

    public List<Variable> GetVariables()
    {
      List<Variable> variables = new List<Variable>();
      int count = _variablesCardPage.GetVariableRowsCount();
      for (int i = 0; i < count; i++)
      {
        _variablesCardPage.ClickVariableRowByIndex(i);
        Variable.Name = _variablesCardPage.GetVariableName();
        Variable.Note = _variablesCardPage.GetNote();
        _variablesCardPage.ClickUnitSettingsTab();
        Variable.Unit = _unitsComboBoxPage.GetUnitByIndex(0);
        Variable.InitialValue = Convert.ToDouble(_variablesCardPage.GetInitialValue());
        Variable.Minimum = Convert.ToDouble(_variablesCardPage.GetMinimValue());
        Variable.Maximum = Convert.ToDouble(_variablesCardPage.GetMaximumValue());
        variables.Add(Variable);
      }
      return variables;
    }

    public void DeleteVariableByIndex(int index)
    {
      _variablesCardPage.ClickMoreButtonByIndex(index);
      _variablesCardPage.ClickMoreDeleteByIndex(index);
      if(_deleteConfirmationModalPage.IsDeleteConfirmModalDisplayed())
      {
        _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys("Delete" + Keys.Enter);
      }
    }

  }
}
