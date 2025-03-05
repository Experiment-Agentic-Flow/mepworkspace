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
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysJobStyleNameField("Default");
      _graphicalTakeoffAnnotationSidePanelPage.ClickSaveStyleChangesButton();
      Assert.Equal("Please enter a unique style name", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextDuplicateStyleNameWarning());
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysJobStyleNameField("_CanvasStyle");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickSaveStyleChangesButton();
    }

    public void MoveAnnotationPropertiesPanelToBottom()
    {
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _actionsHelper.PressEndKey();
      _waitHelper.PowerNap("large");
    }

    public void SelectNoteFont()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificNoteFontInDropdown("Comic Sans");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    public void SelectNoteFontSize()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontSizeDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificNoteFontSizeOption("24");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    public void SelectNoteFontWeight()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontWeightDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickNoteFontWeightOption("Bold");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    public void SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel(string styleName)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickAnnotationPropertiesStyleDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificRecordStyleComboBox(styleName);
      _waitHelper.PowerNap("large");
    }

    public void SetAnnotationDescription(string description)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickAnnotationDescriptionField();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysAnnotationDescriptionField(description);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void SetDimensionLineColorOrange()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickDimensionLineColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorOrange();
      _waitHelper.PowerNap("large");
    }

    public void SetFillColorPink()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickFillColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorPink();
      _waitHelper.PowerNap("large");
    }

    public void SetHighlighterColorBlue()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickHighlighterColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorBlue();
      _waitHelper.PowerNap("large");
    }

    public void SetHighlighterWidth(string highlighterWidth)
    {
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysStrokeWidthField(highlighterWidth);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    public void SetLineColorGray()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickLengthLineColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorGray();
      _waitHelper.PowerNap("large");
    }

    public void SetLinePattern(string linePattern)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickLinePatternDropdown();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificLinePatternInDropdown(linePattern);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      Thread.Sleep(2000);
    }

    public void SetOutlineColorPurple()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickOutlineColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorPurple();
      _waitHelper.PowerNap("large");
    }

    public void SetPointSize(string pointSize)
    {
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysPointSizeField(pointSize);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    public void SetPointStyleAnnotationProperties(string pointSyle)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointStyleSelectBox();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificRecordPointStyleSelectBox(pointSyle);
      _waitHelper.PowerNap("large");
    }

    public void SetPointText(string pointText)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointTextField();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysToPointTextField(pointText);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    public void SetPointTextBackgroundColorGreen()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointTextBackgroundColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorGreen();
      _waitHelper.PowerNap("large");
    }

    public void SetPointTextColorYellow()
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickPointTextColorPicker();
      _graphicalTakeoffAnnotationSidePanelPage.ClickColorYellow();
      _waitHelper.PowerNap("large");
    }

    public void SetPointTransparency(int transparencySliderValue)
    {
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(transparencySliderValue);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    public void SetStrokeWidth(string strokeWidth)
    {
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysStrokeWidthField(strokeWidth);
      _waitHelper.PowerNap("xlarge");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("xlarge");
    }

    public void UpdateCanvasStyleProperties(string pointSize, string linePattern, string strokeWidth)
    {
      // the thread sleeps are needed to allow the canvas to update the style properties of the annotation
      // and have them reflected in the side panel to be retained on the save
      // TO DO : find a way to remove the thread sleeps

      SetPointSize(pointSize);
      SetLinePattern(linePattern);
      SetStrokeWidth(strokeWidth);
    }

    //PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdateLengthStyleAnnotationProperties()
    {
      SetFillColorPink();
      _waitHelper.PowerNap("large");
      SetOutlineColorPurple();
      _waitHelper.PowerNap("large");
      SetLineColorGray();
      _waitHelper.PowerNap("large");
      SetPointStyleAnnotationProperties("GFI");
      _waitHelper.PowerNap("large");
      SetLinePattern("Dashed");
      _waitHelper.PowerNap("large");
      SetPointSize("15");
      _waitHelper.PowerNap("large");
      SetStrokeWidth("15w");
      _waitHelper.PowerNap("large");
      SetPointTransparency(50);
      _waitHelper.PowerNap("large");
      SetPointText("LCN_Test");
      _waitHelper.PowerNap("large");
    }

    // PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdatePointStyleAnnotationProperties()
    {
      SetFillColorPink();
      _waitHelper.PowerNap("large");
      SetOutlineColorPurple();
      _waitHelper.PowerNap("large");
      SetPointStyleAnnotationProperties("GFI");
      _waitHelper.PowerNap("large");
      SetPointSize("15");
      _waitHelper.PowerNap("large");
      SetPointText("LCN_Test");
      _waitHelper.PowerNap("large");
      SetPointTransparency(50);
      _waitHelper.PowerNap("large");
      MoveAnnotationPropertiesPanelToBottom();
      _waitHelper.PowerNap("large");
      SetPointTextColorYellow();
      SetPointTextColorYellow();
      _waitHelper.PowerNap("large");
      SetPointTextBackgroundColorGreen();
      SetPointTextColorYellow();
      _waitHelper.PowerNap("large");
    }

    public void UpdateWorkspaceScaleAnnotationSidePanel(string unitOfMeasure)
    {
      Thread.Sleep(2000);
      _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceScaleDropdown();
      Thread.Sleep(2000);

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
