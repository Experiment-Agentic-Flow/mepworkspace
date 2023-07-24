using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations
{
  public class QuantityBasedXYCoordinatesData
  {

    public Dictionary<string, List<int>> QuantityBasedCanvasCoordinatesData = new Dictionary<string, List<int>>()
    {
      {
        "count", new List<int>
        {
          85, 85,
          100, 85,
          150, 85,
          200, 85,
          250, 85
        }
      },
      {
        "width", new List<int>
        {
          25, 100,
          50, 200
        }
      },
      {
        "height", new List<int>
        {
          10, 150,
          25, 250
        }
      },
      {
        "perimeter", new List<int>
        {
          85, 300,
          300, 85,
          200, 250,
          85, 250
        }
      },
      {
        "elementSurfaceArea", new List<int>
        {
          75, 150,
          150, 75,
          100, 150,
          85, 175
        }
      }
    };
  }
}
