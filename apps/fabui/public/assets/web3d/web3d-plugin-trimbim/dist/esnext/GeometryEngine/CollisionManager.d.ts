import { Model } from "../TrimBim_generated/index.js";
import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { GeometryManager } from "./GeometryManager.js";
import { Vector3 } from "three";
import { Collision } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
export declare class CollisionManager {
    private boundingBoxManager;
    private geometryManager;
    private readonly geometry;
    private readonly entities;
    private readonly instance;
    private readonly definition;
    private readonly capsule;
    minBoundingBoxSize: number;
    constructor(model: Model, boundingBoxManager: BoundingBoxManager, geometryManager: GeometryManager);
    collide: (position: Vector3, displacement: Vector3, capsuleHeight: number, capsuleWidth: number) => Collision;
    private collideInstance;
    collideRay: (position: Vector3, direction: Vector3) => boolean;
}
