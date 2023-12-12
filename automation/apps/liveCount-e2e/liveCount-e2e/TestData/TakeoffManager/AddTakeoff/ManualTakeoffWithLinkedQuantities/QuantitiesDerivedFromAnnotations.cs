using MEP.automation.quantityTakeoff.Configs;
using System.Collections.Generic;

namespace vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations
{
  public class QuantitiesDerivedFromAnnotations
  {
    public Dictionary<ItemType, Dictionary<UnitOfMeasure, Dictionary<Quantity, decimal>>> Quantities { get; set; }
  }

  public enum UnitOfMeasure
  {
    Imperial,
    Metric
  }
}
