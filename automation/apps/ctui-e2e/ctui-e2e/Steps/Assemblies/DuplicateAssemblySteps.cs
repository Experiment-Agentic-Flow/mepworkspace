using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using MEP.automation.core;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.Assemblies
{
  [Binding]
  public class DuplicateAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssembliesData _assembliesData = JsonConvert.DeserializeObject<AssembliesData>(File.ReadAllText(@"../../../TestData/Assemblies/AssembliesData.json"));
    public DuplicateAssemblySteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssertHelper assertHelper)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
    }

    [When(@"the estimator clicks on duplicate assembly")]
    public void WhenTheEstimatorClicksOnDuplicateAssembly()
    {
      _assembliesHelper.DuplicateAssembly();
    }

    [Then(@"the assembly is duplicated")]
    public void ThenTheAssemblyIsDuplicated()
    {
      _assertHelper.AssertHelper_DuplicatedAssemblyPresent(_assembliesData.noOfAssemblies);
    }
  }
}
