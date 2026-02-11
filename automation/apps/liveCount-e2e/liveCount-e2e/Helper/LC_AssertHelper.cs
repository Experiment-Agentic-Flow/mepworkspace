using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.AutoCount;
using liveCount_e2e.TestData.CircleData;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.Drawings;
using liveCount_e2e.TestData.LengthData;
using liveCount_e2e.TestData.LinkedLength.MoveLinkedLength;
using liveCount_e2e.TestData.ManualCountData;
using liveCount_e2e.TestData.NoteData;
using liveCount_e2e.TestData.PolygonData;
using liveCount_e2e.TestData.RectangleData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.quantityTakeoff.Configs;
using System;
using System.Collections.Generic;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class LC_AssertHelper
  {
    #region Private Variables

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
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
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,

      WaitHelper waitHelper
      )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasToasterPage = canvasToasterPage;
      _drawingsPage = drawingsPage;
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

    public void AutomatedTakeoffResultsAssertHelper(string expectedName, string expectedCount, int index)
    {
      Assert.Equal(expectedName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(index));
      Assert.Equal(expectedCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(index));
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
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilLinkStateIsVisible();
      Assert.Equal(commonAnnotationData.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
    }

    public void CanvasStylePropertiesAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      WaitLayerTextVisibleAndPresent(commonAnnotationData.layer);
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      WaitStyleTextVisibleAndPresent(commonAnnotationData.style);
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonAnnotationData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(commonAnnotationData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      //Commented on the validation of this values until the HON-34540 bug is resolved.
      //Assert.Equal(commonAnnotationData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      //Commented on the validation of this values until the HON-32441 bug is resolved.
      //Assert.Equal(commonAnnotationData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      //Assert.Equal(commonAnnotationData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
    }

    public void CanvasStylePropertiesAssertHelperNoLine(CommonAnnotationData commonAnnotationData)
    {
      WaitLayerTextVisibleAndPresent(commonAnnotationData.layer);
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      WaitStyleTextVisibleAndPresent(commonAnnotationData.style);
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
      Assert.Equal(circleData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(circleData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    public void DimensionAssertHelper(CommonAnnotationData commonAnnotationData, DimensionData dimensionData)
    {
      WaitLayerTextVisibleAndPresent(commonAnnotationData.layer);
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      WaitStyleTextVisibleAndPresent(commonAnnotationData.style);
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(dimensionData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(dimensionData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(dimensionData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(dimensionData.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
    }

    public void DrawingsAssertHelper(Drawings drawingsData, int versionIndex = 0)
    {
      string actualDrawingName;
      string actualVersion;
      string actualScale;

      if (versionIndex == 0) // Current Version 
      {
        actualDrawingName = _drawingsPage.ReturnDrawingsName(versionIndex);
        actualVersion = _drawingsPage.ReturnDrawingsVersion(versionIndex);
        actualScale = _drawingsPage.ReturnDrawingScale(versionIndex);
      }
      else // Previous Versions 
      {
        int detailIndex = versionIndex - 1;
        actualDrawingName = _drawingsPage.ReturnSubDrawingName(detailIndex);
        actualVersion = _drawingsPage.ReturnSubDrawingVersion(detailIndex);
        actualScale = _drawingsPage.ReturnDrawingScaleForPreviousVersion(detailIndex);
      }

      // Common assertions for both current and previous versions
      Assert.Multiple(() =>
      {
        Assert.Equal(drawingsData.DrawingName, actualDrawingName);
        Assert.Equal(drawingsData.Version, actualVersion);
        Assert.Equal(drawingsData.Scale, actualScale);
      });

      if (versionIndex == 0)
      {
        Assert.Equal(drawingsData.Status, _drawingsPage.ReturnDrawingStatus(versionIndex));
      }
    }

    public void FillOutlineAssertHelper(CommonAnnotationData commonAnnotationData)
    {
      Assert.Equal(commonAnnotationData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(commonAnnotationData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
    }

    public void HighlighterAssertHelper(CommonAnnotationData commonAnnotationData, CommonAnnotationData type, string expectedHighlighterWidth, string transparency)
    {
      WaitLayerTextVisibleAndPresent(commonAnnotationData.layer);
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      WaitStyleTextVisibleAndPresent(commonAnnotationData.style);
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedHighlighterWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
    }

    public void LengthAdderAssertHelper(string lengthWithoutAdders)
    {
      Assert.Equal(lengthWithoutAdders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLengthWithoutAdders());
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

    public void NamedViewAssertHelper(string viewName, string drawingName, int index)
    {
      Assert.Equal(viewName, _canvasLeftHandNavigationToolbarPage.ReturnTextSavedNamedView(index));
      Assert.Equal(drawingName, _canvasLeftHandNavigationToolbarPage.ReturnTextNamedViewDrawingName(index));
    }

    public void NoteAssertHelper(CommonAnnotationData commonAnnotationData, NoteData noteData)
    {
      WaitLayerTextVisibleAndPresent(commonAnnotationData.layer);
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      WaitStyleTextVisibleAndPresent(commonAnnotationData.style);
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(noteData.noteText, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteText());
      Assert.Equal(noteData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(noteData.fontStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteFontDropdown());
      Assert.Equal(noteData.fontSize, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteFontSizeDropdown());
      Assert.Equal(noteData.fontWeight, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextNoteFontWeightDropdown());
      Assert.Equal(noteData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
    }

    public void PenToolAssertHelper(CommonAnnotationData commonAnnotationData, CommonAnnotationData type, string transparency)
    {
      WaitLayerTextVisibleAndPresent(commonAnnotationData.layer);
      Assert.Equal(commonAnnotationData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      WaitStyleTextVisibleAndPresent(commonAnnotationData.style);
      Assert.Equal(commonAnnotationData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(commonAnnotationData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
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

    public void WorkspaceAssertHelper(string expectedName, string expectedScale)
    {
      Assert.Equal(expectedName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceNameField());
      Assert.Equal(expectedScale, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextWorkspaceScaleField());
    }

    public void WaitLayerTextVisibleAndPresent(string layerText)
    {
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilElementLayerDropdownIsVisible();
      _graphicalTakeoffAnnotationSidePanelPage.WaitElementLayerDropdownIsPresent(layerText);
    }

    public void WaitStyleTextVisibleAndPresent(string styleText)
    {
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilElementStyleDropdownIsVisible();
      _graphicalTakeoffAnnotationSidePanelPage.WaitElementStyleDropdownIsPresent(styleText);
    }

    public void MessageAnnotaionDetailsPanelAssertHelper(CommonAnnotationData messageAnnotaionDetailsPanel)
    {
      Assert.Equal(messageAnnotaionDetailsPanel.messageAnnotationNotSelected, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextMessageAnnotationNotSelected());
    }
  }
}
