using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.settings.Pages;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class ScalesHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsScalesPage _settingsScalesPage;
    private SettingsStylesPage _settingsStylePage;
    private SymbolPointsPage _symbolPointsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public ScalesHelper
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasToasterPage canvasToasterPage,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        HeaderPage headerPage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        SettingsStylesPage settingsStylePage,
        SettingsScalesPage settingsScalesPage,
        SymbolPointsPage symbolPointsPage,
        WaitHelper waitHelper
       )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStylePage = settingsStylePage;
      _symbolPointsPage = symbolPointsPage;
      _waitHelper = waitHelper;
      _settingsScalesPage = settingsScalesPage;
    }

    #endregion Constructor

    public void CreateNewDrawingScale(string scaleName, string screenLength, string screenLengthUnit, string drawingLength, string drawingLengthUnits)
    {
      _settingsScalesPage.ClickScalesShortcutsLink();
      DeleteScaleIfOneExists(scaleName);
      CreateScaleWithParameters(scaleName, screenLength, screenLengthUnit, drawingLength, drawingLengthUnits);
    }

    public void CreateScaleWithParameters(string scaleName, string screenLength, string screenLengthUnit, string drawingLength, string drawingLengthUnits)
    {
      _settingsScalesPage.ClickCreateNewScaleButton();
      _settingsScalesPage.IsCreateScaleDialogVsible();
      _settingsScalesPage.IsScaleNameFieldEnabled();
      _settingsScalesPage.SendKeysScaleNameField(scaleName);
      _settingsScalesPage.SendKeysScreenLengthField(screenLength);
      _settingsScalesPage.ClickScreenLengthUnitsDropdownArrow();
      _settingsScalesPage.SelectMeasurementUnit(screenLengthUnit);
      _settingsScalesPage.SendKeysDrawingLengthField(drawingLength);
      _settingsScalesPage.ClickDrawingLengthUnitsDropdownArrow();
      _settingsScalesPage.SelectMeasurementUnit(drawingLengthUnits);
      _settingsScalesPage.ClickCreateNewScaleButtonModal();
    }

    public void DeleteScaleIfOneExists(string scaleName)
    {
      _settingsScalesPage.SendKeysScaleListSearchField(scaleName);
      // sleep to allow time for filtering of grid to complete
      _waitHelper.PowerNap("large");

      var customScaleVisible = _settingsScalesPage.IsCustomScaleVisible();
      if (customScaleVisible == true)
      {
        //custom scale exists and is visible in grid
        // sleep needed to allow time for scale name in row to be clickable
        _waitHelper.PowerNap("large");
        _settingsScalesPage.ClickCustomLcnScale();
        _settingsScalesPage.ClickDeleteScaleButton();
        _settingsScalesPage.ClickConfirmDeleteScaleButton();
        // small sleep to allow scale to delete
        _waitHelper.PowerNap("large");
      }
    }

    public void VerifyCreatedScaleInGrid(string scaleName, string screenLength, string drawingLength)
    {
      Assert.Equal(scaleName, _settingsScalesPage.ReturnScaleNameFirstRowList());
      Assert.Equal(screenLength, _settingsScalesPage.ReturnScaleScreenLengthFirstRowList());
      Assert.Equal(drawingLength, _settingsScalesPage.ReturnScaleDrawingLengthFirstRowList());
    }
  }
}
