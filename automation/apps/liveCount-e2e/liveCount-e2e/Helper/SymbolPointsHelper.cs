using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class SymbolPointsHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStylesPage _settingsStylePage;
    private SymbolPointsPage _symbolPointsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public SymbolPointsHelper
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasToasterPage canvasToasterPage,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        HeaderPage headerPage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        SettingsStylesPage settingsStylePage,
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
    }

    #endregion Constructor

    public void CreateCustomSymbolPointFromDrawing()
    {
      DefineCustomSymbolPointArea();
      DefineCustomSymbolPointInvalidName();
      CreateCustomSymbolPointWithValidName();
    }

    public void CreateCustomSymbolPointWithValidName()
    {
      _symbolPointsPage.ClickCanvasSymbolPointNameField();
      _symbolPointsPage.SendKeysCreateSymbolPointNameField("_TestSymbolPoint");
      _symbolPointsPage.ClickCanvasModalCreateSymbolButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("Custom symbol successfully created", _canvasToasterPage.ReturnTextToasterMessageBox());
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
      _waitHelper.PowerNap("large");
    }

    public void DefineCustomSymbolPointArea()
    {
      RectangleCoords customSymbolPointCoords = new(565, 555, 645, 640);

      _graphicalTakeoffAnnotationSidePanelPage.ClickPointStyleSelectBox();
      _symbolPointsPage.ClickAnnotatonPropertiesCreateCustomSymbol();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(customSymbolPointCoords);
      _symbolPointsPage.WaitForCreateSymbolPointNameField();
      _waitHelper.PowerNap("large");
    }

    public void DefineCustomSymbolPointInvalidName()
    {
      _symbolPointsPage.ClickCanvasModalCreateSymbolButton();
      _waitHelper.PowerNap("large");
      Assert.Equal("Name is required", _symbolPointsPage.ReturnTextCanvasModalUndefinedNameText());
    }

    public void DeleteAllCompanySymbolPoints()
    {
      _symbolPointsPage.ClickSettingsSymbolSelectAllCheckBox();
      _symbolPointsPage.ClickDeleteSymbolPointButton();
      _symbolPointsPage.ClickConfirmPointDeletion();
      _symbolPointsPage.WaitForNoCompanySymbolMessage();
      _waitHelper.PowerNap("large");
    }

    public void DeleteCompanySymbolPointIfOneExists()
    {
      // method assumes that the user is on the canvas page, will need to refactored if user is elsewhere and existing symbol points are to be deleted
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _symbolPointsPage.ClickSymbolPointsLink(3);

      var customSymbolVisible = _symbolPointsPage.IsCompanySymbolPointVisible();
      if (customSymbolVisible == true)
      {
        DeleteAllCompanySymbolPoints();
        _headerPage.ClickGoBackLink();
        _waitHelper.WaitUntilUrlContains("graphical-takeoff");
        _waitHelper.PowerNap("large");
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }
      if (customSymbolVisible == false)
      {
        // when no company symbol point exists, then return to the canvas and continue with the test
        _headerPage.ClickGoBackLink();
        _waitHelper.WaitUntilUrlContains("graphical-takeoff");
        _waitHelper.PowerNap("large");
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      }
    }
  }
}
