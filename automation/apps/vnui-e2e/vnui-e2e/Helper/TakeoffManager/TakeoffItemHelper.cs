using Newtonsoft.Json;
using vnui_e2e.Helper.Common;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;

namespace vnui_e2e.Helper.TakeoffManager
{
  public class TakeoffItemHelper
  {
    private NewTakeoffItemSidePanelPage _newTakeoffItemSidePanelPage;
    private RandomValueHelper _randomValueHelper;

    public TakeoffItemHelper(NewTakeoffItemSidePanelPage newTakeoffItemSidePanelPage, RandomValueHelper randomValueHelper)
    {
      _newTakeoffItemSidePanelPage = newTakeoffItemSidePanelPage;
      _randomValueHelper = randomValueHelper;
    }

    #region

    // Since the Takeoff Items that we create are yet to be persisted to the DB, we do not need to generate unique descriptions for each one
    public void UpdateTakeoffItemDescriptionInJsonFile()
    {
      string jsonPath = @"../../TestData/TakeoffManager/AddNewTakeoffItemData.json";
      var takeoffItemData = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(jsonPath));
      takeoffItemData.Description = _randomValueHelper.RandomString(5);
      var json = JsonConvert.SerializeObject(takeoffItemData, Formatting.Indented);
      File.WriteAllText(jsonPath, json);
    }

    public void EnterItemDetails(TakeoffItemDto takeoffItemDto)
    {
      _newTakeoffItemSidePanelPage.EnterTakeoffItemDescription(takeoffItemDto.Description);
      _newTakeoffItemSidePanelPage.SelectItemType(takeoffItemDto.ItemType);
    }

    #endregion
  }
}
