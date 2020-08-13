import { ClusterManager } from "../ClusterManager";
import { InstanceManager } from "../InstanceManager";
import { GeometryManager } from "../GeometryManager";
import { Trimble } from "../../TrimBim_generated";
import { Frustum, Vector3 } from "../ThreeMath";
import { LodManager } from "../LodManager";
export declare class ModelBuilderWorker {
    private modelId;
    private cm;
    private im;
    private geom;
    private lodManager;
    model: Trimble.Technology.TrimBim.Fbs.Model;
    private geometry;
    private enabled;
    constructor(modelId: string, cm: ClusterManager, im: InstanceManager, geom: GeometryManager, lodManager: LodManager, model: Trimble.Technology.TrimBim.Fbs.Model);
    buildGeometryForCamera(frustum: Frustum, position: Vector3): void;
    private cameraFrustum;
    private cameraPosition;
    private clustersProcessedForCurrentCamera;
    private updateFinishedSent;
    private startGeometryUpdateLoop;
    forceUpdate(): void;
    dispose(): void;
    private setCameraForGeometryUpdate;
    private getLodLevel;
}
