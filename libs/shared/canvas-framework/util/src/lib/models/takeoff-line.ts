import { Line } from "fabric/fabric-impl";
import { TakeoffBase } from "./takeoff-base";

export interface TakeoffLine extends Line, TakeoffBase {
    isIsometric: boolean;
}