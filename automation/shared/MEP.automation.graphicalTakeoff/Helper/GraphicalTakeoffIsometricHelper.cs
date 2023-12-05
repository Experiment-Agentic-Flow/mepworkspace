using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffIsometricHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffIsometricPage _graphicalTakeoffIsometricPage;

    public GraphicalTakeoffIsometricHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _graphicalTakeoffIsometricPage = new GraphicalTakeoffIsometricPage(_webDriverManager);
    }
    public void SetIsometricLengthAnnotationQuantity(string isometricLength)
    {
      _graphicalTakeoffIsometricPage.WaitForVilibilityOfIsometricLengthInputDialog();
      _graphicalTakeoffIsometricPage.SendKeysIsometricQuantityField(isometricLength);
      _graphicalTakeoffIsometricPage.ClickSaveIsometricLengthButton();
    }
  }
}
