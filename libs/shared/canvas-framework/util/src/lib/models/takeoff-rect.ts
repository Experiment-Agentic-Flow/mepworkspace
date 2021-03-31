import { Rect } from "fabric/fabric-impl";
import { TakeoffBase } from "./takeoff-base";

export interface TakeoffRect extends Rect, TakeoffBase {
    area: number;
    rawLength: number;
    length: number;
}