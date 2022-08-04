using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using System;
using System.ComponentModel;
using System.Threading;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAutoCountHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    public GraphicalTakeoffAutoCountHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void CreatePrimaryAutoCountSearchWithParameters
      (string annotationType, string sidePanelOption, int[] xyCoords, string searchNameAutoCount, int confidenceSliderValue,
      string rotationOptionToSelect, int customRotationEndValue, int customRotationStartValue, int intervalSliderValue)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar(annotationType);
      Thread.Sleep(1500);

      switch (sidePanelOption)
      {
        case "newPrimarySearch":
          _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
          DefineAutoCountSearchAreaWithParameters(xyCoords, searchNameAutoCount, confidenceSliderValue,
             rotationOptionToSelect, customRotationEndValue, customRotationStartValue, intervalSliderValue);
          break;

        case "repeatSearch":
          _graphicalTakeoffAutoCountPage.ClickRepeatSearchSidePanelButton();
          break;

        default:
          Console.WriteLine("Draw Type is invalid !!!" + sidePanelOption);
          break;
      }

    }

    public enum RotationOption
    {
      OriginalRotation,
      NinetyDegrees,
      CustomRotations
    }

    public void DefineAutoCountSearchAreaWithParameters
      (int[] xyCoords, string searchNameAutoCount, int confidenceSliderValue,
      RotationOption rotationOptionToSelect, int customRotationEndValue, int customRotationStartValue, int intervalSliderValue)
      {
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount);
      _graphicalTakeoffAutoCountPage.SliderConfidencePercent(confidenceSliderValue);
      _graphicalTakeoffAutoCountPage.ClickRotationOptionAutoCountModal();
      _graphicalTakeoffAutoCountPage.SelectItemFromRotationOptionDropdown(rotationOptionToSelect);
         if (rotationOptionToSelect == RotationOption.CustomRotations)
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

