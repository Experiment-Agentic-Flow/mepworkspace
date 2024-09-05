using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.SymbolPoints
{
  [Binding]
  internal class SymbolPointsFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLayerPage _canvasLayerPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LayerTemplatesHelper _layerTemplatesHelper;
    private LayerTemplatesPage _layerTemplatesPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ManualCountHelper _manualCountHelper;
    private SettingsStylesPage _settingsStylePage;
    private SymbolPointsHelper _symbolPointsHelper;
    private SymbolPointsPage _symbolPointsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public SymbolPointsFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasSetupHelper canvasSetupHelper,
     CanvasLayerPage canvasLayerPage,
     CanvasLayerHelper canvasLayerHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     HeaderPage headerPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LayerTemplatesHelper layerTemplatesHelper,
     LayerTemplatesPage layerTemplatesPage,
     ManualCountHelper manualCountHelper,
     SettingsStylesPage settingsStylePage,
     SymbolPointsPage symbolPointsPage,
     SymbolPointsHelper symbolPointsHelper,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerPage = canvasLayerPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _headerPage = headerPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _layerTemplatesHelper = layerTemplatesHelper;
      _layerTemplatesPage = layerTemplatesPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _manualCountHelper = manualCountHelper;
      _symbolPointsHelper = symbolPointsHelper;
      _symbolPointsPage = symbolPointsPage;
      _settingsStylePage = settingsStylePage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator deletes the company symbol point")]
    public void ThenTheEstimatorDeletesTheCompanySymbolPoint()
    {
      // select all symbol points
      _symbolPointsPage.ClickSettingsSymbolSelectAllCheckBox();
      _symbolPointsPage.ClickDeleteSymbolPointButton();
      _symbolPointsPage.ClickConfirmPointDeletion();
      _waitHelper.PowerNap("large");
      _symbolPointsPage.WaitForNoCompanySymbolMessage();
      Assert.Equal("No company symbols have been added", _symbolPointsPage.ReturnTextNoCompanySymbolMessage());
    }

    [Then(@"the estimator validates a sample of the default symbol points")]
    public void ThenTheEstimatorValidatesASampleOfTheDefaultSymbolPoints()
    {
      _symbolPointsPage.ClickDefaultSymbolPointsTab();
      Assert.Equal("GFI", _symbolPointsPage.ReturnTextSymbolName(0));
      Assert.Equal("Box", _symbolPointsPage.ReturnTextSymbolName(3));
      Assert.Equal("Box, Floor", _symbolPointsPage.ReturnTextSymbolName(4));
      Assert.Equal("Box, Outlet", _symbolPointsPage.ReturnTextSymbolName(5));
      Assert.Equal("Box, Wall", _symbolPointsPage.ReturnTextSymbolName(6));
    }

    [Then(@"the estimator validates the created company symbol point")]
    public void ThenTheEstimatorValidatesTheCreatedCompanySymbolPoint()
    {
      //validate on annotation side panel canvas point dropdown
      PointCoords[] singlePointCoords = { new(85, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(singlePointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointStyleSelectBox();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificRecordPointStyleSelectBox("_TestSymbolPoint");
      Assert.Equal("_TestSymbolPoint", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointStyleField());

      // return to settings and validate under Company Symbol Points tab
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _symbolPointsPage.ClickSymbolPointsLink();
      _waitHelper.PowerNap("large");
      Assert.True(_symbolPointsPage.IsSymbolPointEnabled());
      Assert.Equal("_TestSymbolPoint", _symbolPointsPage.ReturnTextSymbolName(0));
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator creates a new company symbol point")]
    public void WhenTheEstimatorCreatesANewCompanySymbolPoint()
    {
      PointCoords[] singlePointCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(singlePointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(singlePointCoords);
      _symbolPointsHelper.CreateCustomSymbolPointFromDrawing();
    }
  }
}
