using analyticsPortal_e2e.Pages;
using System.Collections.Generic;
using System.Web;

namespace analyticsPortal_e2e.TestData
{
  partial class HelpPageData
  {
    public List<string> Manufacturer { get; set; }
    public List<string> Contractor { get; set; }
    public List<string> Internaluser { get; set; }
    public List<string> ContactInformation { get; set; }

  }

  partial class HelpDataRoot
  {
    public HelpPageData HelpPageTitles { get; set; }
    public HelpPageData HelpPageText { get; set; }
    public HelpPageData HelpPageModals { get; set; }

  }
}
