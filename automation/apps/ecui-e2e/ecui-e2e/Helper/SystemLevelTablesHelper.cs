using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.SystemLevelTables;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper
{
  public class SystemLevelTablesHelper
  {
    private SystemLevelTablesMenuPage _systemLevelTablesMenuPage;

    public SystemLevelTablesHelper(SystemLevelTablesMenuPage systemLevelTablesMenuPage)
    {
      _systemLevelTablesMenuPage = systemLevelTablesMenuPage;
    }


    public void ClickCreateWBSButton()
    {
      _systemLevelTablesMenuPage.ClickNewTableButton();
      _systemLevelTablesMenuPage.ClickNewTableDropDownListItems();
    }
  }
}
