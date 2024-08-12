using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CircleData;
using liveCount_e2e.TestData.RectangleData;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.NoteData;
using liveCount_e2e.TestData.PolygonData;
using liveCount_e2e.TestData.LinkedLength.MoveLinkedLength;
using liveCount_e2e.TestData.LengthData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.quantityTakeoff.Configs;
using System.Collections.Generic;
using Xunit;
using liveCount_e2e.TestData.AutoCount;
using MEP.automation.graphicalTakeoff.TestData;

namespace liveCount_e2e.Helper
{
  public class LC_AssertHelper
  {
    #region Private Variables

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public LC_AssertHelper
      (
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasToasterPage canvasToasterPage,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,

      WaitHelper waitHelper
      )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasToasterPage = canvasToasterPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void AnnotationDescriptionAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.annotationDescription, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationDescriptionField());
    }

    public void AnnotationTypeAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    public void AreaAssertHelper(AreaAnnotationData areaAnnotationData)
    {
      Assert.Equal(areaAnnotationData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(areaAnnotationData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    public void AssertTakeoffQuantitiesAreEqual(Dictionary<Quantity, decimal> expected, Dictionary<Quantity, decimal> actual)
    {
      Assert.Equal(expected.Count, actual.Count);
      foreach (var key in expected.Keys)
      {
        Assert.True(actual.ContainsKey(key));
        Assert.Equal(expected[key], actual[key]);
      }
    }

    public void AutoCountPrimaryResultsAssertHelper(AutoCountProperties autoCountProperties)
    {
      Assert.Equal(autoCountProperties.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
      Assert.Equal(autoCountProperties.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));
    }

    public void AutoCountSecondaryResultsAssertHelper(AutoCountProperties autoCountProperties)
    {
      Assert.Equal(autoCountProperties.secondaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(1));
      Assert.Equal(autoCountProperties.secondaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(1));
    }

    public void AutoRenamedDrawingsCanvasDrawingListAssertHelper(string[] expectedDrawingsNames)
    {
      Assert.Equal(expectedDrawingsNames, _canvasLeftHandNavigationToolbarPage.ReturnTextOfAllCanvasDrawingListDrawingName());
    }

    public void AutoRenamedDrawingsDropdownDrawingListAssertHelper(string[] expectedDrawingsNames)
    {
      Assert.Equal(expectedDrawingsNames, _canvasDrawingDropdownPage.ReturnTextOfAllDropdownDrawingList());
    }

    public void AutoRenamedDrawingsFromDrawingsPageAssertHelper(string[] expectedDrawingsNames)
    {
      Assert.Equal(expectedDrawingsNames, _drawingsHelper.ReturnTextActualDrawingNames());
    }

    public void CanvasAnnotationLinkStateHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
    }

    public void CanvasStylePropertiesAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonAnnotationData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(commonAnnotationData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(commonAnnotationData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(commonAnnotationData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(commonAnnotationData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
    }

    public void CanvasStylePropertiesAssertHelperNoLine(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonAnnotationData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(commonAnnotationData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(commonAnnotationData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(commonAnnotationData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
    }

    public void CanvasToasterAssertHelper(CanvasToasterMessages canvasToasterMessages)
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(canvasToasterMessages.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    public void CircleAssertHelper(CircleData circleData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(circleData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(circleData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    public void DimensionAssertHelper(DimensionData dimensionData, string expectedTotalLength)
    {
      // After an annotation group is updated (for example by being moved), properties in the side panel only update
      // after the update has successfully completed on the server. As such, here we wait until the expected length is
      // there (rather than reading it immediately, expecting it to already have the expected new value).
      _graphicalTakeoffAnnotationSidePanelPage.WaitForTotalLengthText(expectedTotalLength);

      Assert.Equal(dimensionData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(dimensionData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(dimensionData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(dimensionData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(dimensionData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(dimensionData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
    }

    public void FillOutlineAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(commonAnnotationData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
    }

    public void HighlighterAssertHelper(CommonAnnotationData commonAnnotationData, CommonAnnotationData type, string expectedHighlighterWidth, string transparency)
    {
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedHighlighterWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
    }

    public void LengthAnnotationAssertHelper(LengthData lengthData)
    {
      Assert.Equal(lengthData.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(lengthData.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(lengthData.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    public void ManualCountTotalCountAssertHelper(ManualCountData manualCountData)
    {
      Assert.Equal(manualCountData.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    public void MovedLinkedLengthAssertHelper(MoveLinkedLengthData moveLinkedLengthData)
    {
      Assert.Equal(moveLinkedLengthData.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    public void NoteAssertHelper(CommonAnnotationData commonAnnotationData, NoteData noteData)
    {
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(noteData.noteText, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteText());
      Assert.Equal(noteData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(noteData.fontStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteFontDropdown());
      Assert.Equal(noteData.fontSize, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteFontSizeDropdown());
      Assert.Equal(noteData.fontWeight, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteFontWeightDropdown());
      Assert.Equal(noteData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
    }

    public void PointPropertiesAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.pointStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointStyleField());
      Assert.Equal(commonAnnotationData.pointSize, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointSizeField());
    }

    public void PointTextAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.pointText, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointTextField());
      Assert.Equal(commonAnnotationData.pointTextColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointTextColorValue());
      Assert.Equal(commonAnnotationData.pointTextBackgroundColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointBackgroundColorValue());
    }

    public void PolygonAssertHelper(PolygonData polygonData)
    {
      Assert.Equal(polygonData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(polygonData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    public void RectangleAssertHelper(RectangleData rectangleData)
    {
      Assert.Equal(rectangleData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(rectangleData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    public void WorkspaceAssertHelper(CommonAnnotationData commonAnnotationData, CommonAnnotationData type, string expectedName, string expectedScale)
    {
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      Assert.Equal(expectedScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
    }
  }
}
