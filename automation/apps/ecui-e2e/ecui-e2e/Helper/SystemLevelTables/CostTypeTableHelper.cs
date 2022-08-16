using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.SystemLevelTables;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class CostTypeTableHelper
  {
    private CostLibrariesHelper _costLibrariesHelper;
    private CostTypeTablePage _costTypeTablePage;
    public CostTypeTableHelper(CostLibrariesHelper costLibrariesHelper, CostTypeTablePage costTypeTablePage)
    {
      _costLibrariesHelper = costLibrariesHelper;
      _costTypeTablePage = costTypeTablePage;
    }
    public void CreateAnotherCostTypeIfThereIsOnlyOne()
    {
      int count = _costTypeTablePage.GetCostTypeRowCount();
      if (count < 2)
      {
        for (int i = count; i < 2; i++)
        {
          _costLibrariesHelper.CreateNewCostType();
        }
      }
    }
  }
}
