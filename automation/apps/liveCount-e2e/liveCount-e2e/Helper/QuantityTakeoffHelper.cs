using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Pages;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace liveCount_e2e.Helper
{
  public class QuantityTakeoffHelper
  {
    private static Guid id = Guid.NewGuid();
    public string TakeoffItemDescription = "VicoNext " + id;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;

    public QuantityTakeoffHelper(TakeoffManagerTablePage takeoffManagerTablePage, AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage, CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage, AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
    }

    public void AddTakeoffItemWithLinkedAnnotation(ItemType itemTypeName, Quantity quantityFieldToBeLinked, int[] canvasCoordinates)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(itemTypeName);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _addTakeoffItemSidePanelHelper.LinkQuantityToAnnotation(quantityFieldToBeLinked, canvasCoordinates);
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }
  }
}
