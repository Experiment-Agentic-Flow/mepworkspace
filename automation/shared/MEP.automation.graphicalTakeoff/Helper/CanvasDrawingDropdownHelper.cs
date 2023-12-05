using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasDrawingDropdownHelper
  {
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private WebDriverManager _webDriverManager;

    public CanvasDrawingDropdownHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasDrawingDropdownPage = new CanvasDrawingDropdownPage(_webDriverManager);
    }

    public void ExpandCanvasDrawingDropdownSelectDrawingByindex(int index)
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(index);
    }
  }
}
