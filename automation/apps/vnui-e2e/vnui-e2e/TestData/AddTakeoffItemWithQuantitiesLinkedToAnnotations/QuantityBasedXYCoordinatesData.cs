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
          100, 100,
          200, 200
        }
      },
      {
        "height", new List<int>
        {
          150, 150,
          250, 250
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
          85, 150,
          290, 100,
          200, 290,
          85, 290
        }
      }
    };
  }
}
