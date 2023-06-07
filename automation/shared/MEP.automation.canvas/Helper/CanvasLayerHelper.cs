using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using MEP.automation.core.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasLayerHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasLayerPage _canvasLayerPage;
    private Spinners _spinners;

    public CanvasLayerHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasLayerPage = new CanvasLayerPage(_webDriverManager);
      _spinners = new Spinners(_webDriverManager);
    }

    public void CreateCustomLayerWithAssociatedStyle()
    {
      _canvasLayerPage.WaitUntilLayerDropdownIsVisible();
      _canvasLayerPage.ClickLayerDropdown();
      _canvasLayerPage.ClickManageLayers();
      _canvasLayerPage.ClickAddNewLayerButton();
      _canvasLayerPage.SendKeysNewLayerNameField("LCN Auto Layer");
      _canvasLayerPage.ClickDefaultStyleDropdown();
      _canvasLayerPage.ClickSpecificRecordDefaultStyleDropdown("_LCN AUTO STYLE");
      _canvasLayerPage.ClickCreateLayerButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _canvasLayerPage.ClickCloseLayerSliderButton();
    }

    public void SelectLayerByNameFromDropdown()
    {
      _canvasLayerPage.ClickLayerDropdown();
      _canvasLayerPage.ClickSpecificRecordLayerComboBox("LCN Auto Layer");
    }

    public void SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel()
    {
      _canvasLayerPage.ClickAnnotationPropertiesLayerDropdown();
      _canvasLayerPage.ClickSpecificRecordLayerComboBox("Default");
    }
    

    
  }
}
