using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ecui_e2e.Pages.SystemLevelTables;

namespace ecui_e2e.Helper
{
  public class SystemLevelTableHelper
  {
    private SystemLevelTablesMenuPage _systemLevelTablesMenuPage;
    public void ClickCostTypeTableSubMenu()
    {
      _systemLevelTablesMenuPage.ClickCostTypeTableExpandCollapseIcon();
      _systemLevelTablesMenuPage.ClickCostTypeTableSubMenu();
    }

  }
}
