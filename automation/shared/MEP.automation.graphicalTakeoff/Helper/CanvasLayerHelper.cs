using DocumentFormat.OpenXml.Office.CoverPageProps;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasLayerHelper
  {
    private ActionsHelper _actionsHelper;
    private CanvasLayerPage _canvasLayerPage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    public CanvasLayerHelper(WebDriverManager WebDriverManager)
    {
      _actionsHelper = new ActionsHelper(WebDriverManager);
      _webDriverManager = WebDriverManager;
      _canvasLayerPage = new CanvasLayerPage(_webDriverManager);
      _spinners = new Spinners(_webDriverManager);
      _graphicalTakeoffAnnotationSidePanelPage = new GraphicalTakeoffAnnotationSidePanelPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void CreateCustomLayerWithAssociatedStyle()
    {
      SetLayerAndStyleToDefault();
      _canvasLayerPage.WaitUntilLayerDropdownIsVisible();
      _canvasLayerPage.ClickLayerDropdown();
      _canvasLayerPage.ClickManageLayers();
      _canvasLayerPage.ClickAddNewLayerButton();
      _canvasLayerPage.WaitUntilLayerNameFieldIsClickable();
      _canvasLayerPage.SendKeysNewLayerNameField("LCN Auto Layer");
      _canvasLayerPage.ClickDefaultStyleDropdown();
      _canvasLayerPage.MoveToStyleDropDown();
      _actionsHelper.PressUpArrowKey();
      _canvasLayerPage.ClickSpecificRecordDefaultStyleDropdown("_LCN AUTO STYLE");
      _canvasLayerPage.ClickCreateLayerButton();
      _canvasLayerPage.WaitUntilCustomLayerIsVisible();
      _canvasLayerPage.WaitUntilCloseLayerSliderButtonIsClickable();
      _canvasLayerPage.ClickCloseLayerSliderButton();
      _canvasLayerPage.WaitUntilLayerSliderIsClosed();
    }

    public void CreateCustomLayerWithNoAssociatedStyle(string layerName)
    {
      _canvasLayerPage.WaitUntilLayerDropdownIsVisible();
      _canvasLayerPage.ClickLayerDropdown();
      _canvasLayerPage.ClickManageLayers();
      _canvasLayerPage.ClickAddNewLayerButton();
      _canvasLayerPage.WaitUntilNewLayerNameFieldIsVisible();
      _canvasLayerPage.SendKeysNewLayerNameField(layerName);
      _canvasLayerPage.ClickCreateLayerButton();
      _canvasLayerPage.WaitUntilNewLayerNameFieldIsInvisible();
    }

    public void ImportLayerTemplate(string layerTemplateName)
    {
      _canvasLayerPage.ClickLayerDropdown();
      _canvasLayerPage.ClickManageLayers();
      _canvasLayerPage.ClickImportLayerTemplateButton();
      _canvasLayerPage.ClickLayerTemplateDropdown();
      _canvasLayerPage.ClickSpecificRecordLayerTemplateComboBox(layerTemplateName);
      _canvasLayerPage.ClickConfirmImportButton();
      _canvasLayerPage.WaitUntilConfirmImportButtonIsInvisible();
    }

    public void SelectLayerByNameFromDropdown(string layerName)
    {
      _canvasLayerPage.ClickLayerDropdown();
      _canvasLayerPage.ClickSpecificRecordLayerComboBox(layerName);
    }

    public void SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel(string layerName)
    {
      _canvasLayerPage.ClickAnnotationPropertiesLayerDropdown();
      _canvasLayerPage.ClickSpecificRecordLayerComboBox(layerName);
    }

    public void SetLayerAndStyleToDefault()
    {
      _canvasLayerPage.WaitUntilLayerDropdownIsVisible();

      string currentLayer = _canvasLayerPage.ReturnCurrentLayerValue();
      if (!currentLayer.Contains("Default"))
      {
        SelectLayerByNameFromDropdown("Default");
      }

      string currentStyle = _graphicalTakeoffAnnotationPage.ReturnCurrentStyleValue();
      if (!currentStyle.Contains("Default"))
      {
        _graphicalTakeoffAnnotationPage.ClickStyleDropdownToolbar();
        _graphicalTakeoffAnnotationSidePanelPage.SendKeysStyleFilter("Default");
        _graphicalTakeoffAnnotationPage.ClickSpecificRecordStyleComboBox("Default");
      }
    }
  }
}
