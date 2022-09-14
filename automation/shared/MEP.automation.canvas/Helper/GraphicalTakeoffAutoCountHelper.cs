using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using System;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAutoCountHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    public GraphicalTakeoffAutoCountHelper(WebDriverManager webDriverManager, WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager, waitHelper);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void CreatePrimaryAutoCountSearchWithParameters
      (string annotationType, string sidePanelOption, int[] xyCoords, string searchNameAutoCount, int confidenceSliderValue,
      RotationOption rotationOption, int customRotationEndValue, int customRotationStartValue, int intervalSliderValue)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar(annotationType);

      switch (sidePanelOption)
      {
       case "newPrimarySearch":
         _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
         DefineAutoCountSearchAreaWithParameters(xyCoords, searchNameAutoCount, confidenceSliderValue,
             rotationOption, customRotationEndValue, customRotationStartValue, intervalSliderValue);
         break;

       case "repeatSearch":
         _graphicalTakeoffAutoCountPage.ClickRepeatSearchSidePanelButton();
         break;

       default:
         Console.WriteLine("Side Panel Option is invalid !!!" + sidePanelOption);
         break;
      }

    }

    public void DefineAutoCountSearchAreaWithParameters
      (int[] xyCoords, string searchNameAutoCount, int confidenceSliderValue,
      RotationOption rotationOption, int customRotationEndValue, int customRotationStartValue, int intervalSliderValue)
      {
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount);
      _graphicalTakeoffAutoCountPage.SliderConfidencePercent(confidenceSliderValue);
      _graphicalTakeoffAutoCountPage.ClickRotationOptionAutoCountModal();
      _graphicalTakeoffAutoCountPage.SelectItemFromRotationOptionDropdown(rotationOption);
         if (rotationOption == RotationOption.CustomRotations)
            {
            _graphicalTakeoffAutoCountPage.CustomRotationEndDegreesSlide(customRotationEndValue);
            _graphicalTakeoffAutoCountPage.CustomRotationStartDegreesSlide(customRotationStartValue);
            _graphicalTakeoffAutoCountPage.IntervalDegreesSlide(intervalSliderValue);
            }
      _graphicalTakeoffAutoCountPage.ClickCreateSearchButtonModalAutoCount();
      }
   }
}

