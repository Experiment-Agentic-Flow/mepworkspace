namespace hcui_e2e.Model
{
  public class CloseoutLineItemData
  {
    //Final Pricing adjustment
    public string Adjustment { get; set; }

    //Rental Equipments
    public string Equipment { get; set; }
    public string Quantity { get; set; }
    public string RentalLength { get; set; }
    public string RateType { get; set; }
    public string RentalRate { get; set; }
    public string EquipCostInFooter { get; set; }
    public string TotalCostInFooter { get; set; }

    //Direct Labor - Average Crew Rate,General Expenses,Indirect Labor
    public string Cost { get; set; }
    public string Total { get; set; }

    //Direct Labor - Average Crew Rate,Indirect Labor
    public string Burden { get; set; }
    public string Fringe { get; set; }

    //Direct Labor - Average Crew Rate
    public string AvgRatePerManHour { get; set; }
    public string TotalHours { get; set; }
    public string TotalLaborCost { get; set; }

    //Breakdown Factoring
    public string GlobalFactor { get; set; }
    public string GlobalAdjHours { get; set; }
    public string Breakdown { get; set; }
    public string Drawing { get; set; }
    public string DrawingFactor { get; set; }
    public string DrawingAdjHours { get; set; }
    public string GlobalAdjHoursInDrawingBreakdown { get; set; }
    public string TotalDrawingHours { get; set; }
    public string UnfactoredLaborHours { get; set; }
    public string TotalLaborFactor { get; set; }
    public string TotalLaborHoursFactoringFooter { get; set; }
    public string WorkBreakdown { get; set; }
    public string WorkBreakdownFactor { get; set; }
    public string WorkBreakdownAdjHours { get; set; }
    public string GlobalAdjHoursInWorkBreakdown { get; set; }
    public string TotalWorkBreakdownHours { get; set; }
    
    //Sub-Contractors
    public string SubContractorGroup { get; set; }
    public string SubContractorName { get; set; }
    public string Lumpsum { get; set; }
    public string TotalCostSubgroup { get; set; }

    //Rental Equipments and Sub-Contractors
    public string Tax { get; set; }
    public string Overhead { get; set; }
    public string Markup { get; set; }

    //Indirect Labor
    public string Description { get; set; }
    public string Hours { get; set; }
    public string HourlyCost { get; set; }
    public string TotalIndirectLaborHours { get; set; }
    public string TotalIndirectLaborCost { get; set; }

    //Footer
    public string TotalLaborHours { get; set; }
    public string ProjectTotal { get; set; }
    public string GeneralExpense { get; set; }
    public string InitialCostInFooter { get; set; }

    //Final Pricing
    public string MaterialSubTotal { get; set; }
    public string MaterialTotal { get; set; }
    public string PricedItemsTotalCost { get; set; }
    public string LaborSubTotal { get; set; }
    public string LaborTotal { get; set; }
    public string DirectLaborTotalCost { get; set; }
    public string BreakdownFactoringTotalCost { get; set; }
    public string IndirectLaborTotalCost { get; set; }
    public string MaterialTax { get; set; }
    public string MaterialOverhead { get; set; }
    public string MaterialMarkup { get; set; }
    public string LaborTax { get; set; }
    public string LaborOverhead { get; set; }
    public string LaborMarkup { get; set; }
    public string RentalEquipmentAdjustment { get; set; }
    public string GeneralExpensesAdjustment { get; set; }
    public string SubContractorAdjustment { get; set; }
    public string TaxInFooter { get; set; }
    public string OverheadInFooter { get; set; }
    public string MarkupInFooter { get; set; }
  }
}
