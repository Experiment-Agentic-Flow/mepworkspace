using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasStyleHelper
  {
    private CanvasStylePage _canvasStylePage;
    private WebDriverManager _webDriverManager;

    public CanvasStyleHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasStylePage = new CanvasStylePage(_webDriverManager);
    }

    public void SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel()
    {
      _canvasStylePage.ClickAnnotationPropertiesStyleDropdown();
      _canvasStylePage.ClickSpecificRecordStyleComboBox("Default");
    }
  }
}
