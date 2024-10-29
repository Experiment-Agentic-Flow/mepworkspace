using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using Newtonsoft.Json.Bson;
using OpenQA.Selenium.Interactions;
using System.Threading;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class LengthHelper
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffIsometricPage _graphicalTakeoffIsometricPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public LengthHelper
      (
      LC_AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasContextMenuPage canvasContextMenuPage,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
      CanvasSnackbarPage canvasSnackbarPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
      GraphicalTakeoffIsometricPage graphicalTakeoffIsometricPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
      _canvasSnackbarPage = canvasSnackbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffIsometricPage = graphicalTakeoffIsometricPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Common Length Methods

    public void AddToRunForLength(int RightClickX, int RightClickY, PointCoords[] xyPointCoordsAddToRun)
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(RightClickX, RightClickY, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("medium");
    }

    public void UpdateLengthStyleAndPointProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateLengthStyleAnnotationProperties();
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelHelper.SetPointStyleAnnotationProperties("GFI");
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("Annotation Description");
    }

    #endregion Common Length Methods

    #region Scaled Length Methods

    public void ActivateElevationTakeoffModeSetValue(string elevationType, string elevationValue)
    {
      if (elevationValue == "adders")
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "adders");
      }
      else
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "elevation");
      }
      SendKeysToVerticalLengthField(elevationValue);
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

    public void DrawUnlinkedLengthWithAdders()
    {
      PointCoords[] DrawCoords1 = { new(85, 85), new(150, 85) };
      PointCoords[] DrawCoords2 = { new(250, 85), new(350, 85) };
      PointCoords[] DrawCoords3 = { new(450, 85), new(550, 85) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", DrawCoords1);
      ActivateElevationTakeoffModeSetValue("adders", "10");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords2);
      SendKeysToVerticalLengthField("25");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(DrawCoords3);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void SendKeysToVerticalLengthField(string verticalLengthValue)
    {
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthTextField();
      _graphicalTakeoffAnnotationPage.SendKeysVerticalLengthTextField(verticalLengthValue);
      _graphicalTakeoffAnnotationPage.ClickVerticalLengthCommitButton();
    }

    #endregion Scaled Length Methods

    #region Isometric Length Methods

    public void AddToRunForIometricLength(string previousValue)
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150), new(400, 85) };
      PointCoords[] xyPointCoordsSelect = { new(85, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      Assert.Equal(previousValue, _graphicalTakeoffIsometricPage.ReturnTextPreviousRunQuantityText());
      SetIsometricLengthAnnotationQuantity("25");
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
