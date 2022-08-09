using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class SystemLevelTableHelper
  {
    private SystemLevelTablesMenuPage _systemLevelTablesMenuPage;
    private CostTypeTablePage _costTypeTableMenuPage;
    private SpinnerContainerPage _spinnerContainerPage;

    public SystemLevelTableHelper(SystemLevelTablesMenuPage systemLevelTablesMenuPage, SpinnerContainerPage spinnerContainerPage, CostTypeTablePage costTypeTableMenuPage)
    {
      _systemLevelTablesMenuPage = systemLevelTablesMenuPage;
      _spinnerContainerPage = spinnerContainerPage;
      _costTypeTableMenuPage = costTypeTableMenuPage;
    }

  }
}
