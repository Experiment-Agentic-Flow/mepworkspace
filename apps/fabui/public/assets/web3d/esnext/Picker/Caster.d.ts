import { Vector2, Raycaster, Frustum } from "three";
export declare class Caster extends Raycaster {
    screenPosition: Vector2;
    frustum: Frustum;
    snapDistance: number;
    constructor();
}
