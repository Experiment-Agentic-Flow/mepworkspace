using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using liveCount_e2e.Pages;
using liveCount_e2e.Helper;
using TechTalk.SpecFlow;
using Shouldly;
using System;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  class DrawingsPageSetScaleFeatureSteps
  {
    private JobsHelper _jobsHelper;


    public DrawingsPageSetScaleFeatureSteps
      (
      JobsHelper jobsHelper
      )
    {
      _jobsHelper = jobsHelper;
    }

    [When(@"I expand the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {
      ScenarioContext.Current.Pending();
    }

    [Then(@"The default list of imperial scales is present")]
    public void ThenTheDefaultListOfImperialScalesIsPresent()
    {
      ScenarioContext.Current.Pending();
    }

    [When(@"I assign a drawing scale by the scale dropdown")]
    public void WhenIAssignADrawingScaleByTheScaleDropdown()
    {
      ScenarioContext.Current.Pending();
    }

    [When(@"I leave and then return to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {
      ScenarioContext.Current.Pending();
    }

    [Then(@"Assigned scale is retained for all drawings")]
    public void ThenAssignedScaleIsRetainedForAllDrawings()
    {
      ScenarioContext.Current.Pending();
    }

    [When(@"I set scale for all drawings")]
    public void WhenISetScaleForAllDrawings()
    {
      ScenarioContext.Current.Pending();
    }

    [When(@"I set scale for (.*) selected drawings")]
    public void WhenISetScaleForSelectedDrawings(int p0)
    {
      ScenarioContext.Current.Pending();
    }

    [Then(@"The non selected drawings have no set scale")]
    public void ThenTheNonSelectedDrawingsHaveNoSetScale()
    {
      ScenarioContext.Current.Pending();
    }

    [Then(@"The set scale button is disabled")]
    public void ThenTheSetScaleButtonIsDisabled()
    {
      ScenarioContext.Current.Pending();
    }

  }
}
