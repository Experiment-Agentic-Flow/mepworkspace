using MEP.automation.core;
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
  public class TakeoffHelper
  {
    private ActionsHelper _actionsHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private RandomValueHelper _randomValueHelper;
    private Spinners _spinners;
    private TakeoffItemConfig _takeoffItemConfig;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WebDriverManager _webDriverManager;
    private QuantityBasedXYCoordinatesData quantityBasedXYCoordinatesData = JsonConvert.DeserializeObject<QuantityBasedXYCoordinatesData>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantityBasedXYCoordinatesData.json"));

    public TakeoffHelper(
      WebDriverManager webDriverManager,
      NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage,
      TakeoffManagerTablePage takeoffManagerTablePage,
      RandomValueHelper randomValueHelper,
      TakeoffItemConfig takeoffItemConfig,
      ActionsHelper actionsHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      Spinners spinners)
    {
      _webDriverManager = webDriverManager;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _randomValueHelper = randomValueHelper;
      _takeoffItemConfig = takeoffItemConfig;
      _actionsHelper = actionsHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _spinners = spinners;
    }

    #region

    public void AddNewTakeoffItem(TakeoffItemDto takeoffItemDto)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      EnterDetailsForTheNewTakeoffItem(takeoffItemDto);
      ClickAddTakeoffButtonOnTheSidePanel();
    }

    public void ClickAddTakeoffButtonOnTheSidePanel()
    {
      _newTakeoffItemSidePanelPage.ClickAddTakeoffButton();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void ClickIntoQuantityField(string quantityFieldIdAttributeValue)
    {
      var quantityField = By.CssSelector("dx-number-box[id='" + quantityFieldIdAttributeValue + "']");
      _actionsHelper.Click(quantityField);
    }

    public void EnterDetailsForTheNewTakeoffItem(TakeoffItemDto takeoffItemDto)
    {
      UpdateTakeoffItemDescriptionInJsonFile(takeoffItemDto);
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(takeoffItemDto.Description);
      _newTakeoffItemSidePanelPage.SelectItemType(takeoffItemDto.ItemType);

      foreach (var quantity in _takeoffItemConfig.ItemTypeQuantitiesMapping[takeoffItemDto.ItemType])
      {
        ClickIntoQuantityField(quantity);
        _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(takeoffItemDto.Quantities[quantity].ToString());
      }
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
    public void LinkQuantitiesOfTheNewTakeoffItemToAnnotationsOnTheDrawing(List<string> quantitiesForTheGivenItemType)
    {
      foreach (var quantity in quantitiesForTheGivenItemType)
      {
        ClickIntoQuantityField(quantity);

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
      string jsonPath = @"TestData/AddTakeoffItem/AddNewTakeoffItemData.json";
      var json = JsonConvert.SerializeObject(takeoffItemDto, Formatting.Indented);
      File.WriteAllText(jsonPath, json);
    }

    #endregion
  }
}
