using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class LengthHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffIsometricPage _graphicalTakeoffIsometricPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsHelper _userSettingsHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public LengthHelper
      (
      LC_AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
      GraphicalTakeoffIsometricPage graphicalTakeoffIsometricPage,
      HeaderPage headerPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      UserSettingsHelper userSettingsHelper,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffIsometricPage = graphicalTakeoffIsometricPage;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Common Length Methods

    public void AddToRunForLength(int RightClickX, int RightClickY, PointCoords[] xyPointCoordsAddToRun)
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(RightClickX, RightClickY, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
    }

    public void UpdateLengthStyleAndPointProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateLengthStyleAnnotationProperties();
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelHelper.SetPointStyleAnnotationProperties("GFI");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("Annotation Description");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    #endregion Common Length Methods

    #region Scaled Length Methods

    public void ActivateElevationTakeoffModeSetValue(string elevationType, string elevationValue)
    {
      if (elevationType == "adders")
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "adders");
        _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
        _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(elevationValue);
      }
      else
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "elevation");
        SendKeysToVerticalLengthField(elevationValue);
      }

    }

    public void DrawBasicUnlinkedLength(PointCoords[] DrawCoords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawUnlinkedLengthOnLayerStyle(string styleType, PointCoords[] DrawCoords)
    {
      if (styleType == "default")
      {
        DrawBasicUnlinkedLength(DrawCoords);
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicUnlinkedLength(DrawCoords);
      }
    }

    public void DrawUnlinkedLengthWithAdders(PointCoords[] DrawCoords1, PointCoords[] DrawCoords2, PointCoords[] DrawCoords3, PointCoords[] DrawCoords4)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      ActivateElevationTakeoffModeSetValue("adders", "25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords3);
      ActivateElevationTakeoffModeSetValue("adders", "25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords4);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawUnlinkedLengthWithElevationChange(string elevationType, PointCoords[] DrawCoords1, PointCoords[] DrawCoords2, PointCoords[] DrawCoords3)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords1);
      ActivateElevationTakeoffModeSetValue(elevationType, "10");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      SendKeysToVerticalLengthField("25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords3);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawUnlinkedLengthWithMultipleAdders
      (
      PointCoords[] DrawCoords1,
      PointCoords[] DrawCoords2,
      PointCoords[] DrawCoords3,
      PointCoords[] DrawCoords4,
      PointCoords[] DrawCoords5
      )
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords1);
      ActivateElevationTakeoffModeSetValue("adders", "10");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      ActivateElevationTakeoffModeSetValue("adders", "10");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords3);
      ActivateElevationTakeoffModeSetValue("adders", "25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords4);
      ActivateElevationTakeoffModeSetValue("adders", "25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords5);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawUnlinkedMultiPageRunAcross2Drawings(PointCoords[] drawing1Coords, PointCoords[] drawing2Coords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", drawing1Coords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawing2Coords);
    }

    public void SendKeysToVerticalLengthField(string verticalLengthValue)
    {
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
    }

    public void SetVerticalTakeoffMode(string elevationType)
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsHelper.UserSettingsSelectVerticalLength(elevationType);
      _headerPage.ClickGoBackLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }

    public void UpdateElevationValueAnnotationPropertiesSidePanel(string elevationValue)
    {
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.IsVisibleElevationSidePanelField();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysVerticalTakeoffValueField(elevationValue);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    #endregion Scaled Length Methods

    #region Isometric Length Methods

    public void AddToRunForIometricLength(string previousValue)
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150), new(400, 85) };
      PointCoords[] xyPointCoordsSelect = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      Assert.Equal(previousValue, _graphicalTakeoffIsometricPage.ReturnTextPreviousRunQuantityText());
      SetIsometricLengthAnnotationQuantity("25");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
      _waitHelper.PowerNap("medium");
    }

    public void DrawBasicUnlinkedIsometricLength(PointCoords[] DrawCoords, string isoQuantity)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      SetIsometricLengthAnnotationQuantity(isoQuantity);
    }

    public void DrawDisconnectedIsometricLength(PointCoords[] DrawCoords1, PointCoords[] DrawCoords2, string isoQuantity)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords1);
      _canvasKeyboardShortcutsHelper.DisconnectedDefaultKeyboardShortcut();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      SetIsometricLengthAnnotationQuantity(isoQuantity);
    }

    public void DrawDisconnectedLength(PointCoords[] DrawCoords1, PointCoords[] DrawCoords2)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords1);
      _canvasKeyboardShortcutsHelper.DisconnectedDefaultKeyboardShortcut();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawIsometricLengthOnLayerStyle(string styleType, PointCoords[] DrawCoords, string isoQuantity)
    {
      if (styleType == "default")
      {
        DrawBasicUnlinkedIsometricLength(DrawCoords, isoQuantity);
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicUnlinkedIsometricLength(DrawCoords, isoQuantity);
      }
    }

    public void SetIsometricLengthAnnotationQuantity(string isometricLength)
    {
      _graphicalTakeoffIsometricPage.WaitForVisibilityOfIsometricLengthInputDialog();
      _graphicalTakeoffIsometricPage.SendKeysIsometricQuantityField(isometricLength);
      _waitHelper.PowerNap();
      _graphicalTakeoffIsometricPage.ClickSaveIsometricLengthButton();
    }

    #endregion Isometric Length Methods
  }
}
