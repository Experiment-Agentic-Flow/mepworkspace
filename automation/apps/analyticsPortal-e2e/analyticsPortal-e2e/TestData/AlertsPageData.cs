using System.Collections.Generic;

namespace analyticsPortal_e2e.TestData
{
  partial class AlertsPageData
  {
    public List<string> Page1 { get; set; }
    public List<string> Page2 { get; set; }
    public List<string> Page3 { get; set; }
    public List<string> Page4 { get; set; }
  }

  partial class AlertsDataRoot
  {
    public AlertsPageData ItemSearchDefault { get; set; }
  }
}
