import { Drawing } from "libs/drawings/src/lib/models/drawing-model";
import { TakeoffSummary } from "./takeoff-summary.model";
import { Estimate } from "@hcworkspace/data-models/estimate-models";

export interface CompositeObjectView
{
    estimate: Estimate;
    takeoffSummary: TakeoffSummary;
    drawingList: Drawing[];
}

export class CompositeObjectModel implements CompositeObjectView {
  estimate: Estimate;
  takeoffSummary: TakeoffSummary;
  drawingList: Drawing[];
}