using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using OpenQA.Selenium;
using vnui_e2e.Helper.Common;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;

namespace vnui_e2e.Helper.TakeoffManager
{
  public class NewTakeoffItemSidePanelHelper
  {
    private ActionsHelper _actionsHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private TakeoffItemConfig _takeoffItemConfig;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private RandomValueHelper _randomValueHelper;
    private QuantityBasedXYCoordinatesData _quantityBasedXYCoordinatesData;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;

    public NewTakeoffItemSidePanelHelper(
      NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage,
      RandomValueHelper randomValueHelper,
      TakeoffItemConfig takeoffItemConfig,
      CanvasAnnotationHelper canvasAnnotationHelper,
      ActionsHelper actionsHelper,
      QuantityBasedXYCoordinatesData quantityBasedXYCoordinatesData,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper)
    {
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _randomValueHelper = randomValueHelper;
      _takeoffItemConfig = takeoffItemConfig;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _actionsHelper = actionsHelper;
      _quantityBasedXYCoordinatesData = quantityBasedXYCoordinatesData;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
    }

    #region

    public void EnterItemDetails(TakeoffItemDto takeoffItemDto)
    {
      UpdateTakeoffItemDescriptionInJsonFile(takeoffItemDto);
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(takeoffItemDto.Description);
      _newTakeoffItemSidePanelPage.SelectItemType(takeoffItemDto.ItemType);
    }

    public string GetAnnotationTypeBasedOnQuantity(string quantity)
    {
      foreach (var mapping in _takeoffItemConfig.AnnotationTypeQuantitiesMapping)
      {
        if (mapping.Value.Contains(quantity))
        {
          return mapping.Key;
        }
      }
      throw new ArgumentException($"No annotation type found for the {quantity}");
    }

    public void LinkQuantitiesToAnnotationsOnTheDrawing(List<string> quantities)
    {
      foreach (var qty in quantities)
      {
        var quantityField = By.CssSelector("dx-number-box[id='" + qty + "']");
        _actionsHelper.Click(quantityField);
        int[] xyCoordinates = _quantityBasedXYCoordinatesData.QtyBasedCanvasCoordinatesData[qty].ToArray();
        _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordinates);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
    }

    // Since duplicate item descriptions are allowed, we do not need to generate unique descriptions for each one
    public void UpdateTakeoffItemDescriptionInJsonFile(TakeoffItemDto takeoffItemDto)
    {
      takeoffItemDto.Description = _randomValueHelper.RandomString(5);
      string jsonPath = @"TestData/TakeoffManager/AddNewTakeoffItemData.json";
      var json = JsonConvert.SerializeObject(takeoffItemDto, Formatting.Indented);
      File.WriteAllText(jsonPath, json);
    }

    #endregion
  }
}
