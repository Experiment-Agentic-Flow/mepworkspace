using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class SymbolPointsHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private SymbolPointsPage _symbolPointsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public SymbolPointsHelper
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasToasterPage canvasToasterPage,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        SymbolPointsPage symbolPointsPage,
        WaitHelper waitHelper
       )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _symbolPointsPage = symbolPointsPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void CreateCustomSymbolPointFromDrawing()
    {
      DefineCustomSymbolPointArea();
      DefineCustomSymbolPointInvalidName();
      CreateCustomSymbolPointWithValidName();
    }

    public void CreateCustomSymbolPointWithValidName()
    {
      _symbolPointsPage.ClickCanvasSymbolPointNameField();
      _symbolPointsPage.SendKeysCreateSymbolPointNameField("_TestSymbolPoint");
      _symbolPointsPage.ClickCanvasModalCreateSymbolButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("Custom symbol successfully created", _canvasToasterPage.ReturnTextToasterMessageBox());
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
      _waitHelper.PowerNap("large");
    }

    public void DefineCustomSymbolPointArea()
    {
      RectangleCoords customSymbolPointCoords = new(565, 555, 645, 640);

      _graphicalTakeoffAnnotationSidePanelPage.ClickPointStyleSelectBox();
      _symbolPointsPage.ClickAnnotatonPropertiesCreateCustomSymbol();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(customSymbolPointCoords);
      _symbolPointsPage.WaitForCreateSymbolPointNameField();
      _waitHelper.PowerNap("large");
    }

    public void DefineCustomSymbolPointInvalidName()
    {
      _symbolPointsPage.ClickCanvasModalCreateSymbolButton();
      _waitHelper.PowerNap("large");
      Assert.Equal("Name is required", _symbolPointsPage.ReturnTextCanvasModalUndefinedNameText());
    }
  }
}
