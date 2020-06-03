import { Drawing } from "libs/drawings/src/lib/models/drawing-model";
import { TakeoffSummary } from "./takeoff-summary.model";
import { Estimate } from "@hcworkspace/data-models/estimate-models";

export interface CompositeObjectGetView
{
    estimate: Estimate; 
    drawingList: Drawing[];
}

export class CompositeObjectGetModel implements CompositeObjectGetView {
  estimate: Estimate;
  drawingList: Drawing[];
}