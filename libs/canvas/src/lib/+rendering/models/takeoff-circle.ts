import { Circle } from "fabric/fabric-impl";
import { TakeoffBase } from "./takeoff-base";

export interface TakeoffCircle extends Circle, TakeoffBase {
    area: number;
    rawLength: number;
    length: number;
}