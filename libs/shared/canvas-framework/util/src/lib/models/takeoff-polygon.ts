import { Polygon } from "fabric/fabric-impl";
import { TakeoffBase } from "./takeoff-base";

export interface TakeoffPolygon extends Polygon, TakeoffBase {
    area: number;
    rawLength: number;
    length: number;
}