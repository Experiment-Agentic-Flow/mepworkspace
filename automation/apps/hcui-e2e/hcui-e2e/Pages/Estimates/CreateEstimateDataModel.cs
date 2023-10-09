using hcui_e2e.Features.Estimate;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Estimates
{
  public class CreateEstimateDataModel
  {
    public string BidDateTime { get; set; }
    public string LaborUnits { get; set; }
    public string MeasurementUnits { get; set; }
    public string Status { get; set; }
    public string estimateId { get; set; }
    public string estimateName { get; set; }
    public string regionIndustry { get; set; }
  }
}
