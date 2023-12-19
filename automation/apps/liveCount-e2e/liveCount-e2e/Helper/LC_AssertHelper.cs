using liveCount_e2e.TestData.Circle;
using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.LinkedArea;
using liveCount_e2e.TestData.UnlinkedArea;
using MEP.automation.graphicalTakeoff.Pages;
using Xunit;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.quantityTakeoff.Configs;
using System.Collections.Generic;
using liveCount_e2e.TestData.LinkedLength.MoveLinkedLength;
using MEP.automation.core.Helpers;

namespace liveCount_e2e.Helper
{
  public class LC_AssertHelper
  {
    #region Private Variables

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public LC_AssertHelper
      (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      DrawingsHelper drawingsHelper,
      WaitHelper waitHelper
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _drawingsHelper = drawingsHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void AssertTakeoffQuantitiesAreEqual(Dictionary<Quantity, decimal> expected, Dictionary<Quantity, decimal> actual)
    {
      Assert.Equal(expected.Count, actual.Count);
      foreach (var key in expected.Keys)
      {
        Assert.True(actual.ContainsKey(key));
        Assert.Equal(expected[key], actual[key]);
      }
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

    public void CircleAssertHelper(CircleAreaPerimeter scaleChangeData)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(scaleChangeData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(scaleChangeData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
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

    public void LinkedAreaAssertHelper(LinkedAreaData linkedAreaData, string area = null, string movedAnnotationArea = null, string perimeter = null, string movedAnnotationPerimeter = null)
    {
      Assert.Equal(linkedAreaData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(linkedAreaData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(linkedAreaData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(linkedAreaData.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(linkedAreaData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(linkedAreaData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(linkedAreaData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(linkedAreaData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(linkedAreaData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());

      if (!string.IsNullOrWhiteSpace(area))
      {
        Assert.Equal(area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      }
      if (!string.IsNullOrWhiteSpace(movedAnnotationArea))
      {
        Assert.Equal(movedAnnotationArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      }
      if (!string.IsNullOrWhiteSpace(perimeter))
      {
        Assert.Equal(perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      }
      if (!string.IsNullOrWhiteSpace(movedAnnotationPerimeter))
      {
        Assert.Equal(movedAnnotationPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      }
    }

    public void MovedLinkedLengthAssertHelper(MoveLinkedLengthData moveLinkedLengthData)
    {
      Assert.Equal(moveLinkedLengthData.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    public void UnlinkedAreaAssertHelper(UnlinkedAreaData unlinkedAreaData, string area = null, string movedAnnotationArea = null, string perimeter = null, string movedAnnotationPerimeter = null)
    {
      Assert.Equal(unlinkedAreaData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(unlinkedAreaData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(unlinkedAreaData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(unlinkedAreaData.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(unlinkedAreaData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(unlinkedAreaData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(unlinkedAreaData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(unlinkedAreaData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(unlinkedAreaData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());

      if (!string.IsNullOrWhiteSpace(area))
      {
        Assert.Equal(area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      }
      if (!string.IsNullOrWhiteSpace(movedAnnotationArea))
      {
        Assert.Equal(movedAnnotationArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      }
      if (!string.IsNullOrWhiteSpace(perimeter))
      {
        Assert.Equal(perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      }
      if (!string.IsNullOrWhiteSpace(movedAnnotationPerimeter))
      {
        Assert.Equal(movedAnnotationPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      }
    }

    // temporary code for investigate the problem of failed tests that use shortcut keys
    public void ValidateReturnTextTotalCountAnnotationFlyoutBeforeUndo()
    {
      string totalCountValue = "Total Count: 5 of 5";
      Assert.Equal(totalCountValue, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCountAnnotationFlyout());
    }
    // temporary code for investigate the problem of failed tests that use shortcut keys
    public void ValidateReturnTextTotalCountAnnotationFlyoutAfterUndo()
    {
      string totalCountValue = "Total Count: 4 of 4";
      Assert.Equal(totalCountValue, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCountAnnotationFlyout());
    }
  }
}
