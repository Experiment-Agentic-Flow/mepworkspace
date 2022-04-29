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
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;

    public DrawingsPageSetScaleFeatureSteps
      (
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper
      )
    {
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
    }

    [When(@"I expand the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {

      _drawingsPage.ClickDrawingScaleByIndex();
    }

    [Then(@"The default list of (.*) scales is present")]
    public void ThenTheDefaultListOfScalesIsPresent(string unitOfMeasure)
    {
      string[] ImperialDefaultScales = { "I 1", "I 2", "I", "I4" };
      string[] MetricDefaultScales = { "M 1", "M 2", "M3", "M4" };

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.ReturnTextDrawingPageScaleDropdownOptions().ShouldBe(ImperialDefaultScales);
          break;
        case "Metric (centimeters, meters)":
          _drawingsHelper.ReturnTextDrawingPageScaleDropdownOptions().ShouldBe(MetricDefaultScales);
          break;
        default:
          break;
      }
    }

    [When(@"I assign a drawing scale by the scale dropdown")]
    public void WhenIAssignADrawingScaleByTheScaleDropdown()
    {
  
    }

    [When(@"I leave and then return to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {

    }

    [Then(@"Assigned scale is retained for all drawings")]
    public void ThenAssignedScaleIsRetainedForAllDrawings()
    {

    }

    [When(@"I set scale for all drawings")]
    public void WhenISetScaleForAllDrawings()
    {
  
    }

    [When(@"I set scale for (.*) selected drawings")]
    public void WhenISetScaleForSelectedDrawings(int p0)
    {
   
    }

    [Then(@"The non selected drawings have no set scale")]
    public void ThenTheNonSelectedDrawingsHaveNoSetScale()
    {

    }

    [Then(@"The set scale button is disabled")]
    public void ThenTheSetScaleButtonIsDisabled()
    {
  
    }

  }
}
