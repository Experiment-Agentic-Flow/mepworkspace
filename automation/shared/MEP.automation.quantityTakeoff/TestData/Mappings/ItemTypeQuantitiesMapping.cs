using MEP.automation.quantityTakeoff.Configs;
using System.Collections.Generic;

namespace MEP.automation.quantityTakeoff.TestData.Mappings
{
  public class ItemTypeQuantitiesMapping
  {
    public Dictionary<ItemType, List<Quantity>> ItemTypeToQuantities { get; set; }
  }
}
