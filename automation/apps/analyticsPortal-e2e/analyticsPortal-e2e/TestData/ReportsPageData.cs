using System.Collections.Generic;

namespace analyticsPortal_e2e.TestData
{
  partial class ReportsPageData
  {
    public List<string> Manufacturer { get; set; }
    public List<string> Internaluser { get; set; }
    public List<string> Contractor { get; set; }
  }

  partial class ReportsDataRoot
  {
    public ReportsPageData ReportsPageTabs { get; set; }
  }
}
