export interface WorkBreakdownTree {
    id: string;
    name: string;
    color: string;
    description?: string;
}

export const WBS_CATEGORIES_COLORS: { [treeName: string]: string } = {
    "Work Breakdown": "#363545",
    "WorkBreakdown2": "#009AD9",
    "WorkBreakdown3": "#FFBE00",
    "WorkBreakdown4": "#A45DC3",
    "WorkBreakdown5": "#5AB178",
    "WorkBreakdown6": "#ED3B4F",
};
