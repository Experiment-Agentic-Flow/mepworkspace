using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using System.Threading;
using Xunit;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAnnotationSidePanelHelper
  {
    #region Private Variables

    private ActionsHelper _actionsHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public GraphicalTakeoffAnnotationSidePanelHelper
      (
      ActionsHelper actionsHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffWorkspacePage graphicalTakeoffWorkspacePage,
      WaitHelper waitHelper
      )
    {
      _actionsHelper = actionsHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspacePage = graphicalTakeoffWorkspacePage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void CreateNewJobStyleFromCanvas()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickSaveAsNewStyleButton();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForVisibilityOfCanvasCreateJobStyleDialog();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysCreateStyleFromCanvas("Default");
      _graphicalTakeoffAnnotationSidePanelPage.ClickSaveStyleChangesButton();
      Assert.Equal("Please enter a unique style name", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextDuplicateStyleNameWarning());
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysCreateStyleFromCanvas("_CanvasStyle");
      _graphicalTakeoffAnnotationSidePanelPage.ClickSaveStyleChangesButton();
    }

    public void MoveAnnotationPropertiesPanelToBottom()
    {
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _actionsHelper.PressEndKey();
    }

    public void SelectNoteFont()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificNoteFontInDropdown("Comic Sans");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void SelectNoteFontSize()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontSizeDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificNoteFontSizeOption("24");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void SelectNoteFontWeight()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontWeightDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontWeightOption("Bold");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel(string styleName)
    {
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelPage.ClickAnnotationPropertiesStyleDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleFilter();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysJobStyleNameField(styleName);
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificRecordStyleComboBox(styleName);
    }

    public void SetAnnotationDescription(string description)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickAnnotationDescriptionField();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysAnnotationDescriptionField(description);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void SetFillColorPink()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickFillColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorPink();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForSelectedColor("#ff00ff", 19);
    }

    public void SetHighlighterColorBlue()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickHighlighterColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorBlue();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForSelectedColor("#0000ff", 17);
    }

    public void SetHighlighterWidth(string highlighterWidth)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClearStrokeWidthField();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysStrokeWidthField(highlighterWidth);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedStrokeWidth(highlighterWidth);
    }

    public void SetLineColorGray()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickLengthLineColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorGray();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForSelectedColor("#ff9900", 43);
    }

    public void SetLineColorOrange()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickDimensionLineColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorOrange();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForSelectedColor("#ff9900", 12);
    }

    public void SetLinePattern(string linePattern)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickLinePatternDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificLinePatternInDropdown(linePattern);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void SetOutlineColorPurple()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickOutlineColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorPurple();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForSelectedColor("#9900ff", 38);
    }

    public void SetPointSize(string pointSize)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointSizeField();
      _graphicalTakeoffAnnotationSidePanelPage.ClearPointSizeField();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedPointSize("");
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysPointSizeField(pointSize);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedPointSize(pointSize);
    }

    public void SetPointStyleAnnotationProperties(string pointSyle)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointStyleSelectBox();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificRecordPointStyleSelectBox(pointSyle);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedPointStyle(pointSyle);
    }

    public void SetPointText(string pointText)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointTextField();
      _graphicalTakeoffAnnotationSidePanelPage.ClearPointTextField();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysToPointTextField(pointText);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedPointText(pointText);
    }

    public void SetPointTextBackgroundColorGreen()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointTextBackgroundColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorGreen();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForSelectedColor("00ff00", 74);
    }

    public void SetPointTextColorYellow()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointTextColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorYellow();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForSelectedColor("ffff00", 53);
    }

    public void SetPointTransparency(int transparencySliderValue)
    {
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(transparencySliderValue);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedTransparency("50%");
    }

    public void SetStrokeWidth(string strokeWidth)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClearStrokeWidthField();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysStrokeWidthField(strokeWidth);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedStrokeWidth(strokeWidth);
    }

    public void UpdateLengthStyleAnnotationProperties()
    {
      SetFillColorPink();
      SetOutlineColorPurple();
      SetLineColorGray();
      SetPointStyleAnnotationProperties("GFI");
      SetLinePattern("Dashed");
      SetPointSize("15");
      SetStrokeWidth("15");
      SetPointTransparency(50);
      SetPointText("LCN_Test");
    }

    public void UpdatePointStyleAnnotationProperties()
    {
      SetPointSize("15");
      SetPointText("LCN_Test");
      SetPointStyleAnnotationProperties("GFI");
      SetPointTransparency(50);
      SetFillColorPink();
      SetOutlineColorPurple();
      MoveAnnotationPropertiesPanelToBottom();
      SetPointTextColorYellow();
      SetPointTextBackgroundColorGreen();
    }

    public void UpdateWorkspaceScaleAnnotationSidePanel(string unitOfMeasure)
    {
      //Thread.Sleep(2000);
      _graphicalTakeoffWorkspacePage.WaitForUpdateWorkspaceScaleDropdownClick();
      _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceScaleDropdown();
      _graphicalTakeoffWorkspacePage.WaitForExpandedWsScaleDropdown();
      //Thread.Sleep(2000);

      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceImperialScale(); // 3/4"=1"
      }
      else
      {
        _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceMetricScale(); // 1:50
      }
    }
  }
}
