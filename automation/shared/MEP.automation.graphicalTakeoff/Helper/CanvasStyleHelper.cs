using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasStyleHelper
  {
    private ActionsHelper _actionsHelper;
    private CanvasStylePage _canvasStylePage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    public CanvasStyleHelper
      (
      ActionsHelper actionsHelper,
      CanvasStylePage canvasStylePage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper
      )
    {
      _actionsHelper = actionsHelper;
      _canvasStylePage = canvasStylePage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
    }

    public void SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel()
    {
      _canvasStylePage.ClickAnnotationPropertiesStyleDropdown();
      _canvasStylePage.ClickSpecificRecordStyleComboBox("Default");
    }

    public void UpdatePointStyleAnnotationProperties()
    {
      SetFillColorPink();
      _waitHelper.PowerNap("large");
      SetOutlineColorPurple();
      SetPointStyleAnnotationProperties("GFI");
      SetPointText("LCN_Test");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysPointSizeField("15");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      MoveAnnotationPropertiesPanelToBottom();
      SetPointTextColorYellow();
      SetPointTextBackgroundColorGreen();
    }

    private void MoveAnnotationPropertiesPanelToBottom()
    {
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _actionsHelper.PressEndKey();
      _waitHelper.PowerNap("large");
    }

    private void SetFillColorPink()
    {
      _canvasStylePage.ClickFillColorPicker();
      _canvasStylePage.ClickColorPink();
    }

    private void SetOutlineColorPurple()
    {
      _canvasStylePage.ClickOutlineColorPicker();
      _canvasStylePage.ClickColorPurple();
      _waitHelper.PowerNap("large");
    }

    private void SetPointStyleAnnotationProperties(string pointSyle)
    {
      _canvasStylePage.ClickPointStyleSelectBox();
      _canvasStylePage.ClickSpecificRecordPointStyleSelectBox(pointSyle);
    }

    private void SetPointText(string pointText)
    {
      _canvasStylePage.ClickPointTextField();
      _canvasStylePage.SendKeysToPointTextField(pointText);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }

    private void SetPointTextBackgroundColorGreen()
    {
      _canvasStylePage.ClickPointTextBackgroundColorPicker();
      _canvasStylePage.ClickColorGreen();
      _waitHelper.PowerNap("large");
    }

    private void SetPointTextColorYellow()
    {
      _canvasStylePage.ClickPointTextColorPicker();
      _canvasStylePage.ClickColorYellow();
      _waitHelper.PowerNap("large");
    }
  }
}
