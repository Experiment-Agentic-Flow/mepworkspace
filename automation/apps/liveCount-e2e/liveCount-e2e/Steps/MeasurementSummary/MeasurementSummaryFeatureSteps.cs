using DocumentFormat.OpenXml.Wordprocessing;
using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Microsoft.Extensions.Options;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.MeasurementSummary
{
  [Binding]
  internal class MeasurementSummaryFeatureSteps
  {
    #region Private Variables

    private AreaHelper _areaHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasMeasurementSummaryHelper _canvasMeasurementSummaryHelper;
    private CanvasMeasurementSummaryPage _canvasMeasurementSummaryPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;
    private ManualCountHelper _manualCountHelper;
    private MeasurementSummaryHelper _measurementSummaryHelper;
    private PolygonWorkspaceHelper _polygonWorkspaceHelper;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private CanvasToasterMessages downloadMeasurementSummary = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[7];

    #endregion Data

    #region Constructor

    public MeasurementSummaryFeatureSteps
     (
     AreaHelper areaHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasMeasurementSummaryHelper canvasMeasurementSummaryHelper,
     CanvasMeasurementSummaryPage canvasMeasurementSummaryPage,
     CanvasSetupHelper canvasSetupHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     DrawingRenameHelper drawingRenameHelper,
     FileDownloadHelper downloadHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     JobsPage jobsPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LengthHelper lengthHelper,
     ManualCountHelper manualCountHelper,
     WaitHelper waitHelper,
     MeasurementSummaryHelper measurementSummaryHelper,
     ScenarioContext scenarioContext,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     RectangularWorkspaceHelper rectangularWorkspaceHelper,
     PolygonWorkspaceHelper polygonWorkspaceHelper,
     GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper
     )
    {
      _areaHelper = areaHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasMeasurementSummaryHelper = canvasMeasurementSummaryHelper;
      _canvasMeasurementSummaryPage = canvasMeasurementSummaryPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _lengthHelper = lengthHelper;
      _manualCountHelper = manualCountHelper;
      _waitHelper = waitHelper;
      _measurementSummaryHelper = measurementSummaryHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _rectangularWorkspaceHelper = rectangularWorkspaceHelper;
      _polygonWorkspaceHelper = polygonWorkspaceHelper;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _isMetric = scenarioContext.IsMetric();
    }

    #endregion Constructor

    #region Scenario: Download Measurement Summary

    [Then(@"the estimator finds annotation on drawing")]
    public void ThenTheEstimatorFindsAnnotationOnDrawing()
    {
      PointCoords[] deSelectCoords = { new(300, 300) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasMeasurementSummaryHelper.RightClickRowAndFindInDrawing(0);
      _waitHelper.PowerNap();
      Assert.Equal("Area", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    [Then(@"the estimator finds item in measurement summary")]
    public void ThenTheEstimatorFindsItemInMeasurementSummary()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 100, "findInMeasurementSummary");
      Assert.True(_canvasMeasurementSummaryPage.IsRowSelected(2));
    }

    [Then(@"the estimator validates the excel file contents")]
    public void ThenTheEstimatorValidatesTheExcelFileContents()
    {
      _measurementSummaryHelper.ValidateExcelFileContents();
    }

    [Then(@"the estimator validates the measurement summary is downloaded")]
    public void ThenTheEstimatorValidatesTheMeasurementSummaryIsDownloaded()
    {
      _measurementSummaryHelper.ValidateMeasurementSummaryIsDownloaded();
    }

    [When(@"the estimator downloads the measurement summary with annotations")]
    public void WhenTheEstimatorDownloadsTheMeasurementSummaryWithAnnotations()
    {
      PointCoords[] xyLengthCoords = { new(85, 85), new(200, 200) };
      PointCoords[] xyCountCoords = { new(100, 100), new(200, 100), new PointCoords(300, 100) };
      PointCoords[] selectCountCoords = { new(300, 100) };
      PointCoords[] deSelectCoords = { new(300, 300) };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      // draw linked length with item description
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyLengthCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _debugToolsSidePanelHelper.UpdateTakeoffItemDescription("ItemDescription");
      _waitHelper.PowerNap("large");
      // draw unlinked count with Annotation Description
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(xyCountCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCountCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("LCN_QA");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _waitHelper.PowerNap("large");
      // draw unlinked area
      _areaHelper.DrawUnlinkedArea();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryToolbarButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryDownloadButton();
    }

    #endregion Scenario: Download Measurement Summary

    #region Length : Add to Run - InApp Measurement Summary

    [Then(@"the estimator validates the quantities increased by add to run")]
    public void ThenTheEstimatorValidatesTheQuantitiesIncreasedByAddToRun()
    {
      var options = new MeasurementSummaryOptions { IncludeCount = true, IncludeLength = true, IncludeUOM = true };
      _waitHelper.PowerNap("large");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "20.32";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "12.80";
        expectedUOM = "Feet";
      }
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 0,
          options: options,
          expectedCount: "5",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator performs an add to run on the unlinked length")]
    public void WhenTheEstimatorPerformsAnAddToRunOnTheUnlinkedLength()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(325, 85) };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    #endregion Length : Add to Run - InApp Measurement Summary

    #region Length : Moved Point - InApp Measurement Summary

    [Then(@"the estimator validates the quantities of the run with moved point")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheRunWithMovedPoint()
    {
      var options = new MeasurementSummaryOptions { IncludeCount = true, IncludeLength = true, IncludeUOM = true };
      PointCoords[] deSelectCoords = { new(200, 200) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _waitHelper.PowerNap("large");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "26.73";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "16.84";
        expectedUOM = "Feet";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 0,
          options: options,
          expectedCount: "5",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator moves a point in the unlinked length run")]
    public void WhenTheEstimatorMovesAPointInTheUnlinkedLengthRun()
    {
      RectangleCoords moveStartEndCoords = new(325, 85, 400, 100);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    #endregion Length : Moved Point - InApp Measurement Summary

    #region Length : Basic Unlinked Length - InApp Measurement Summary

    [Then(@"the estimator validates the unlinked length in the measurement summary")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthInTheMeasurementSummary()
    {
      PointCoords[] xyLengthCoords = { new(85, 85), new(200, 200) };
      PointCoords[] deSelectCoords = { new(600, 600) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryToolbarButton();
      _waitHelper.PowerNap("large");

      var options = new MeasurementSummaryOptions
      {
        IncludeLayer = true,
        IncludeDrawingName = true,
        IncludeAnnotationDescription = true,
        IncludeAnnotationType = true,
        IncludeArea = true,
        IncludeCount = true,
        IncludeLength = true,
        IncludeUOM = true,
        IncludeUserName = true
      };

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "13.97";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "8.80";
        expectedUOM = "Feet";
      }

      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedLayer: "Default",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "LCN_QA",
          expectedAnnotationType: "Length",
          expectedArea: "",
          expectedCount: "4",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM,
          expectedUserName: expectedEmails
      );
    }

    #endregion Length : Basic Unlinked Length - InApp Measurement Summary

    #region Length : Adders - InApp Measurement Summary

    [Then(@"the estimator validates the quantities of the run with adders")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheRunWithAdders()
    {
      var options = new MeasurementSummaryOptions { IncludeCount = true, IncludeLength = true, IncludeUOM = true };
      _waitHelper.PowerNap("large");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "109.38";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "94.79";
        expectedUOM = "Feet";
      }
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 1,
          options: options,
          expectedCount: "6",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM

        );
    }

    [When(@"the estimator draws an unlinked with adders")]
    public void WhenTheEstimatorDrawsAnUnlinkedWithAdders()
    {
      //PointCoords[] addersDrawCoords1 = { new(85, 150), new(150, 150) };
      //PointCoords[] addersDrawCoords2 = { new(250, 150), new(325, 150) };
      //PointCoords[] addersDrawCoords3 = { new(425, 150), new(525, 150) };

      PointCoords[] DrawCoords1 = { new(85, 150), new(150, 150) };
      PointCoords[] DrawCoords2 = { new(250, 150) };
      PointCoords[] DrawCoords3 = { new(350, 150) };
      PointCoords[] DrawCoords4 = { new(450, 150) };
      PointCoords[] DrawCoords5 = { new(550, 150) };

      _lengthHelper.SetVerticalTakeoffMode("adders");
      _lengthHelper.DrawUnlinkedLengthWithMultipleAdders(DrawCoords1, DrawCoords2, DrawCoords3, DrawCoords4, DrawCoords5);
    }

    #endregion Length : Adders - InApp Measurement Summary

    #region Length : Elevation - InApp Measurement Summary

    [Then(@"the estimator validates the quantities of the run with elevation")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheRunWithElevation()
    {
      var options = new MeasurementSummaryOptions { IncludeCount = true, IncludeLength = true, IncludeUOM = true };
      _waitHelper.PowerNap("large");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "62.26";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "48.46";
        expectedUOM = "Feet";
      }
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 2,
          options: options,
          expectedCount: "8",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator draws an unlinked with elevation")]
    public void WhenTheEstimatorDrawsAnUnlinkedWithElevation()
    {
      PointCoords[] addersDrawCoords1 = { new(85, 200), new(150, 200) };
      PointCoords[] addersDrawCoords2 = { new(250, 200), new(325, 200) };
      PointCoords[] addersDrawCoords3 = { new(425, 200), new(525, 200) };
      _lengthHelper.SetVerticalTakeoffMode("elevation");
      _lengthHelper.DrawUnlinkedLengthWithElevationChange("elevation", addersDrawCoords1, addersDrawCoords2, addersDrawCoords3);
    }

    #endregion Length : Elevation - InApp Measurement Summary

    #region Length : Add Point - InApp Measurement Summary

    [Then(@"the estimator validates the quantities of the run with added point")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheRunWithAddedPoint()
    {
      var options = new MeasurementSummaryOptions { IncludeCount = true, IncludeLength = true, IncludeUOM = true };
      _waitHelper.PowerNap("large");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "109.38";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "94.79";
        expectedUOM = "Feet";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 0,
          options: options,
          expectedCount: "6",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator inserts a point in the unlinked length run")]
    public void WhenTheEstimatorInsertsAPointInTheUnlinkedLengthRun()
    {
      PointCoords[] deselectLengthCoords = { new(200, 200) };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addPoint");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(deselectLengthCoords);
    }

    #endregion Length : Add Point - InApp Measurement Summary

    #region Length : Delete Point - InApp Measurement Summary

    [Then(@"the estimator validates the quantities of the run with deleted point")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheRunWithDeletedPoint()
    {
      var options = new MeasurementSummaryOptions { IncludeCount = true, IncludeLength = true, IncludeUOM = true };
      _waitHelper.PowerNap("xlarge");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "13.96";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "8.81";
        expectedUOM = "Feet";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 1,
          options: options,
          expectedCount: "5",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator deletes a point in the unlinked length run")]
    public void WhenTheEstimatorDeletesAPointInTheUnlinkedLengthRun()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(400, 100, "delete");
    }

    #endregion Length : Delete Point - InApp Measurement Summary

    #region Length : Update Item Description - InApp Measurement Summary

    [Then(@"the estimator validates the updated annotation description for the unlinked length")]
    public void ThenTheEstimatorValidatesTheUpdatedAnnotationDescriptionForTheUnlinkedLength()
    {
      var options = new MeasurementSummaryOptions { IncludeAnnotationDescription = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 1,
          options: options,
          expectedAnnotationDescription: "LCN_QA Annotation Description"
      );
    }

    [When(@"the estimator updates the annotation description for the unlinked length")]
    public void WhenTheEstimatorUpdatesTheAnnotationDescriptionForTheUnlinkedLength()
    {
      PointCoords[] selectLengthCoords = { new(85, 85) };
      PointCoords[] deSelectLengthCoords = { new(200, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription(" Annotation Description");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
    }

    #endregion Length : Update Item Description - InApp Measurement Summary

    #region Length : Linked Length Custom layer - InApp Measurement Summary

    [Then(@"the estimator validates linked length in the measuremement summary")]
    public void ThenTheEstimatorValidatesLinkedLengthInTheMeasuremementSummary()
    {
      var options = new MeasurementSummaryOptions { GetAll = true };
      _waitHelper.PowerNap("xlarge");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "28.79";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "18.13";
        expectedUOM = "Feet";
      }

      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 3,
          options: options,
          expectedLayer: "LCN Auto Layer",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "",
          expectedAnnotationType: "Length",
          expectedArea: "",
          expectedCount: "4",
          expectedIsLinked: "Yes",
          expectedItemDescription: "",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM,
          expectedUserName: expectedEmails
      );
    }

    [When(@"the estimator draws a linked length with item description on custom layer")]
    public void WhenTheEstimatorDrawsALinkedLengthWithItemDescriptionOnCustomLayer()
    {
      PointCoords[] xyLengthCoords = { new(85, 250), new(150, 250), new(325, 250), new(425, 250) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyLengthCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    #endregion Length : Linked Length Custom layer - InApp Measurement Summary

    #region Length : Update Layer Linked Length - InApp Measurement Summary

    [Then(@"the estimator validates linked length layer in the measuremement summary")]
    public void ThenTheEstimatorValidatesLinkedLengthLayerInTheMeasuremementSummary()
    {
      var options = new MeasurementSummaryOptions { IncludeLayer = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 3,
          options: options,
          expectedLayer: "Default"
        );
    }

    [When(@"the estimator updates the layer for the linked length")]
    public void WhenTheEstimatorUpdatesTheLayerForTheLinkedLength()
    {
      PointCoords[] selectCoords = { new(425, 250) };
      PointCoords[] deSelectAnnotation = { new(425, 300) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAnnotation);
    }

    #endregion Length : Update Layer Linked Length - InApp Measurement Summary

    #region Length : Update Drawing Name - InApp Measurement Summary

    [Then(@"the estimator validates drawing name in the measuremement summary")]
    public void ThenTheEstimatorValidatesDrawingNameInTheMeasuremementSummary()
    {
      var options = new MeasurementSummaryOptions { IncludeDrawingName = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 0,
          options: options,
          expectedDrawingName: "LcE2e Renamed"
        );
    }

    [When(@"the estimator updates the drawing name")]
    public void WhenTheEstimatorUpdatesTheDrawingName()
    {
      _drawingRenameHelper.ManualRenameActiveDrawingCanvas("LcE2e Renamed");
    }

    #endregion Length : Update Drawing Name - InApp Measurement Summary

    #region Length : Split Linked Length - InApp Measurement Summary

    [Then(@"the estimator validates the linked and unlinked runs")]
    public void ThenTheEstimatorValidatesTheLinkedAndUnlinkedRuns()
    {
      var options = new MeasurementSummaryOptions { IncludeLength = true, IncludeCount = true, IncludeIsLinked = true, IncludeUOM = true };
      _waitHelper.PowerNap("xlarge");

      string expectedLength1;
      string expectedLength2;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength1 = "14.82";
        expectedLength2 = "12.27";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength1 = "9.33";
        expectedLength2 = "7.74";
        expectedUOM = "Feet";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 3,
          options: options,
          expectedLength: expectedLength1,
          expectedCount: "3",
          expectedIsLinked: "Yes",
          expectedUOM: expectedUOM
        );
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 4,
          options: options,
          expectedLength: expectedLength2,
          expectedCount: "3",
          expectedIsLinked: "No",
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator splits the linked length")]
    public void WhenTheEstimatorSplitsTheLinkedLength()
    {
      PointCoords[] xyLengthCoords = { new(85, 250), new(150, 250), new(325, 250), new(425, 250) };
      PointCoords[] selectCoords = { new(425, 250) };
      PointCoords[] deSelectAnnotation = { new(425, 300) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 250, "split");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAnnotation);
    }

    #endregion Length : Split Linked Length - InApp Measurement Summary

    #region Length : Merge Linked Length - InApp Measurement Summary

    [Then(@"the estimator validates the quantities of the merged run")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheMergedRun()
    {
      var options = new MeasurementSummaryOptions { IncludeLength = true, IncludeCount = true, IncludeIsLinked = true, IncludeUOM = true };
      _waitHelper.PowerNap("large");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "28.78";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "18.14";
        expectedUOM = "Feet";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 3,
          options: options,
          expectedLength: expectedLength,
          expectedCount: "8",
          expectedIsLinked: "Yes",
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator merges a linked and linked run")]
    public void WhenTheEstimatorMergesALinkedAndLinkedRun()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] selectCoordsSource = { new(425, 250) };
      PointCoords[] deSelectAnnotation = { new(425, 300) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoordsSource);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(425, 250, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasMeasurementSummaryPage.ClickSortAscendingCountColumn();
      _waitHelper.PowerNap("medium");
      _canvasMeasurementSummaryPage.ClickSortAscendingLengthColumn();
      _waitHelper.PowerNap("medium");
      _canvasMeasurementSummaryPage.ClickSortAscendingLinkedAnnotationColumn();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAnnotation);
    }

    #endregion Length : Merge Linked Length - InApp Measurement Summary

    #region Length : Link an unlinked length - InApp Measurement Summary

    [Then(@"the estimator validates the link status of the length run")]
    public void ThenTheEstimatorValidatesTheLinkStatusOfTheLengthRun()
    {
      var options = new MeasurementSummaryOptions { IncludeLength = true, IncludeCount = true, IncludeIsLinked = true, IncludeUOM = true };
      _waitHelper.PowerNap("large");

      string expectedLength;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "109.38";
        expectedUOM = "Meter";
      }
      else
      {
        expectedLength = "94.79";
        expectedUOM = "Feet";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 2,
          options: options,
          expectedLength: expectedLength,
          expectedCount: "6",
          expectedIsLinked: "Yes",
          expectedUOM: expectedUOM
        );
    }

    [When(@"the estimator links an unlinked annotation")]
    public void WhenTheEstimatorLinksAnUnlinkedAnnotation()
    {
      PointCoords[] selectCoords = { new(85, 150) };
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Length", selectCoords);
    }

    #endregion Length : Link an unlinked length - InApp Measurement Summary

    #region Length : Update Drawing Scale on Canvas for Length

    [Then(@"the estimator validates the updated quantities in the measurement summary")]
    public void ThenTheEstimatorValidatesTheUpdatedQuantitiesInTheMeasurementSummary()
    {
      var options = new MeasurementSummaryOptions { IncludeLength = true };
      _waitHelper.PowerNap("large");

      string expectedLength1;
      string expectedLength2;
      string expectedLength3;
      string expectedLength4;

      if (_isMetric)
      {
        expectedLength1 = "30.59";
        expectedLength2 = "1.84";
        expectedLength3 = "75.91";
        expectedLength4 = "4.32";
      }
      else
      {
        expectedLength1 = "40.64";
        expectedLength2 = "5.16";
        expectedLength3 = "86.53";
        expectedLength4 = "12.09";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(rowIndex: 0, options: options, expectedLength: expectedLength1);
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(rowIndex: 1, options: options, expectedLength: expectedLength2);
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(rowIndex: 2, options: options, expectedLength: expectedLength3);
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(rowIndex: 3, options: options, expectedLength: expectedLength4);
    }

    [When(@"the estimator updates the scale on canvas")]
    public void WhenTheEstimatorUpdatesTheScaleOnCanvas()
    {
      var updatedScale = "3/16\" = 1'";

      if (_isMetric)
      {
        updatedScale = "1 : 75";
      }
      _canvasSetupHelper.SetScale(updatedScale, "canvas");
    }

    #endregion Length : Update Drawing Scale on Canvas for Length

    #region Length : Draw unlinked length in rectangular workspace

    [Then(@"the estimator validates the workspace name in the mesaurement summary for the unlinked length")]
    public void ThenTheEstimatorValidatesTheWorkspaceNameInTheMesaurementSummaryForTheUnlinkedLength()
    {
      var options = new MeasurementSummaryOptions { IncludeWorkspace = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 2,
          options: options,
          expectedWorkspace: "Workspace 1"
        );
    }

    [When(@"the estimator draws an unlinked length annotation in a rectangular workspace")]
    public void WhenTheEstimatorDrawsAnUnlinkedLengthAnnotationInARectangularWorkspace()
    {
      RectangleCoords drawWSCoords = new(650, 85, 1250, 305);
      PointCoords[] lengthCoords = { new(700, 200), new(1100, 200) };
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default");
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", lengthCoords);
    }

    #endregion Length : Draw unlinked length in rectangular workspace

    #region Area : Draw an unlinked area with annotation description

    [Then(@"the estimator validates the unlinked area in the measurement summary")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaInTheMeasurementSummary()
    {
      PointCoords[] deSelectCoords = { new(600, 600) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryToolbarButton();
      _waitHelper.PowerNap("large");

      var options = new MeasurementSummaryOptions
      {
        IncludeLayer = true,
        IncludeDrawingName = true,
        IncludeAnnotationDescription = true,
        IncludeAnnotationType = true,
        IncludeArea = true,
        IncludeCount = true,
        IncludeLength = true,
        IncludeUOM = true,
        IncludeUserName = true
      };

      string expectedLength; ;
      string expectedArea;
      string expectedUOM;
      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      if (_isMetric)
      {
        expectedLength = "47.41";
        expectedArea = "136.02";
        expectedUOM = "Meter²";
      }
      else
      {
        expectedLength = "29.87";
        expectedArea = "53.97";
        expectedUOM = "Feet²";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedLayer: "Default",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "LCN_QA",
          expectedAnnotationType: "Area",
          expectedArea: expectedArea,
          expectedCount: "",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM,
          expectedUserName: expectedEmails
      );
    }

    [When(@"the estimator draws an unlinked area with annotation description")]
    public void WhenTheEstimatorDrawsAnUnlinkedAreaWithAnnotationDescription()
    {
      PointCoords[] selectCoords = { new(100, 100) };
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _areaHelper.DrawUnlinkedArea();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("LCN_QA");
    }

    #endregion Area : Draw an unlinked area with annotation description

    #region Area : Update the annotation description for the unlinked area

    [Then(@"the estimator validates the updated annotation description for the unlinked area")]
    public void ThenTheEstimatorValidatesTheUpdatedAnnotationDescriptionForTheUnlinkedArea()
    {
      var options = new MeasurementSummaryOptions { IncludeAnnotationDescription = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedAnnotationDescription: "LCN_QA Annotation Description");
    }

    [When(@"the estimator updates the annotation description for the unlinked area")]
    public void WhenTheEstimatorUpdatesTheAnnotationDescriptionForTheUnlinkedArea()
    {
      PointCoords[] selectCoords = { new(100, 100) };
      PointCoords[] deSelectCoords = { new(200, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription(" Annotation Description");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    #endregion Area : Update the annotation description for the unlinked area

    #region Area : Resize the Area Annotation

    [Then(@"the estimator validates the quantities of resized unlinked area")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfResizedUnlinkedArea()
    {
      PointCoords[] deSelectCoords = { new(500, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _waitHelper.PowerNap("large");

      var options = new MeasurementSummaryOptions
      {
        IncludeArea = true,
        IncludeLength = true,
      };
      string expectedLength; ;
      string expectedArea;

      if (_isMetric)
      {
        expectedLength = "62.47";
        expectedArea = "215.77";
      }
      else
      {
        expectedLength = "39.35";
        expectedArea = "85.62";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedArea: expectedArea,
          expectedLength: expectedLength
      );
    }

    [When(@"the estimator resizes the unlinked area")]
    public void WhenTheEstimatorResizesTheUnlinkedArea()
    {
      RectangleCoords moveStartEndCoords = new(200, 250, 300, 300);

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    #endregion Area : Resize the Area Annotation

    #region Area : Draw linked area on custom layer

    [Then(@"the estimator validates linked area in the measuremement summary")]
    public void ThenTheEstimatorValidatesLinkedAreaInTheMeasuremementSummary()
    {
      PointCoords[] deSelectCoords = { new(75, 75) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);

      var options = new MeasurementSummaryOptions { GetAll = true };
      _waitHelper.PowerNap("xlarge");

      string expectedLength; ;
      string expectedArea;
      string expectedUOM;

      if (_isMetric)
      {
        expectedLength = "42.92";
        expectedArea = "103.49";
        expectedUOM = "Meter²";
      }
      else
      {
        expectedLength = "27.03";
        expectedArea = "41.07";
        expectedUOM = "Feet²";
      }

      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 1,
          options: options,
          expectedLayer: "LCN Auto Layer",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "",
          expectedAnnotationType: "Area",
          expectedArea: expectedArea,
          expectedCount: "",
          expectedIsLinked: "Yes",
          expectedItemDescription: "ItemDescription",
          expectedLength: expectedLength,
          expectedUOM: expectedUOM,
          expectedUserName: expectedEmails
      );
    }

    [When(@"the estimator draws a linked area with item description on custom layer")]
    public void WhenTheEstimatorDrawsALinkedAreaWithItemDescriptionOnCustomLayer()
    {
      PointCoords[] xyCoords = { new(350, 85), new(450, 85), new(450, 250), new(375, 250) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _debugToolsSidePanelHelper.UpdateTakeoffItemDescription("ItemDescription");
    }

    #endregion Area : Draw linked area on custom layer

    #region Area : Update Layer Linked Area - InApp Measurement Summary

    [Then(@"the estimator validates linked area layer in the measuremement summary")]
    public void ThenTheEstimatorValidatesLinkedAreaLayerInTheMeasuremementSummary()
    {
      var options = new MeasurementSummaryOptions { IncludeLayer = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 1,
          options: options,
          expectedLayer: "Default"
        );
    }

    [When(@"the estimator updates the layer for the linked area")]
    public void WhenTheEstimatorUpdatesTheLayerForTheLinkedArea()
    {
      PointCoords[] selectCoords = { new(400, 150) };
      PointCoords[] deSelectAnnotation = { new(75, 75) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAnnotation);
    }

    #endregion Area : Update Layer Linked Area - InApp Measurement Summary

    #region Area : Link an unlinked area - InApp Measurement Summary

    [Then(@"the estimator validates the link status of the area run")]
    public void ThenTheEstimatorValidatesTheLinkStatusOfTheAreaRun()
    {
      var options = new MeasurementSummaryOptions { IncludeLength = true, IncludeArea = true, IncludeIsLinked = true };
      _waitHelper.PowerNap("large");

      string expectedArea;
      string expectedLength;

      if (_isMetric)
      {
        expectedLength = "62.47";
        expectedArea = "215.77";
      }
      else
      {
        expectedLength = "39.35";
        expectedArea = "85.62";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 0,
          options: options,
          expectedArea: expectedArea,
          expectedLength: expectedLength,
          expectedIsLinked: "Yes"
        );
    }

    [When(@"the estimator links an unlinked area annotation")]
    public void WhenTheEstimatorLinksAnUnlinkedAreaAnnotation()
    {
      PointCoords[] selectCoords = { new(100, 100) };
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Area", selectCoords);
    }

    #endregion Area : Link an unlinked area - InApp Measurement Summary

    #region Area : Update Drawing Scale - InApp Measurement Summary

    [Then(@"the estimator validates the updated area quantities in the measurement summary")]
    public void ThenTheEstimatorValidatesTheUpdatedAreaQuantitiesInTheMeasurementSummary()
    {
      var options = new MeasurementSummaryOptions { IncludeLength = true, IncludeArea = true };
      _waitHelper.PowerNap("large");

      string expectedLength1;
      string expectedLength2;
      string expectedArea1;
      string expectedArea2;

      if (_isMetric)
      {
        expectedLength1 = "9.37";
        expectedLength2 = "6.44";
        expectedArea1 = "4.85";
        expectedArea2 = "2.33";
      }
      else
      {
        expectedLength1 = "26.23";
        expectedLength2 = "18.02";
        expectedArea1 = "38.05";
        expectedArea2 = "18.25";
      }

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(rowIndex: 0, options: options, expectedLength: expectedLength1, expectedArea: expectedArea1);
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(rowIndex: 1, options: options, expectedLength: expectedLength2, expectedArea: expectedArea2);
    }

    #endregion Area : Update Drawing Scale - InApp Measurement Summary

    #region Area : Draw an unlinked area in a polygon workspace

    [Then(@"the estimator validates the workspace name in the mesaurement summary for the unlinked area")]
    public void ThenTheEstimatorValidatesTheWorkspaceNameInTheMesaurementSummaryForTheUnlinkedArea()
    {
      var options = new MeasurementSummaryOptions { IncludeWorkspace = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 2,
          options: options,
          expectedWorkspace: "Polygon Workspace 1"
        );
    }

    [When(@"the estimator draws an unlinked area annotation in a polygon workspace")]
    public void WhenTheEstimatorDrawsAnUnlinkedAreaAnnotationInAPolygonWorkspace()
    {
      PointCoords[] polyWSDraw = { new(550, 85), new(1000, 85), new(1000, 350), new(550, 350) };
      PointCoords[] areaDraw = { new(650, 150), new(850, 150), new(750, 250) };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("PolygonWorkspace", polyWSDraw);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(775, 200, "commit");
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedArea", areaDraw);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    #endregion Area : Draw an unlinked area in a polygon workspace

    #region Count : Draw an unlinked count with annotation description

    [Then(@"the estimator validates the unlinked manual count in the measurement summary")]
    public void ThenTheEstimatorValidatesTheUnlinkedManualCountInTheMeasurementSummary()
    {
      PointCoords[] deSelectCoords = { new(600, 600) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _graphicalTakeoffAnnotationPage.ClickMeasurementSummaryToolbarButton();
      _waitHelper.PowerNap("large");

      var options = new MeasurementSummaryOptions
      {
        IncludeLayer = true,
        IncludeDrawingName = true,
        IncludeAnnotationDescription = true,
        IncludeAnnotationType = true,
        IncludeCount = true,
        IncludeUserName = true
      };

      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedLayer: "Default",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "LCN_QA",
          expectedAnnotationType: "Count",
          expectedCount: "5",
          expectedUserName: expectedEmails
      );
    }

    [When(@"the estimator draws an unlinked manual count with annotation description")]
    public void WhenTheEstimatorDrawsAnUnlinkedManualCountWithAnnotationDescription()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] xyPointCoords = { new(85, 85), new(150, 85), new(200, 85), new(250, 85), new(325, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("LCN_QA");
    }

    #endregion Count : Draw an unlinked count with annotation description

    #region Count : Add to Run - InApp Measurement Summary

    [Then(@"the estimator validates the manual count quantities increased by add to run")]
    public void ThenTheEstimatorValidatesTheManualCountQuantitiesIncreasedByAddToRun()
    {
      var options = new MeasurementSummaryOptions
      {
        IncludeLayer = true,
        IncludeDrawingName = true,
        IncludeAnnotationDescription = true,
        IncludeAnnotationType = true,
        IncludeCount = true,
        IncludeUserName = true
      };

      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedLayer: "Default",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "LCN_QA",
          expectedAnnotationType: "Count",
          expectedCount: "6",
          expectedUserName: expectedEmails
      );
    }

    [When(@"the estimator performs an add to run on the unlinked manual count")]
    public void WhenTheEstimatorPerformsAnAddToRunOnTheUnlinkedManualCount()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(400, 85) };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    #endregion Count : Add to Run - InApp Measurement Summary

    #region Count - Delete Point - InApp Measurement Summary

    [Then(@"the estimator validates the quantities of the group with deleted point")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheGroupWithDeletedPoint()
    {
      _waitHelper.PowerNap("large");
      var options = new MeasurementSummaryOptions
      {
        IncludeLayer = true,
        IncludeDrawingName = true,
        IncludeAnnotationDescription = true,
        IncludeAnnotationType = true,
        IncludeCount = true,
        IncludeUserName = true
      };

      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedLayer: "Default",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "LCN_QA",
          expectedAnnotationType: "Count",
          expectedCount: "5",
          expectedUserName: expectedEmails
      );
    }

    [When(@"the estimator deletes a point in the unlinked point group")]
    public void WhenTheEstimatorDeletesAPointInTheUnlinkedPointGroup()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(400, 85, "delete");
    }

    #endregion Count - Delete Point - InApp Measurement Summary

    #region Count : Update Annotation Description

    [Then(@"the estimator validates the updated annotation description for the unlinked point group")]
    public void ThenTheEstimatorValidatesTheUpdatedAnnotationDescriptionForTheUnlinkedPointGroup()
    {
      var options = new MeasurementSummaryOptions { IncludeAnnotationDescription = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedAnnotationDescription: "LCN_QA Annotation Description"
          );
    }

    [When(@"the estimator updates the annotation description for the unlinked point group")]
    public void WhenTheEstimatorUpdatesTheAnnotationDescriptionForTheUnlinkedPointGroup()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deSelectCoords = { new(200, 225) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription(" Annotation Description");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    #endregion Count : Update Annotation Description

    #region Count : Draw linked count on custom layer

    [Then(@"the estimator validates linked point group in the measuremement summary")]
    public void ThenTheEstimatorValidatesLinkedPointGroupInTheMeasuremementSummary()
    {
      var options = new MeasurementSummaryOptions { GetAll = true };
      _waitHelper.PowerNap("xlarge");

      string[] expectedEmails = new string[]
      {
        "lcselenium@trimbleautomation.com trimbleautomation.com",
        "lcperformance@trimbleautomation.com trimbleautomation.com",
        "danielboariu_selenium@trimbleautomation.com trimbleautomation.com" ,
        "ryankamp_selenium@trimbleautomation.com trimbleautomation.com"
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 1,
          options: options,
          expectedLayer: "LCN Auto Layer",
          expectedDrawingName: "AutoCountDrawing1",
          expectedAnnotationDescription: "",
          expectedAnnotationType: "Count",
          expectedArea: "",
          expectedCount: "4",
          expectedIsLinked: "Yes",
          expectedItemDescription: "",
          expectedLength: "",
          expectedUOM: "Ea",
          expectedUserName: expectedEmails
          );
    }

    [When(@"the estimator draws a linked point group with item description on custom layer")]
    public void WhenTheEstimatorDrawsALinkedPointGroupWithItemDescriptionOnCustomLayer()
    {
      PointCoords[] xyLengthCoords = { new(85, 250), new(150, 250), new(325, 250), new(425, 250) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyLengthCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    #endregion Count : Draw linked count on custom layer

    #region Count : Update Layer Linked Count - InApp Measurement Summary

    [Then(@"the estimator validates linked point group layer in the measuremement summary")]
    public void ThenTheEstimatorValidatesLinkedPointGroupLayerInTheMeasuremementSummary()
    {
      var options = new MeasurementSummaryOptions { IncludeLayer = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 1,
          options: options,
          expectedLayer: "Default"
        );
    }

    [When(@"the estimator updates the layer for the linked point group")]
    public void WhenTheEstimatorUpdatesTheLayerForTheLinkedPointGroup()
    {
      PointCoords[] selectCoords = { new(85, 250) };
      PointCoords[] deSelectAnnotation = { new(75, 75) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectAnnotation);
    }

    #endregion Count : Update Layer Linked Count - InApp Measurement Summary

    #region Count : Split point group

    [Then(@"the estimator validates the linked and unlinked groups")]
    public void ThenTheEstimatorValidatesTheLinkedAndUnlinkedGroups()
    {
      PointCoords[] ManualCountPointGroup1 = { new(85, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(ManualCountPointGroup1);

      var options = new MeasurementSummaryOptions
      {
        IncludeCount = true,
        IncludeIsLinked = true
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 1,
          options: options,
          expectedCount: "1",
          expectedIsLinked: "Yes"
      );

      PointCoords[] ManualCountPointGroup2 = { new(425, 250) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(ManualCountPointGroup1);
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
         rowIndex: 2,
         options: options,
         expectedCount: "3",
         expectedIsLinked: "No"
      );
    }

    [When(@"the estimator splits the point group")]
    public void WhenTheEstimatorSplitsThePointGroup()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 250, "split");
      _waitHelper.PowerNap("large");
    }

    #endregion Count : Split point group

    #region Count : Merge point group

    [Then(@"the estimator validates the quantities of the merged groups")]
    public void ThenTheEstimatorValidatesTheQuantitiesOfTheMergedGroups()
    {
      var options = new MeasurementSummaryOptions
      {
        IncludeCount = true,
        IncludeIsLinked = true
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 1,
          options: options,
          expectedCount: "4",
          expectedIsLinked: "Yes"
      );
    }

    [When(@"the estimator merges a linked and unlinked linked point group")]
    public void WhenTheEstimatorMergesALinkedAndUnlinkedLinkedPointGroup()
    {
      PointCoords[] mergeCoords = { new(425, 250) };
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 250, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeCoords);
      _waitHelper.PowerNap("large");
    }

    #endregion Count : Merge point group

    #region Count : Link an unlinked point group

    [Then(@"the estimator validates the link status of the point group")]
    public void ThenTheEstimatorValidatesTheLinkStatusOfThePointGroup()
    {
      _waitHelper.PowerNap("large");
      var options = new MeasurementSummaryOptions
      {
        IncludeCount = true,
        IncludeIsLinked = true
      };

      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary(
          rowIndex: 0,
          options: options,
          expectedCount: "5",
          expectedIsLinked: "Yes"
      );
    }

    [When(@"the estimator links an unlinked point group")]
    public void WhenTheEstimatorLinksAnUnlinkedPointGroup()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Count", selectCoords);
    }

    #endregion Count : Link an unlinked point group

    #region Count : Draw unlinked count in rectangular workspace

    [Then(@"the estimator validates the workspace name in the mesaurement summary for the unlinked count")]
    public void ThenTheEstimatorValidatesTheWorkspaceNameInTheMesaurementSummaryForTheUnlinkedCount()
    {
      var options = new MeasurementSummaryOptions { IncludeWorkspace = true };
      _waitHelper.PowerNap("xlarge");
      _canvasMeasurementSummaryHelper.ValidateAnnotationInMeasurementSummary
        (
          rowIndex: 2,
          options: options,
          expectedWorkspace: "Workspace 1"
        );
    }

    [When(@"the estimator draws an unlinked count annotation in a rectangular workspace")]
    public void WhenTheEstimatorDrawsAnUnlinkedCountAnnotationInARectangularWorkspace()
    {
      RectangleCoords drawWSCoords = new(650, 85, 1250, 305);
      PointCoords[] countCoords = { new(700, 200), new(1100, 200) };
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(countCoords);
    }

    #endregion Count : Draw unlinked count in rectangular workspace
  }
}
