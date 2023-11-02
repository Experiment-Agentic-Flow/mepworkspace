using MEP.automation.quantityTakeoff.Configs;

namespace MEP.automation.quantityTakeoff.Models
{
  public class TakeoffItemDto
  {
    public string Description { get; set; }
    public ItemType ItemType { get; set; }
    public Dictionary<Quantity, decimal> Quantities { get; set; }
  }
}
