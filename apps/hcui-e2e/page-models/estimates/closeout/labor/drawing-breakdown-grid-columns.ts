export interface DrawingBreakdownGridColumns {
    Drawing,
    InitialHours,
    DrawingFactor,
    DrawingAdjHours,
    GlobalAdjHours,
    TotalDrawingHours
}

export const DrawingBreakdownUSElectricalGridColumns: DrawingBreakdownGridColumns = {
    Drawing: '',
    InitialHours: 'initialHours',
    DrawingFactor: 'factor',
    DrawingAdjHours: 'adjHoursDisplay',
    GlobalAdjHours: 'globalAdjHoursDisplay',
    TotalDrawingHours: 'totalHours'
}
