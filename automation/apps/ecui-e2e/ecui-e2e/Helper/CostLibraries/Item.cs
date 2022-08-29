using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.CostLibraries
{
  public class Cost
  {
    public double Productivity { get; set; }
    public double Rate { get; set; }
    public double UnitCost { get; set; }
  }

  public class Item
  {
    public string Code { get; set; }
    public string Description { get; set; }
    public string TakeoffUnit { get; set; }
    public string FormulaName { get; set; }
    public string ImageName { get; set; }
    public bool IsTaxable { get; set; }
    public string Memo { get; set; }
    public string Note { get; set; }
    public Dictionary<string, Cost> Costs { get; set; }
    public Dictionary<string, string> WorkBreakDowns { get; set; }

  }
}
