import { SurfaceSmoothingGeometryBuilder } from "./SurfaceSmoothingGeometryBuilder.js";
import { Frustum, Ray, Vector3 } from "three";
import { BRep, BRepWithNormal, BRepWithUV, InnerWire, OuterWire, TexturedTriangleMesh, TexturedTriangleMesh8, TriangleMesh, TriangleMesh8 } from "../../TrimBim_generated/index.js";
import { HitPoint } from "../worker-interfaces.js";
import { Checksum } from "@technology/web3d/dist/esnext/Helpers/Checksum.js";
export type CenterPickableMeshGeometry = TriangleMesh | TriangleMesh8 | TexturedTriangleMesh | TexturedTriangleMesh8;
export type CenterPickableBRepGeometry = BRep | BRepWithUV | BRepWithNormal;
export type CenterPickableGeometry = CenterPickableMeshGeometry | CenterPickableBRepGeometry;
export declare abstract class CenterPickableGeometryBuilder extends SurfaceSmoothingGeometryBuilder {
    protected faceCenterPickableMap: Map<number, boolean>;
    abstract pickCenterPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    abstract getVertex(geometry: CenterPickableGeometry, i: number, out: Vector3): void;
    get checkSum(): Checksum;
    get modelIDHash(): number;
    protected isFaceCenterPickable(geometry: CenterPickableGeometry, geometryIndex: number, center: Vector3, indexArray: number[], wire: OuterWire | InnerWire): boolean;
    protected isCircularFace: (geometry: CenterPickableGeometry, center: Vector3, indexArray: number[], wire: OuterWire | InnerWire) => boolean;
    protected findCenterOnTriangulatedSurface: (geometry: CenterPickableGeometry, callback: (center: Vector3, indexArray: number[], wire: OuterWire | InnerWire) => void) => void;
    private findTrianglesOnSamePlane;
}
