using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class Formula
  {
    public string FormulaName { get; set; }
    public List<string> Variables { get; set; }
    public string Note { get; set; }
    public string FormulaUnit { get; set; }
    public string FormulaDefinition { get; set; }
  }
}
