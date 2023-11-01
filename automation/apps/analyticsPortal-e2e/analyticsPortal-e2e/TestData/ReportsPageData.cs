using System.Collections.Generic;

namespace analyticsPortal_e2e.TestData
{
  partial class ReportsPageData
  {
    public List<string> Manufacturer { get; set; }
    public List<string> Internaluser { get; set; }
    public List<string> Contractor { get; set; }
    public List<string> Filters { get; set; }
    public List<string> SummaryStatistics { get; set; }
  }

  partial class ReportsDataRoot
  {
    public ReportsPageData ReportsPageTabs { get; set; }
    public ReportsPageData ReportsPageUrls { get; set; }
    public ReportsPageData ItemSearch { get; set; }
    public ReportsPageData TrimbleConstructionContent { get; set; }
    public ReportsPageData ContentHealth { get; set; }
  }
}
