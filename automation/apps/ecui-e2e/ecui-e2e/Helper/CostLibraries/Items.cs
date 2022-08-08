using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.CostLibraries
{
  public class Cost
  {
    public int Productivity { get; set; }
    public int Rate { get; set; }
    public int UnitCost { get; set; }
  }
  public class ItemRowDataModel
  {
    public string Code { get; set; }
    public string Description { get; set; }
    public string Formula { get; set; }
    public string ImageName { get; set; }
    public bool IsTaxable { get; set; }
    public string Memo { get; set; }
    public string Note { get; set; }
    public string TakeoffUnit { get; set; }
    public Dictionary<string, Cost> Costs { get; set; }

  }
}
