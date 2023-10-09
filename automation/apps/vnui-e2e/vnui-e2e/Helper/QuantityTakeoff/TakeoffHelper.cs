using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;

namespace vnui_e2e.Helper.TakeoffManager
{
  public class TakeoffHelper
  {
    public string TakeoffItemDescription = "VicoNext " + id;
    private static Guid id = Guid.NewGuid();
    private ActionsHelper _actionsHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private Spinners _spinners;
    private TakeoffItemConfig _takeoffItemConfig;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private QuantityBasedXYCoordinatesData quantityBasedXYCoordinatesData = JsonConvert.DeserializeObject<QuantityBasedXYCoordinatesData>(File.ReadAllText(@"../../../TestData/AddTakeoffItemWithQuantitiesLinkedToAnnotations/QuantityBasedXYCoordinatesData.json"));

    public TakeoffHelper(
      WebDriverManager webDriverManager,
      NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage,
      TakeoffManagerTablePage takeoffManagerTablePage,
      TakeoffItemConfig takeoffItemConfig,
      ActionsHelper actionsHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      Spinners spinners,
      WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffItemConfig = takeoffItemConfig;
      _actionsHelper = actionsHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _spinners = spinners;
      _waitHelper = waitHelper;
    }

    #region

    public void AddNewTakeoffItemWithAQuantityFieldLinkedToAnnotationOnTheDrawing(string itemType, string quantityToBeLinked)
    {
      _takeoffManagerTablePage.ClickAddTakeoffButton();
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(TakeoffItemDescription);
      _newTakeoffItemSidePanelPage.SelectItemType(itemType);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      LinkAQuantityOfTheNewTakeoffItemToAnnotationOnTheDrawing(quantityToBeLinked);
      ClickAddTakeoffButtonOnTheSidePanel();
    }

    public void AddNewTakeoffItemWithManuallyEnteredQuantityValues(TakeoffItemDto takeoffItemDto)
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

    // The below function accepts a quantity field's name in camel case as its argument
    public void ClickIntoQuantityField(string quantity)
    {
      var quantityField = By.CssSelector("dx-number-box[id='" + quantity + "']");
      _actionsHelper.Click(quantityField);
    }

    public void SetColumnCheckboxStateInColumnPicker(string columnId)
    {
      // Clicking the column picker button to open the column picker menu
      _takeoffManagerTablePage.ClickColumnPickerButton();
      _takeoffManagerTablePage.WaitUntilColumnPickerPopoverIsVisible();

      // Though we wait until the column picker popover is visible,
      // the column picker menu is not fully loaded yet
      // so we need to wait for a few seconds before we can interact with the column picker menu
      _waitHelper.PowerNap("medium");

      var columnCheckbox = By.CssSelector("div[data-test='itemSelect'][id='" + columnId + "']");
      _actionsHelper.Click(columnCheckbox);

      // Clicking the column picker button again to close the column picker menu
      _takeoffManagerTablePage.ClickColumnPickerButton();
      _takeoffManagerTablePage.WaitUntilColumnPickerPopoverIsInvisible();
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

    // The below function accepts a quantity field's name in camel case as its argument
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

    // The below function accepts a quantity field's name in camel case as its argument
    public void LinkAQuantityOfTheNewTakeoffItemToAnnotationOnTheDrawing(string quantityFieldName)
    {
      ClickIntoQuantityField(quantityFieldName);

      if (quantityBasedXYCoordinatesData.QuantityBasedCanvasCoordinatesData.ContainsKey(quantityFieldName))
      {
        int[] xyCoordinates = quantityBasedXYCoordinatesData.QuantityBasedCanvasCoordinatesData[quantityFieldName].ToArray();
        _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordinates);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
      else
      {
        throw new Exception($"XY coordinates data not found for the quantity \"{quantityFieldName}\"");
      }
    }

    public void LinkQuantitiesOfTheNewTakeoffItemToAnnotationsOnTheDrawing(List<string> quantitiesForTheGivenItemType)
    {
      foreach (var quantity in quantitiesForTheGivenItemType)
      {
        LinkAQuantityOfTheNewTakeoffItemToAnnotationOnTheDrawing(quantity);
      }
    }

    // Since duplicate item descriptions are allowed, we do not need to generate unique descriptions for each one
    public void UpdateTakeoffItemDescriptionInJsonFile(TakeoffItemDto takeoffItemDto)
    {
      takeoffItemDto.Description = TakeoffItemDescription;
      string jsonPath = @"TestData/AddTakeoffItemWithManuallyEnteredQuantityValues/NewTakeoffItemData.json";
      var json = JsonConvert.SerializeObject(takeoffItemDto, Formatting.Indented);
      File.WriteAllText(jsonPath, json);
    }

    #endregion
  }
}
