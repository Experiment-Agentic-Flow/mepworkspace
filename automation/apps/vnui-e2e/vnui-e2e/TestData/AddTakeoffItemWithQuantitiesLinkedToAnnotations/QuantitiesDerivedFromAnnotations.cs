using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations
{
  public class QuantitiesDerivedFromAnnotations
  {
    public Dictionary<string, decimal> Quantities = new Dictionary<string, decimal>()
    {
      {
        "count", 5m
      },
      {
        "width", 0.94m
      },
      {
        "height", 0.94m
      },
      {
        "perimeter", 3.86m
      },
      {
        "elementSurfaceArea", 1.12m
      }
    };
  }
}
