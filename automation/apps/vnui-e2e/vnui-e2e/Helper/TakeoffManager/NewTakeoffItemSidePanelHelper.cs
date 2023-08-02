using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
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
    private TakeoffItemConfig _takeoffItemConfig;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private RandomValueHelper _randomValueHelper;
    private ActionsHelper _actionsHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private Spinners _spinners;

    private QuantityBasedXYCoordinatesData quantityBasedXYCoordinatesData = JsonConvert.DeserializeObject<QuantityBasedXYCoordinatesData>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantityBasedXYCoordinatesData.json"));

    public NewTakeoffItemSidePanelHelper(
      NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage,
      RandomValueHelper randomValueHelper,
      TakeoffItemConfig takeoffItemConfig,
      ActionsHelper actionsHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      Spinners spinners)
    {
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _randomValueHelper = randomValueHelper;
      _takeoffItemConfig = takeoffItemConfig;
      _actionsHelper = actionsHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _spinners = spinners;
    }

    #region

    public void ClickCreateTakeoffButton()
    {
      _newTakeoffItemSidePanelPage.ClickCreateTakeoffButton();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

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

    public void LinkQuantitiesToAnnotationsOnTheDrawing(List<string> quantitiesForTheGivenItemType)
    {
      foreach (var quantity in quantitiesForTheGivenItemType)
      {
        var quantityField = By.CssSelector("dx-number-box[id='" + quantity + "']");
        _actionsHelper.Click(quantityField);

        if (quantityBasedXYCoordinatesData.QuantityBasedCanvasCoordinatesData.ContainsKey(quantity))
        {
          int[] xyCoordinates = quantityBasedXYCoordinatesData.QuantityBasedCanvasCoordinatesData[quantity].ToArray();
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordinates);
          _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
        }
        else
        {
          throw new Exception($"XY coordinates data not found for the quantity \"{quantity}\"");
        }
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
