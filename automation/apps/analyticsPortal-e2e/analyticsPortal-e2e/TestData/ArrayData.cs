using analyticsPortal_e2e.Pages;
using System.Collections.Generic;
using System.Web;

namespace analyticsPortal_e2e.TestData
{
  partial class ArrayData
  {
    public List<string> Manufacturer { get; set; }
    public List<string> Contractor { get; set; }
    public List<string> Internaluser { get; set; }
    //public List<string> ManufacturerBasic { get; set; }
    public List<string> ContactInformation { get; set; }

  }

  partial class ArrayDataRoot
  {
    public ArrayData HelpPageTitles { get; set; }
    public ArrayData HelpPageText { get; set; }
    public ArrayData HelpPageModals { get; set; }

  }
}
