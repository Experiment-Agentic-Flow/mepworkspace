using ecui_e2e.Helper.CostLibraries;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.Projects
{
  public class Project
  {
    public string Name { get; set; }
    public string ImageName { get; set; }
    public string Code { get; set; }
    //public string AddedMember { get; set; }
    public string Owner { get; set; }
    public string ProjectType { get; set; }

    public string Location { get; set; }
    public string Architect { get; set; }
    public double Duration { get; set; }

    public string ClientName { get; set; }
    public string ClientAddress { get; set; }
    public double ProjectSize { get; set; }
    public string Unit { get; set; }
  }
}
