using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Models
{
  [Binding]
  public class DeleteModelSteps
  {
    private ModelsHelper _modelsSetupHelper;
    private ModelsPage _modelsPage;
    public DeleteModelSteps(ModelsHelper modelsSetupHelper,
      ModelsPage modelsPage)
    {
      _modelsSetupHelper = modelsSetupHelper;
      _modelsPage = modelsPage;
    }
   
  }
}
