using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using MEP.automation.quantityTakeoff.TestData.Mappings;
using System;
using System.Collections.Generic;

namespace liveCount_e2e.Helper
{
  public class QuantityTakeoffHelper
  {
    public string TakeoffItemDescription = "VicoNext " + id;
    private static Guid id = Guid.NewGuid();
    private AddTakeoffItemSidePanelHelper _addTakeoffItemSidePanelHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinner;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WaitHelper _waitHelper;

    public QuantityTakeoffHelper(
      TakeoffManagerTablePage takeoffManagerTablePage,
      AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      AddTakeoffItemSidePanelHelper addTakeoffItemSidePanelHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      Spinners spinner,
      WaitHelper waitHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _addTakeoffItemSidePanelHelper = addTakeoffItemSidePanelHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    // Adds a new takeoff item with one of the quantity fields linked to an annotation on the drawing
    public void AddTakeoffItemWithLinkedQuantity(ItemType itemTypeName, Quantity quantityFieldToBeLinked, int[] canvasCoordinates)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _addTakeoffItemSidePanelPage.SelectItemType(itemTypeName);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _addTakeoffItemSidePanelHelper.LinkQuantityToAnnotation(quantityFieldToBeLinked, canvasCoordinates);
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    // Adds a new takeoff item with manually entered quantity values
    public void AddTakeoffItemWithManualQuantities(TakeoffItemDto takeoffItemDetails)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _addTakeoffItemSidePanelHelper.EnterDetailsForTheNewTakeoffItem(takeoffItemDetails);
      _addTakeoffItemSidePanelHelper.ClickAddTakeoffButton();
    }

    // Clicks the Quantity Takeoff link from the left hand navigation panel
    public void ClickQuantityTakeoffLink()
    {
      _leftHandNavigationPanelPage.ClickQuantityTakeoffLink();
      _waitHelper.WaitUntilUrlContains("quantity-takeoff", Times.MINUTE);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
