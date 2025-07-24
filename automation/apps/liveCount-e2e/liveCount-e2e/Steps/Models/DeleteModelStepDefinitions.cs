using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Models
{
  [Binding]
  public class DeleteModelStepDefinitions
  {
    private ModelsSetupHelper _modelsSetupHelper;
    private ModelsPage _modelsPage;
    public DeleteModelStepDefinitions(ModelsSetupHelper modelsSetupHelper,
      ModelsPage modelsPage)
    {
      _modelsSetupHelper = modelsSetupHelper;
      _modelsPage = modelsPage;
    }

    [Given(@"added a model into a job")]
    public void GivenAddedAModelIntoAJob()
    {
      _modelsSetupHelper.AddAModelToJob();
    }

    [When(@"the estimator click on delete icon and click  Delete Model and Takeoff Items button in the prompt")]
    public void WhenTheEstimatorClickOnDeleteIconAndClickDeleteModelAndTakeoffItemsButtonInThePrompt()
    {
      _modelsPage.DeleteModel();
    }

    [Then(@"the model is deleted from the job and not displayed in model overview grid")]
    public void ThenTheSelectedModelIsRemovedFromTheTableAndTakeoffItemsAreRemovedFromTheTakeoffManager()
    {
      Assert.True(_modelsPage.IsNoModelMessageDisplayed());
    }

    [When(@"the estimator click on delete icon and click Cancel button in the prompt")]
    public void WhenTheEstimatorClickOnDeleteIconAndClickCancelButtonInThePrompt()
    {
      _modelsPage.ClickCancelDelete();
    }

    [Then(@"the model is not deleted and model details are displayed in model overview grid")]
    public void ThenTheSelectedModelIsNotRemovedFromTheTableAndTakeoffItemsAreNotRemovedFromTheTakeoffManager()
    {
      Assert.False(_modelsPage.IsNoModelMessageDisplayed());
    }
  }
}
