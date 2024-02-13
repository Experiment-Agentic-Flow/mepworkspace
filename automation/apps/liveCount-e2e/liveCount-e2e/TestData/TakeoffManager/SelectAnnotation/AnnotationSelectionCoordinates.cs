using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace liveCount_e2e.TestData.TakeoffManager.SelectAnnotation
{
  public class AnnotationSelectionCoordinates
  {
    // The coordinates to click and drag the mouse from one location to another to select an annotation
    // The coordinates should be in the following order: [x1, y1, x2, y2]
    public int[] MouseDragCoordinates { get; set; }
  }
}
