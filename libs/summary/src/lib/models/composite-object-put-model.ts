import { Drawing } from "libs/drawings/src/lib/models/drawing-model";
import { TakeoffSummary } from "./takeoff-summary.model";
import { Estimate } from "@hcworkspace/data-models/estimate-models";

export interface CompositeObjectPutView
{
    estimate: Estimate;
    takeoffSummary: TakeoffSummary;
    drawingList: Drawing[];
}

export class CompositeObjectPutModel implements CompositeObjectPutView {
  estimate: Estimate;
  takeoffSummary: TakeoffSummary;
  drawingList: Drawing[];
}