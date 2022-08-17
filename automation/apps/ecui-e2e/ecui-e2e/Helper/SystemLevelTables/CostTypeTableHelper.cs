using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class CostTypeTableHelper
  {
    private CostTypeTablePage _costTypeTablePage;
    private SnackbarPage _snackbarPage;
    private RandomGeneratorHelper _randomGeneratorHelper;

    public CostTypeTableHelper(CostTypeTablePage costTypeTablePage, SnackbarPage snackbarPage, RandomGeneratorHelper randomGeneratorHelper)
    {
      _costTypeTablePage = costTypeTablePage;
      _snackbarPage = snackbarPage;
      _randomGeneratorHelper = randomGeneratorHelper;
    }

    public void CreateNewCostType(string costTypeName)
    {
      _costTypeTablePage.ClickAddButton();
      _costTypeTablePage.EnterCostTypeNameForTheUndefinedRow(costTypeName);
      _costTypeTablePage.SelectACostCategory();
      _snackbarPage.WaitForSnackbarToBeVisible();
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }
    public void CreateAnotherCostTypeIfThereIsOnlyOne()
    {
      int count = _costTypeTablePage.GetCostTypeRowsCount();
      if (count < 2)
      {
        for (int i = count; i < 2; i++)
        {
          CreateNewCostType(_randomGeneratorHelper.RandomString(4));
        }
      }
    }
  }
}
