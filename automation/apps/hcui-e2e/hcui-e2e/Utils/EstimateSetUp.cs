using hcui_e2e.Pages;
using Newtonsoft.Json;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Utils
{
  class EstimateSetUp
  {
    private ScenarioContext _scenarioContext;
    public CreateEstimateDataModel Estimate;
    public string ScenrioRegionIndustry;

    public EstimateSetUp(ScenarioContext scenarioContext)
    {
      _scenarioContext = scenarioContext;
      Estimate = JsonConvert.DeserializeObject<CreateEstimateDataModel>(File.ReadAllText(@"../../../Features/Estimate/estimateData.json"));
      ScenrioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }
  }
}
