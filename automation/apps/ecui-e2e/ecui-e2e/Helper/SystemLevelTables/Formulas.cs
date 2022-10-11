using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.SystemLevelTables
{
  public class Variable
  {
    public string Name { get; set; }
    public string Unit { get; set; }
    public string Note { get; set; }
    public double InitialValue { get; set; }
    public double Minimum { get; set; }
    public double Maximum { get; set; }
  }
  public class Formula
  {
    public string FormulaName { get; set; }
    public List<Variable> Variables { get; set; }
    public string Note { get; set; }
    public string FormulaUnit { get; set; }
    public string FormulaDefinition { get; set; }
  }
}
