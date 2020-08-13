import {
    Mesh8GeometryBuilder,
    Mesh8TexturedGeometryBuilder,
    MeshGeometryBuilder,
    MeshTexturedGeometryBuilder
} from "./GeometryBuilders/MeshGeometryBuilder";
import {
    BRepGeometryBuilder,
    BRepWithNormalsGeometryBuilder,
    BRepWithUVGeometryBuilder
} from "./GeometryBuilders/BRepGeometryBuilder";
import { GraphicsGeometryBuilder } from "./GeometryBuilders/GraphicsGeometryBuilder";
import { SweptDiskSolidGeometryBuilder } from "./GeometryBuilders/SweptDiskSolidGeometryBuilder";
import { Trimble } from "../TrimBim_generated";
import { HitPoint } from "./HitPoint";
import { Geometry, GeometryBuilder, ObjectGeometryContainer } from "./GeometryBuilders/GeometryBuilder";
import { TexturedBillboardGeometryBuilder, BillboardTextGeometryBuilder } from "./GeometryBuilders/BillboardGeometryBuilder";
import { ObjectType } from "../Model/ModelBuilderTypes";
import { TrimbimGeometryType, TrimbimSettings } from "../interfaces";
import { Frustum, Ray } from "./ThreeMath";
import { GridGeometryBuilder } from "./GeometryBuilders/GridGeometryBuilder";
import { AlignmentGeometryBuilder } from "./GeometryBuilders/AlignmentGeometryBuilder";
import { LodManager } from "./LodManager";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { InstanceManager } from "./InstanceManager";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/IIntersection";

export class GeometryManager {
    settings: TrimbimSettings;

    private geometryBuilders: Map<TrimbimGeometryType, GeometryBuilder>;
    private geometry: Fbs.ModelGeometry;

    constructor(modelId: string, public model: Fbs.Model, instanceManager: InstanceManager, private _lodManager: LodManager) {
        this.geometry = model.geometry();
        this.geometryBuilders = new Map();

        this.registerGeometryBuilder(new BRepGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new BRepWithNormalsGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new BRepWithUVGeometryBuilder(this.geometry));

        this.registerGeometryBuilder(new MeshGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new Mesh8GeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new MeshTexturedGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new Mesh8TexturedGeometryBuilder(this.geometry));

        this.registerGeometryBuilder(new GraphicsGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new SweptDiskSolidGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new GridGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new TexturedBillboardGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new BillboardTextGeometryBuilder(this.geometry));
        this.registerGeometryBuilder(new AlignmentGeometryBuilder(modelId, this.geometry, instanceManager, this._lodManager));
    }

    public registerGeometryBuilder(handler: GeometryBuilder): void {
        this.geometryBuilders.set(handler.geometryType, handler);
    }

    private createEmptyContainer(instanceId: number): ObjectGeometryContainer {
        return {instanceId: instanceId, producedType: ObjectType.LINE, geometry: this.createEmptyGeometry()};
    }

    public getObject(instanceId: number, generate: boolean): ObjectGeometryContainer {
        const instance = this.geometry.instances(instanceId);
        const definition = this.geometry.definitions(instance.definitionId());
        const type = definition.type() as any as TrimbimGeometryType;
        const geometryIndex: number = definition.index();

        if (this.settings && this.settings.hiddenLayers && this.settings.hiddenLayers.includes(this.geometry.layers(instance.layerId())))
            return this.createEmptyContainer(instanceId);

        const builder = this.geometryBuilders.get(type);
        if (!builder) {
            console.warn("Unsupported geometry type:", type);
            return this.createEmptyContainer(instanceId);
        }

        const object = builder.getGeometryContainer(geometryIndex, generate);
        object.instanceId = instanceId;
        return object;
    }

    getObjectType(geometryType: TrimbimGeometryType): ObjectType {
        return this.geometryBuilders.get(geometryType).producedType;
    }

    public pick(definition: Fbs.GeometryDefinition, snapType: SnapType, ray: Ray, frustum: Frustum): HitPoint[] {
        const type: number = definition.type();
        const geometryIndex: number = definition.index();

        const gb = this.geometryBuilders.get(type);
        return snapType === SnapType.POINT ? gb.pickPoint(geometryIndex, ray, frustum) :
               snapType === SnapType.EDGE ? gb.pickEdge(geometryIndex, ray, frustum) :
               snapType === SnapType.SURFACE ? gb.pickSurface(geometryIndex, ray) :
               gb.pick(geometryIndex, ray, frustum);
    }

    createEmptyGeometry(): Geometry {
        return {
            indicesLength: 0,
            verticesLength: 0,
            normalsLength: 0,
            uvsLength: 0,
            pointSizesLength: 0,
            indices: new Uint16Array([]),
            vertices: new Float32Array([]),
            normals: new Int16Array([])
        };
    }
}
