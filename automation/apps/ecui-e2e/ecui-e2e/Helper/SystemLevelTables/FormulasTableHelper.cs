using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class FormulasTableHelper
  {
    private FormulasTablePage _formulasTablePage;
    private EditSystemFormulaPage _editSystemFormulaPage;
    private BreadcrumbsPage _breadcrumbsPage;
    public FormulasTableHelper(FormulasTablePage formulasTablePage, EditSystemFormulaPage editSystemFormulaPage, BreadcrumbsPage breadcrumbsPage)
    {
      _formulasTablePage = formulasTablePage;
      _editSystemFormulaPage = editSystemFormulaPage;
      _breadcrumbsPage = breadcrumbsPage;
    }
    public void ClickAddButton()
    {
      _formulasTablePage.ClickAddButton();
      _editSystemFormulaPage.WaitUntilTextToBePresentInFormulaNameInputField();
    }

    public void ClickEditSystemFormulaPageBreadcrumb()
    {
      _breadcrumbsPage.ClickBreadcrumbAt0thPosition();
      _formulasTablePage.WaitUntilFormulaNameIsVisible();
    }

    public void EditSystemFormulaPage()
    {
      ClickAddButton();
      var formulaName = _editSystemFormulaPage.GetFormulaName();
      ClickEditSystemFormulaPageBreadcrumb();
      _formulasTablePage.ClickMoreButtonByFormulaName(formulaName);
      _formulasTablePage.ClickMoreEditByFormulaName(formulaName);
    }

    public void OpenAFormula()
    {
      List<string> formulas = _formulasTablePage.GetListOfFormulas();
      if (formulas.Count >= 1)
      {
        _formulasTablePage.ClickFormulaRowByIndex(0);
      }
      else
      {
        EditSystemFormulaPage();
      }
    }

  }
}
