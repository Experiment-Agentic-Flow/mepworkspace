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

    public DrawingsPageSetScaleFeatureSteps
      (
      JobsHelper jobsHelper,
      DrawingsPage drawingsPage
      )
    {
      _jobsHelper = jobsHelper;
      _drawingsPage = drawingsPage;
    }

    [When(@"I expand the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {

      _drawingsPage.ClickDrawingScaleByIndex();
     // _drawingsPage.ClickDrawingScaleByIndex(1);
    }

    [Then(@"The default list of (.*) scales is present")]
    public void ThenTheDefaultListOfScalesIsPresent(string unitOfMeasure)
    {
      _drawingsPage.ReturnTextAllDrawingsScales().ShouldBe("ABC");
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
