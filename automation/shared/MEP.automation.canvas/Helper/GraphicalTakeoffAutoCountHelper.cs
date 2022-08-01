using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using System.Threading;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAutoCountHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;

    public GraphicalTakeoffAutoCountHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager);
    }

    public void DefineAutoCountSearchAreaWithParameters
      (int[] xyCoords, string searchNameAutoCount, int confidenceSliderValue,
      string rotationOptionToSelect, int customRotationEndValue, int customRotationStartValue, int intervalSliderValue)
      {

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount);
      _graphicalTakeoffAutoCountPage.SliderConfidencePercent(confidenceSliderValue);
      _graphicalTakeoffAutoCountPage.ClickRotationOptionAutoCountModal();
      _graphicalTakeoffAutoCountPage.SelectItemFromRotationOptionDropdown(rotationOptionToSelect);
         if (rotationOptionToSelect == "Custom Rotations")
            {
            _graphicalTakeoffAutoCountPage.CustomRotationEndDegreesSlide(customRotationEndValue);
            _graphicalTakeoffAutoCountPage.CustomRotationStartDegreesSlide(customRotationStartValue);
            Thread.Sleep(1000);
            _graphicalTakeoffAutoCountPage.IntervalDegreesSlide(intervalSliderValue);
            }
      _graphicalTakeoffAutoCountPage.ClickCreateSearchButtonModalAutoCount();
      }
   }
}

