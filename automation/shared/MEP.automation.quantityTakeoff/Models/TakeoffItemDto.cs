using MEP.automation.quantityTakeoff.Configs;
using System.Collections.Generic;

namespace MEP.automation.quantityTakeoff.Models
{
  public class TakeoffItemDto
  {
    public string Description { get; set; }
    public ItemType ItemType { get; set; }
    public Dictionary<Quantity, decimal> Quantities { get; set; }
    public int Count { get; set; }
  }
}
