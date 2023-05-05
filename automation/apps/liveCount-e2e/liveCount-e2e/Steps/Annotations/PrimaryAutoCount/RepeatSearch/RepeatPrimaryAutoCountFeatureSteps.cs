using liveCount_e2e.TestData;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.PrimaryAutoCount.RepeatSearch
{
  [Binding]
  public class RepeatPrimaryAutoCountFeatureSteps
  {
    CanvasDrawings canvasDrawingPage1 = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];

    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffRepeatAutoCountHelper _graphicalTakeoffRepeatAutoCountHelper;

    public RepeatPrimaryAutoCountFeatureSteps
      (
      CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
      CanvasToasterPage canvasToasterPage,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffRepeatAutoCountHelper graphicalTakeoffRepeatAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage
      )
    {
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _graphicalTakeoffRepeatAutoCountHelper = graphicalTakeoffRepeatAutoCountHelper;
    }

    [Given(@"the estimator uploads a multi page auto count drawing and sets ""([^""]*)"" scale")]
    public void GivenTheEstimatorUploadsAMultiPageAutoCountDrawingAndSetsScale(string unitOfMeasure)
    {
      _drawingsHelper.UploadAnyDrawings(new List<(string fileName, FileExtension fileExtension)> {
        (canvasDrawingPage1.autoCountDrawingPage1, FileExtension.Png),
        (canvasDrawingPage1.autoCountDrawingPage2, FileExtension.Png),
      });
      _drawingsHelper.WaitForAllDrawingsToBeUploaded("AutoCountDrawings");

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.SetSingleScaleMultipleDrawings(14);
          break;
        case "Metric (centimeters, meters)":
          _drawingsHelper.SetSingleScaleMultipleDrawings(13);
          break;
        default:
          break;
      }
    }

    [Then(@"the estimator repeats the primary auto count search to new drawing")]
    public void ThenTheEstimatorRepeatsThePrimaryAutoCountSearchToNewDrawing()
    {
      _graphicalTakeoffRepeatAutoCountHelper.RepeatPrimaryAutoCountSearchToNewDrawing();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
    }
  }
}
