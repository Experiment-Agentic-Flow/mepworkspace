using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffIsometricHelper
  {
    private GraphicalTakeoffIsometricPage _graphicalTakeoffIsometricPage;
    private WebDriverManager _webDriverManager;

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
