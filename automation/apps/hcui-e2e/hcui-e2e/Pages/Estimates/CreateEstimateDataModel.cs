using System.Collections.Generic;

namespace hcui_e2e.Pages.Estimates
{
  public class CreateEstimateDataModel
  {
    public string BidDateTime { get; set; }
    public Dictionary<string, string> ContentLanguage { get; set; }
    public Dictionary<string, string> LaborUnits { get; set; }
    public Dictionary<string, string> MeasurementUnits { get; set; }
    public Dictionary<string, string> Status { get; set; }
  }
}
