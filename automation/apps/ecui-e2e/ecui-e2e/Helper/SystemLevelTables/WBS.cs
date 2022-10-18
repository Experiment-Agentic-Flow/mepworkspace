using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.SystemLevelTables
{

  public class WBSType
  {
    public string HeaderName { get; set; }
    public int HierarchyLevels { get; set; }
    public List<string> WBSTypeNames { get; set; }
  }

  public class WorkBreakdown
  {
    public string Code { get; set; }
    public string Description { get; set; }
    public string Unit { get; set; }
    public string KeyQuantityType { get; set; }
  }
}
