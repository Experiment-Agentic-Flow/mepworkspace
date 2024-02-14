using liveCount_e2e.TestData.LinkedArea;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using vnui_e2e.TestData.TakeoffManagerGridColumns;
using Xunit;

namespace liveCount_e2e.TakeoffManager.TakeoffManagerViews
{
  [Binding]
  public class AnnotationsStepDefinitions
  {
    private readonly bool _isMetric;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private QuantitiesDerivedFromAnnotations quantitiesDerivedFromAnnotations = JsonConvert.DeserializeObject<QuantitiesDerivedFromAnnotations>(File.ReadAllText(@"../../../TestData/TakeoffManager/AddTakeoff/ManualTakeoffWithLinkedQuantities/QuantitiesDerivedFromAnnotations.json"));
    
    public AnnotationsStepDefinitions(
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage)
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the linked annotation should become highlighted")]
    public void ThenTheLinkedAnnotationShouldBecomeHighlighted()
    {
      Assert.Equal("Count", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      decimal countValue = quantitiesDerivedFromAnnotations.Quantities[ItemType.Window][_isMetric ? UnitOfMeasure.Metric : UnitOfMeasure.Imperial][Quantity.count];
      Assert.Equal((int)countValue + " of " + (int)countValue, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
    }
  }
}
