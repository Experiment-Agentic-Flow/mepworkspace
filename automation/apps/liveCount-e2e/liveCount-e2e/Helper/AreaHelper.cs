using DocumentFormat.OpenXml.Office.CoverPageProps;
using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using System.Threading;

namespace liveCount_e2e.Helper
{
  public class AreaHelper
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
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

    public AreaHelper
      (
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        DebugToolsSidePanelHelper debugToolsSidePanelHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        HeaderPage headerPage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        UserSettingsPage userSettingsPage,
        WaitHelper waitHelper
       )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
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

    public void DrawLinkedArea()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 85), new(200, 250), new(85, 250) };

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawLinkedAreaOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawLinkedArea();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawLinkedArea();
      }
    }

    public void DrawLinkedAreaWithPolarMode()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 70), new(210, 250), new(85, 260) };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
      Thread.Sleep(5000);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawLinkedAreaOnLayerStyle("default");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    public void DrawUnlinkedArea()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 85), new(200, 250), new(85, 250) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawUnlinkedAreaOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawUnlinkedArea();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawUnlinkedArea();
      }
    }

    public void DrawUnlinkedAreaWithPolarMode()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 70), new(210, 250), new(85, 260) };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
      Thread.Sleep(5000);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawUnlinkedAreaOnLayerStyle("default");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    // PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdateAreaStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetFillColorPink();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SetOutlineColorPurple();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SetLinePattern("Dashed");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SetStrokeWidth("15");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(50);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }
  }
}
