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
        "width", 0.69m
      },
      {
        "height", 0.67m
      },
      {
        "perimeter", 3.86m
      },
      {
        "elementSurfaceArea", 0.06m
      }
    };
  }
}
