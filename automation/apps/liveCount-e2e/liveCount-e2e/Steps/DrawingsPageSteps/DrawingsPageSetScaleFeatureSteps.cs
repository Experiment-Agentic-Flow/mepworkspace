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
      string[] ImperialDefaultScales = { "1/32\" = 1'", "1/16\" = 1'", "3/32\" = 1'", "1/8\" = 1'", "3/16\" = 1'", "1/4\" = 1'", "5/16\" = 1'", "3/8\" = 1'", "1/2\" = 1'", "5/8\" = 1'", "3/4\" = 1'", "7/8\" = 1'", "1\"=1'", "1\"=10'", "1\"=20'", "1\"=30'", "1\"=40'", "1\"=50'", "1\"=60'", "1\"=80'", "1\"=100'", "1 1/2\"=1'", "3\"=1'", "Not To Scale / Isometric"};
      string[] MetricDefaultScales = { "1 : 2500", "1 : 2000", "1 : 1000", "1 : 500", "1 : 250", "1 : 200", "1 : 125", "1 : 100", "1 : 75", "1 : 50", "1 : 25", "1 : 20", "1 : 10", "1 : 5", "1 : 1", "Not To Scale / Isometric" };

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
