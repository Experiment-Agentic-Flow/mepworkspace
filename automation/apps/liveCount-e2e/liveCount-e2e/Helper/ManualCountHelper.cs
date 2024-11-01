using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using System.Threading;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class ManualCountHelper
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public ManualCountHelper
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerPage,
      LC_AssertHelper assertHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      UserSettingsPage userSettingsPage,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void DrawTwoUnlinkedAnnotationGroups(string annotationType1, PointCoords[] xyCoords1, string annotationType2, PointCoords[] xyCoords2)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints(annotationType1, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints(annotationType2, xyCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawUnlinkedManualCountAnnotation(PointCoords[] fivePointDrawCoords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", fivePointDrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawUnlinkedMultiPageManualCountAnnotation(PointCoords[] drawing1PointCoords, PointCoords[] drawing2PointCoords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", drawing1PointCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawing2PointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void ManualCountPropertiesValidation(CommonAnnotationData expectedStyleData, CommonAnnotationData expectedAnnotationType, CommonAnnotationData expectedLinkState, ManualCountData expectedTotalCount)
    {
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(expectedAnnotationType);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _assertHelper.ManualCountTotalCountAssertHelper(expectedTotalCount);
    }

    public void ManualCountUpdatedPropertiesValidation(CommonAnnotationData expectedStyleData, CommonAnnotationData expectedPointTextData, CommonAnnotationData expectedAnnotationDescription)
    {
      _assertHelper.FillOutlineAssertHelper(expectedStyleData);
      _assertHelper.PointPropertiesAssertHelper(expectedStyleData);
      _assertHelper.PointTextAssertHelper(expectedPointTextData);
      Assert.Equal("50%", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _assertHelper.AnnotationDescriptionAssertHelper(expectedAnnotationDescription);
    }

    public void MergeManualCountAnnotation(int xCoord, int yCoord, PointCoords[] xyCoords)
    {
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xCoord, yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyCoords);
    }

    public void SetPolarCountingModeAndDegree(int angleByIndex, string polarModeState)
    {
      // index of 5 = 90 degrees
      // index of 4 = 45 degrees
      // ignorePolarModeState : "SelectCheckbox" = do not ignore polar mode state
      // ignorePolarModeState : "DeselectCheckbox" = ignore polar mode state

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(angleByIndex);
      Thread.Sleep(5000);
      _userSettingsPage.SelectDeselectPolarModeCountCheckbox(polarModeState);
      Thread.Sleep(5000);
    }

    public void SetPolarDegreeAndTurnOnPolarForCounting(int angleByIndex, string polarModeState)
    {
      SetPolarCountingModeAndDegree(angleByIndex, polarModeState);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    public void ValidateMultiPageManualCountAnnotation(int drawingIndex, PointCoords[] selectPointCoords, CommonAnnotationData expectedStyleData, CommonAnnotationData expectedAnnotationType, CommonAnnotationData expectedLinkState, ManualCountData expectedTotalCount)
    {
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(drawingIndex);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPointCoords);
      _waitHelper.PowerNap("medium");
      ManualCountPropertiesValidation(expectedStyleData, expectedAnnotationType, expectedLinkState, expectedTotalCount);
    }
  }
}
