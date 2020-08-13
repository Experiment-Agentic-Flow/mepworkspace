import { Mesh8GeometryBuilder, Mesh8TexturedGeometryBuilder, MeshGeometryBuilder, MeshTexturedGeometryBuilder } from "./GeometryBuilders/MeshGeometryBuilder";
import { BRepGeometryBuilder, BRepWithNormalsGeometryBuilder, BRepWithUVGeometryBuilder } from "./GeometryBuilders/BRepGeometryBuilder";
import { GraphicsGeometryBuilder } from "./GeometryBuilders/GraphicsGeometryBuilder";
import { SweptDiskSolidGeometryBuilder } from "./GeometryBuilders/SweptDiskSolidGeometryBuilder";
import { TexturedBillboardGeometryBuilder, BillboardTextGeometryBuilder } from "./GeometryBuilders/BillboardGeometryBuilder";
import { GridGeometryBuilder } from "./GeometryBuilders/GridGeometryBuilder";
import { AlignmentGeometryBuilder } from "./GeometryBuilders/AlignmentGeometryBuilder";
export class GeometryManager {
    constructor(modelId, model, instanceManager, _lodManager) {
        this.model = model;
        this._lodManager = _lodManager;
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
    registerGeometryBuilder(handler) {
        this.geometryBuilders.set(handler.geometryType, handler);
    }
    createEmptyContainer(instanceId) {
        return { instanceId: instanceId, producedType: 1 /* LINE */, geometry: this.createEmptyGeometry() };
    }
    getObject(instanceId, generate) {
        const instance = this.geometry.instances(instanceId);
        const definition = this.geometry.definitions(instance.definitionId());
        const type = definition.type();
        const geometryIndex = definition.index();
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
    getObjectType(geometryType) {
        return this.geometryBuilders.get(geometryType).producedType;
    }
    pick(definition, snapType, ray, frustum) {
        const type = definition.type();
        const geometryIndex = definition.index();
        const gb = this.geometryBuilders.get(type);
        return snapType === 2 /* POINT */ ? gb.pickPoint(geometryIndex, ray, frustum) :
            snapType === 1 /* EDGE */ ? gb.pickEdge(geometryIndex, ray, frustum) :
                snapType === 0 /* SURFACE */ ? gb.pickSurface(geometryIndex, ray) :
                    gb.pick(geometryIndex, ray, frustum);
    }
    createEmptyGeometry() {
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
//# sourceMappingURL=GeometryManager.js.map