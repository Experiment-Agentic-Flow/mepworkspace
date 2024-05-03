using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using MEP.automation.quantityTakeoff.TestData.Mappings;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System;
using System.IO;

namespace MEP.automation.quantityTakeoff.Helper
{
  public class AddTakeoffItemSidePanelHelper
  {
    public string TakeoffItemDescription = "VicoNext " + id;
    private static Guid id = Guid.NewGuid();
    private ActionsHelper _actionsHelper;
    private AddTakeoffItemSidePanelPage _addTakeoffItemSidePanelPage;
    private AnnotationTypeQuantitiesMapping _annotationTypeQuantitiesMapping = JsonConvert.DeserializeObject<AnnotationTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/AnnotationTypeQuantitiesMapping.json"));
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private Spinners _spinners;
    private WebDriverManager _webDriverManager;
    private ItemTypeQuantitiesMapping itemTypeQuantitiesMapping = JsonConvert.DeserializeObject<ItemTypeQuantitiesMapping>(File.ReadAllText(@"TestData/Mappings/ItemTypeQuantitiesMapping.json"));

    public AddTakeoffItemSidePanelHelper(
      WebDriverManager webDriverManager,
      AddTakeoffItemSidePanelPage addTakeoffItemSidePanelPage,
      ActionsHelper actionsHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      Spinners spinners)
    {
      _webDriverManager = webDriverManager;
      _addTakeoffItemSidePanelPage = addTakeoffItemSidePanelPage;
      _actionsHelper = actionsHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _spinners = spinners;
    }

    #region

    // Clears the quantity field by clicking the corresponding Clear button
    public void ClearQuantityField(Quantity quantityFieldName)
    {
      var clearButton = By.CssSelector("span[id^='" + quantityFieldName + "'][id$='ClearBtn']");
      _actionsHelper.Click(clearButton);
    }

    // Clicks the Add Takeoff button on the side panel
    public void ClickAddTakeoffButton()
    {
      _addTakeoffItemSidePanelPage.ClickAddTakeoffButton();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    // Clicks into the quantity field provided as its argument
    public void ClickIntoQuantityField(Quantity quantityFieldName)
    {
      var quantityField = By.CssSelector("dx-number-box[id='" + quantityFieldName + "']");
      _actionsHelper.Click(quantityField);
    }

    // Enters the provided details for the new takeoff item in the side panel
    public void EnterDetailsForTheNewTakeoffItem(TakeoffItemDto takeoffItemDetails)
    {
      _addTakeoffItemSidePanelPage.EnterTakeoffItemDescription(takeoffItemDetails.Description);
      _addTakeoffItemSidePanelPage.SelectItemType(takeoffItemDetails.ItemType);

      if (!itemTypeQuantitiesMapping.ItemTypeToQuantities.ContainsKey(takeoffItemDetails.ItemType))
      {
        // To handle the case where the item type is not found in the mapping
        throw new ArgumentException($"Item type '{takeoffItemDetails.ItemType}' not found in the mapping.");
      }
      else
      {
        foreach (var quantity in itemTypeQuantitiesMapping.ItemTypeToQuantities[takeoffItemDetails.ItemType])
        {
          ClickIntoQuantityField(quantity);
          _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(takeoffItemDetails.Quantities[quantity].ToString());
        }
      }
    }

    // Enters the provided value into the quantity field provided as its argument
    public void EnterValueIntoQuantityField(Quantity quantityFieldName, decimal value)
    {
      ClickIntoQuantityField(quantityFieldName);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(value.ToString());
    }

    // Returns the annotation type based on the quantity provided as its argument
    public string GetAnnotationTypeBasedOnQuantity(Quantity quantity)
    {
      foreach (var mapping in _annotationTypeQuantitiesMapping.AnnotationTypeToQuantities)
      {
        if (mapping.Value.Contains(quantity.ToString()))
        {
          return mapping.Key;
        }
      }
      throw new ArgumentException($"No annotation type found for the {quantity}");
    }

    // Returns the quantity value from the quantity field provided as its argument
    public string GetQuantityFieldValue(Quantity quantityFieldName)
    {
      var quantityField = By.CssSelector("dx-number-box[id='" + quantityFieldName + "'] div div input");
      return _actionsHelper.ReturnAttributeValue(quantityField, "aria-valuenow");
    }

    public bool IsQuantityFieldEnabled(Quantity quantityFieldName)
    {
      var quantityField = By.CssSelector("dx-number-box[id='" + quantityFieldName + "'] div div input");
      return _actionsHelper.IsElementEnabled(quantityField, 5000);
    }

    // Links the quantity field in the side panel to the annotation on the drawing
    // by clicking into the quantity field and then drawing an annotation on the canvas
    // based on the provided XY coordinates
    public void LinkQuantityToAnnotation(Quantity quantityFieldName, int[] canvasCoordinates)
    {
      ClickIntoQuantityField(quantityFieldName);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(canvasCoordinates);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    #endregion
  }
}
