using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;

namespace liveCount_e2e.Helper
{
  public class NoteHelper
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public NoteHelper
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasDrawingDropdownPage canvasDrawingDropdownPage,
        CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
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
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void DrawNote(string styleType)
    {
      if (styleType == "default")
      {
        DrawNoteAnnotationWithText();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawNoteAnnotationWithText();
      }
    }

    public void DrawNoteAnnotationWithText()
    {
      PointCoords[] drawSelectCoords = { new(85, 85) };
      PointCoords[] deSelectCoords = { new(200, 200) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Note", drawSelectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationDrawHelper.EnterNoteTextCanvasAnnotation("LCN NOTE");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords); 
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsClosed();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawSelectCoords);
    }

    public void UpdateExistingNoteTextSidePanel()
    {
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysNoteTextField("UpdatedText");
      _graphicalTakeoffAnnotationSidePanelPage.ClickAnnotationPropertiesHeaderText();
      _waitHelper.PowerNap("large");
    }

    // PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdateNoteStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetFillColorPink();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SelectNoteFont();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SelectNoteFontSize();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SelectNoteFontWeight();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(50);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }
  }
}
