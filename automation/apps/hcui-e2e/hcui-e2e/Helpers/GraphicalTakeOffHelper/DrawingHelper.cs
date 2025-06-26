using hcui_e2e.Pages.GraphicalTakeOff;
using MEP.automation.core.Helpers;
using Xunit;

namespace hcui_e2e.Helpers.DrawingHelper
{
  public class DrawingHelper
  {
    private DrawingsPage _drawingsPage;
    private WaitHelper _waitHelper;

    public DrawingHelper(DrawingsPage drawingsPage, WaitHelper waitHelper)
    {
      _drawingsPage = drawingsPage;
      _waitHelper = waitHelper;
    }

    public void ClickScaleDropdownSelectScale(int index, string drawingScale)
    {
      _waitHelper.PowerNap();
      _drawingsPage.ClickDrawingScaleDropdownByIndex(index);
      _waitHelper.PowerNap();
      _drawingsPage.MoveToScaleDropdown();
      _waitHelper.PowerNap();
      _drawingsPage.ClickSpecificScaleInDropdown(drawingScale);
    }

    public void ClickCanvasScaleDropdownSelectScale(int index, string drawingScale)
    {
      _waitHelper.PowerNap();
      _drawingsPage.ClickCanvasScaleDropdownByIndex(index);
      _waitHelper.PowerNap();
      _drawingsPage.MoveDownCanvasScaleDropdown();
      _waitHelper.PowerNap();
      _drawingsPage.ClickSpecficCanvasScaleInDropdown(drawingScale);
    }

    public void AssertNumberOfDrawings(string expectedNumberOfDrawings)
    {
      Assert.Equal(expectedNumberOfDrawings, _drawingsPage.ReturnTextforNumberOfDrawings());
    }
  }
}
