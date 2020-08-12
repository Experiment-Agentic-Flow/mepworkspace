import { flatbuffers } from "flatbuffers";
import { Trimble } from "../TrimBim_generated";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import * as interfaces from "@technology/webgl-viewer/dist/esnext/interfaces";
import { UUID } from "../UUID";
import * as THREE from "three";
import * as Utils from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import { TextStyle } from "../interfaces";

export class Generator {

    private b = new flatbuffers.Builder(1024);
    private geometryDefinitions: GeometryDefinition[] = [];
    private geometryDefinitionsMap = new Map<Fbs.GeometryType, number[]>();
    private instances: Instance[] = [];
    private instancesMap = new Map<Fbs.IdentifierType, number[]>();
    private materials: Material[] = [];
    private textures: Texture[] = [];
    private textStyles: TextStyle[] = [];
    private stringIdentifiers: string[] = [];
    private guidIdentifiers: UUID[] = [];

    constructor() {
        Object.values(Fbs.GeometryType).forEach(v => {
            const i = v as Fbs.GeometryType;
            if (!isNaN(i)) this.geometryDefinitionsMap.set(i, []);
        });
        Object.values(Fbs.IdentifierType).forEach(v => {
            const i = v as Fbs.IdentifierType;
            if (!isNaN(i)) this.instancesMap.set(i, []);
        });
    }

    public get definitionCount(): number {
        return this.geometryDefinitions.length;
    }

    public addMaterial(material: Material): number {
        this.materials.push(Object.assign({textureId: -1, color: {r: 255, g: 255, b: 255, a: 255}}, material));
        return this.materials.length - 1;
    }

    public addTexture(texture: Texture): number {
        this.textures.push(texture);
        return this.textures.length - 1;
    }

    public addTextStyle(textStyle: TextStyle): number {
        this.textStyles.push(textStyle);
        return this.textStyles.length - 1;
    }

    public addInstance(definitionId: number, materialId: number, position: interfaces.Vector3, givenId?: string|UUID): Identifier {
        if (definitionId >= this.geometryDefinitions.length)
            throw new Error(`Definition ${ definitionId } does not exist.`);
        let idType = Fbs.IdentifierType.None;
        if (givenId && typeof givenId === "string") {
            idType = Fbs.IdentifierType.String;
            if (this.stringIdentifiers.indexOf(givenId) >= 0)
                throw new Error(`String ID '${ givenId }' has already been defined.`);
            this.stringIdentifiers.push(givenId);
        }
        if (givenId && (givenId as UUID).type === "UUID") {
            idType = Fbs.IdentifierType.Guid;
            if (this.guidIdentifiers.find(guid => guid.equals(givenId as UUID)))
                throw new Error(`GUID '${ givenId.toString() }' has already been defined.`);
            this.guidIdentifiers.push(givenId as UUID);
        }

        this.instances.push({
            idIndex: this.instancesMap.get(idType).length,
            idType: idType,
            definitionId: definitionId,
            materialId: materialId,
            globalPlacement: position,
        } as Instance);
        this.instancesMap.get(idType).push(this.instances.length - 1);

        if (idType === Fbs.IdentifierType.String || idType === Fbs.IdentifierType.Guid) return givenId;
        else return this.instancesMap.get(idType).length - 1;
    }

    /**
     * Adds a geometry definition to the generator.
     * NB: Any methods that add geometry definitions need to do so using this method.
     * @param def The GeometryDefinition to be added.
     */
    private addDefinition(def: GeometryDefinition): number {
        const typeSpecificIndex = this.geometryDefinitionsMap.get(def.type).length;
        const globalIndex = this.geometryDefinitions.length;
        def.index = typeSpecificIndex;
        this.geometryDefinitions.push(def);
        this.geometryDefinitionsMap.get(def.type).push(globalIndex);
        return globalIndex;
    }

    public addTriangleMeshDefinition(positions: interfaces.Vector3[], normals: interfaces.Vector3[], vertices: IndexedVertex[], indices: number[]): number {
        const t = new TriangleMesh();
        t.positions = positions;
        t.normals = normals;
        t.vertices = vertices;
        t.indices = indices;
        return this.addDefinition(t);
    }

    public addTriangleDefinition(v1: interfaces.Vector3, v2: interfaces.Vector3, v3: interfaces.Vector3): number {
        const t = new TriangleMesh();

        t.positions = [v1, v2, v3];

        const vv1 = new THREE.Vector3(v1.x, v1.y, v1.z);
        const vv2 = new THREE.Vector3(v2.x, v2.y, v2.z);
        const vv3 = new THREE.Vector3(v3.x, v3.y, v3.z);
        const normal = vv2.sub(vv1).cross(vv3.sub(vv1)).normalize();
        t.normals = [{x: normal.x, y: normal.y, z: normal.z}];

        t.vertices = [
            {positionIndex: 0, normalIndex: 0},
            {positionIndex: 1, normalIndex: 0},
            {positionIndex: 2, normalIndex: 0},
        ];

        t.indices = [0,1,2];

        return this.addDefinition(t);
    }

    public addBillboardDefinition(width: number = 64, height: number = 64, worldUnits: boolean = false): number {
        const p = new TexturedBillboard();
        p.leftUpXY = { x: -width/2, y: height/2 };
        p.leftUpUV = { x: 0, y: 0 };
        p.rightDownXY = {x: width/2, y: -height/2 };
        p.rightDownUV = { x: 1, y: 1};
        p.IsInWorldUnits = worldUnits;
        return this.addDefinition(p);
    }

    public addBillboardTextDefinition(text: string, textStyleId: number): number {
        const t = new BillboardText();
        t.text = text;
        t.textStyleId = textStyleId;
        return this.addDefinition(t);
    }

    public generate(): ArrayBuffer {

        if (this.instances.length === 0) throw new Error("At least one valid instance needs to be defined.");

        const b = this.b;

        let modelPropertiesOffset;
        {   // Model Properties:

            const mp_children = {
                angleMeasures:              Fbs.ModelProperties.createAngleMeasuresVector(b, []),
                areaMeasures:               Fbs.ModelProperties.createAreaMeasuresVector(b, []),
                dateTimeValues:             Fbs.ModelProperties.createDateTimeValuesVector(b, []),
                definitions:                Fbs.ModelProperties.createDefinitionsVector(b, []),
                descriptions:               Fbs.ModelProperties.createDescriptionsVector(b, []),
                doubleValues:               Fbs.ModelProperties.createDoubleValuesVector(b, []),
                histories:                  null as number,
                lengthMeasures:             Fbs.ModelProperties.createLengthMeasuresVector(b, []),
                massMeasures:               Fbs.ModelProperties.createMassMeasuresVector(b, []),
                names:                      Fbs.ModelProperties.createNamesVector(b, []),
                objectTypes:                Fbs.ModelProperties.createObjectTypesVector(b, []),
                owners:                     Fbs.ModelProperties.createOwnersVector(b, []),
                productBindings:            null as number,
                products:                   null as number,
                propertyNames:              Fbs.ModelProperties.createPropertyNamesVector(b, []),
                propertySetBindings:        Fbs.ModelProperties.createPropertySetBindingsVector(b, []),
                propertySetNames:           Fbs.ModelProperties.createPropertySetNamesVector(b, []),
                stringValues:               Fbs.ModelProperties.createStringValuesVector(b, []),
                volumeMeasures:             Fbs.ModelProperties.createVolumeMeasuresVector(b, []),
            };
            Fbs.ModelProperties.startHistoriesVector(b, 0); mp_children.histories = b.endVector();
            Fbs.ModelProperties.startProductBindingsVector(b, 0); mp_children.productBindings = b.endVector();
            Fbs.ModelProperties.startProductsVector(b, 0); mp_children.products = b.endVector();

            Fbs.ModelProperties.startModelProperties(b);
            Fbs.ModelProperties.addAngleMeasures(b,                 mp_children.angleMeasures);
            Fbs.ModelProperties.addAreaMeasures(b,                  mp_children.areaMeasures);
            Fbs.ModelProperties.addDateTimeValues(b,                mp_children.dateTimeValues);
            Fbs.ModelProperties.addDefinitions(b,                   mp_children.definitions);
            Fbs.ModelProperties.addDescriptions(b,                  mp_children.descriptions);
            Fbs.ModelProperties.addDoubleValues(b,                  mp_children.doubleValues);
            Fbs.ModelProperties.addHistories(b,                     mp_children.histories);
            Fbs.ModelProperties.addLengthMeasures(b,                mp_children.lengthMeasures);
            Fbs.ModelProperties.addMassMeasures(b,                  mp_children.massMeasures);
            Fbs.ModelProperties.addNames(b,                         mp_children.names);
            Fbs.ModelProperties.addObjectTypes(b,                   mp_children.objectTypes);
            Fbs.ModelProperties.addOwners(b,                        mp_children.owners);
            Fbs.ModelProperties.addProductBindings(b,               mp_children.productBindings);
            Fbs.ModelProperties.addProducts(b,                      mp_children.products);
            Fbs.ModelProperties.addPropertyNames(b,                 mp_children.propertyNames);
            Fbs.ModelProperties.addPropertySetBindings(b,           mp_children.propertySetBindings);
            Fbs.ModelProperties.addPropertySetNames(b,              mp_children.propertySetNames);
            Fbs.ModelProperties.addStringValues(b,                  mp_children.stringValues);
            Fbs.ModelProperties.addVolumeMeasures(b,                mp_children.volumeMeasures);

            modelPropertiesOffset = Fbs.ModelProperties.endModelProperties(b);
        }

        let modelEntitiesOffset;
        {   // Model Entities:

            const me_children = {
                entities:                       null as number,
                hierarchies:                    null as number,
                guidIdentifiers:                null as number,
                stringIdentifiers:              Fbs.ModelEntities.createStringIdentifiersVector(b, this.stringIdentifiers.map(id => b.createString(id))),
                spatialHashIdentifiers:         null as number,
                dwgHandleIdentifiers:           Fbs.ModelEntities.createDwgHandleIdentifiersVector(b, []),
                entityClasses:                  Fbs.ModelEntities.createEntityClassesVector(b, [b.createString("Class")]),
            };
            Fbs.ModelEntities.startHierarchiesVector(b, 0);             me_children.hierarchies = b.endVector();
            Fbs.ModelEntities.startSpatialHashIdentifiersVector(b, 0);  me_children.spatialHashIdentifiers = b.endVector();

            // Entities:
            Fbs.ModelEntities.startEntitiesVector(b, this.instances.length);
            Generator.forEachRev(this.instances, (e, i) => {
                Fbs.Entity.createEntity(
                    b,
                    e.idType,
                    e.idIndex, 0,
                    e.globalPlacement.x, e.globalPlacement.y, e.globalPlacement.z,
                    1, 0, 0,
                    0, 1, 0
                );
            });
            me_children.entities = b.endVector();

            // GUID identifiers:
            Fbs.ModelEntities.startGuidIdentifiersVector(b, this.guidIdentifiers.length);
            this.guidIdentifiers.forEach(guid => this.generateGuid(guid));
            me_children.guidIdentifiers = b.endVector();

            Fbs.ModelEntities.startModelEntities(b);
            Fbs.ModelEntities.addEntities(b,                    me_children.entities);
            Fbs.ModelEntities.addHierarchies(b,                 me_children.hierarchies);
            Fbs.ModelEntities.addGuidIdentifiers(b,             me_children.guidIdentifiers);
            Fbs.ModelEntities.addStringIdentifiers(b,           me_children.stringIdentifiers);
            Fbs.ModelEntities.addSpatialHashIdentifiers(b,      me_children.spatialHashIdentifiers);
            Fbs.ModelEntities.addDwgHandleIdentifiers(b,        me_children.dwgHandleIdentifiers);
            Fbs.ModelEntities.addEntityClasses(b,               me_children.entityClasses);
            modelEntitiesOffset = Fbs.ModelEntities.endModelEntities(b);
        }

        const modelGeometry: flatbuffers.Offset = this.generateModelGeometries();

        const mapConversionsOffset = Fbs.Model.createMapConversionsVector(b, []);
        const metadataOffset = Fbs.Model.createMetadataVector(b, []);

        // Model
        Trimble.Technology.TrimBim.Fbs.Model.startModel(b);
        Fbs.Model.addEntities(b, modelEntitiesOffset);
        Fbs.Model.addProperties(b, modelPropertiesOffset);
        Fbs.Model.addMapConversions(b, mapConversionsOffset);
        Fbs.Model.addMetadata(b, metadataOffset);
        Fbs.Model.addGeometry(b, modelGeometry);

        const modelOffset = Fbs.Model.endModel(b);
        Fbs.Model.finishModelBuffer(b, modelOffset);

        const res = b.asUint8Array().slice();

        return res.buffer;
    }

    private generateModelGeometries(): flatbuffers.Offset {
        const b = this.b;

        const mg_children = {
            alignmentCurves: Fbs.ModelGeometry.createAlignmentCurvesVector(b, []),
            billboards: Fbs.ModelGeometry.createBillboardsVector(b, []),
            billboardTexts: this.generateBillboardTexts(),
            bolts: Fbs.ModelGeometry.createBoltsVector(b, []),
            bReps: Fbs.ModelGeometry.createBRepsVector(b, []),
            bRepWithNormals: Fbs.ModelGeometry.createBRepWithNormalsVector(b, []),
            bRepWithUVs: Fbs.ModelGeometry.createBRepWithUVsVector(b, []),
            coordinateGeometryPoints: Fbs.ModelGeometry.createCoordinateGeometryPointsVector(b, []),
            definitions: null as number,
            graphicsContainers: Fbs.ModelGeometry.createGraphicsContainersVector(b, []),
            gridLineContainers: Fbs.ModelGeometry.createGridLineContainersVector(b, []),
            instances: null as number,
            layers: null as number,
            localPlacements: null as number,
            surfaceMaterials: null as number,
            sweptDiskSolids: Fbs.ModelGeometry.createSweptDiskSolidsVector(b, []),
            textStyles: null as number,
            texturedBillboards: this.generateTexturedBillboards(),
            texturedTriangleMeshes: Fbs.ModelGeometry.createTexturedTriangleMeshesVector(b, []),
            texturedTriangleMeshes8: Fbs.ModelGeometry.createTexturedTriangleMeshes8Vector(b, []),
            textures: null as number,
            triangleMeshes: this.generateTriangleMeshes(),
            triangleMeshes8: Fbs.ModelGeometry.createTriangleMeshes8Vector(b, []),
        };

        Fbs.ModelGeometry.startLocalPlacementsVector(b, 1);
        Fbs.Placement3.createPlacement3(b, 0,0,0, 1,0,0, 0,1,0);
        mg_children.localPlacements = b.endVector();

        // Surface materials:
        Fbs.ModelGeometry.startSurfaceMaterialsVector(b, this.materials.length);
        Generator.forEachRev(this.materials, (m, i) => {
            Fbs.SurfaceMaterial.createSurfaceMaterial(b, m.color.r, m.color.g, m.color.b, m.color.a, m.textureId, Fbs.Sidedness.Double, Fbs.LineStyle.Normal, 0, 0);
        });
        mg_children.surfaceMaterials = b.endVector();

        {   // Layers
            const layerName0Offset = b.createString("Layer");
            mg_children.layers = Fbs.ModelGeometry.createLayersVector(b, [layerName0Offset]);
        }

        // Instances
        Fbs.ModelGeometry.startInstancesVector(b, this.instances.length);
        Generator.forEachRev(this.instances, (e, i) => {
            Fbs.GeometryInstance.createGeometryInstance(b, 0, i, e.definitionId, e.materialId, 0);
        });
        mg_children.instances = b.endVector();

        // Definitions
        Fbs.ModelGeometry.startDefinitionsVector(b, this.definitionCount);
        Generator.forEachRev(this.geometryDefinitions, (def, i) => {
            const bb = def.boundingBox;
            Fbs.GeometryDefinition.createGeometryDefinition(b, def.type, def.index, bb.min.x,bb.min.y,bb.min.z, bb.max.x,bb.max.y,bb.max.z);
        });
        mg_children.definitions = b.endVector();

        {   // TextStyles
            const fontOffsets = this.textStyles.map(ts => b.createString(ts.font || ""));
            const textStyles = this.textStyles.map((ts, i) => {
                Fbs.TextStyle.startTextStyle(b);
                Fbs.TextStyle.addFont(b, fontOffsets[i]);
                Fbs.TextStyle.addSize(b, ts.size || 0);
                Fbs.TextStyle.addOptions(b, 0);
                Fbs.TextStyle.addVerticalAlign(b, ts.verticalAlign || 0);
                Fbs.TextStyle.addHorizontalAlign(b, ts.horizontalAlign || 0);
                Fbs.TextStyle.addRotationAngle(b, 0);
                Fbs.TextStyle.addLayout(b, Fbs.LayoutType.LeftToRight);
                Fbs.TextStyle.addAlignment(b, ts.alignment || Fbs.AlignmentType.LeftTop);
                Fbs.TextStyle.addMaxAutoScale(b, 0);
                Fbs.TextStyle.addVerticalDistanceToObject(b, 0);
                return Fbs.TextStyle.endTextStyle(b);
            });
            mg_children.textStyles = Fbs.ModelGeometry.createTextStylesVector(b, textStyles);
        }

        {   // Textures
            const textureOffsets: number[] = [];
            this.textures.forEach((t,i) => {
                const bytesOffset = Fbs.Texture.createBytesVector(b, t.bytes);
                Fbs.Texture.startTexture(b);
                Fbs.Texture.addType(b, t.type);
                Fbs.Texture.addBytes(b, bytesOffset);
                textureOffsets.push(Fbs.Texture.endTexture(b));
            });
            mg_children.textures = Fbs.ModelGeometry.createTexturesVector(b, textureOffsets);
        }

        Fbs.ModelGeometry.startModelGeometry(b);
        Fbs.ModelGeometry.addAlignmentCurves(b, mg_children.alignmentCurves);
        Fbs.ModelGeometry.addBillboards(b, mg_children.billboards);
        Fbs.ModelGeometry.addBillboardTexts(b, mg_children.billboardTexts);
        Fbs.ModelGeometry.addBolts(b, mg_children.bolts);
        Fbs.ModelGeometry.addBReps(b, mg_children.bReps);
        Fbs.ModelGeometry.addBRepWithNormals(b, mg_children.bRepWithNormals);
        Fbs.ModelGeometry.addBRepWithUVs(b, mg_children.bRepWithUVs);
        Fbs.ModelGeometry.addCoordinateGeometryPoints(b, mg_children.coordinateGeometryPoints);
        Fbs.ModelGeometry.addDefinitions(b, mg_children.definitions);
        Fbs.ModelGeometry.addGraphicsContainers(b, mg_children.graphicsContainers);
        Fbs.ModelGeometry.addGridLineContainers(b, mg_children.gridLineContainers);
        Fbs.ModelGeometry.addInstances(b, mg_children.instances);
        Fbs.ModelGeometry.addLayers(b, mg_children.layers);
        Fbs.ModelGeometry.addLocalPlacements(b, mg_children.localPlacements);
        Fbs.ModelGeometry.addSurfaceMaterials(b, mg_children.surfaceMaterials);
        Fbs.ModelGeometry.addSweptDiskSolids(b, mg_children.sweptDiskSolids);
        Fbs.ModelGeometry.addTextStyles(b, mg_children.textStyles);
        Fbs.ModelGeometry.addTexturedBillboards(b, mg_children.texturedBillboards);
        Fbs.ModelGeometry.addTexturedTriangleMeshes(b, mg_children.texturedTriangleMeshes);
        Fbs.ModelGeometry.addTexturedTriangleMeshes8(b, mg_children.texturedTriangleMeshes8);
        Fbs.ModelGeometry.addTextures(b, mg_children.textures);
        Fbs.ModelGeometry.addTriangleMeshes(b, mg_children.triangleMeshes);
        Fbs.ModelGeometry.addTriangleMeshes8(b, mg_children.triangleMeshes8);

        return Fbs.ModelGeometry.endModelGeometry(b);
    }

    private generateTriangleMeshes(): flatbuffers.Offset {
        const b = this.b;
        const triangleMeshIds = this.geometryDefinitionsMap.get(Fbs.GeometryType.TriangleMesh);
        const triangleMeshOffsets: number[] = [];
        triangleMeshIds.forEach(i => {
            const tm = this.geometryDefinitions[i] as TriangleMesh;

            Fbs.TriangleMesh.startPositionsVector(b, tm.positions.length);
            Generator.forEachRev(tm.positions, p => {
                Fbs.Vec3f.createVec3f(b, p.x, p.y, p.z);
            });
            const positionsOffset = b.endVector();

            Fbs.TriangleMesh.startNormalsVector(b, tm.normals.length);
            Generator.forEachRev(tm.normals, n => {
                Fbs.Vec3f.createVec3f(b, n.x, n.y, n.z);
            });
            const normalsOffset = b.endVector();

            Fbs.TriangleMesh.startVerticesVector(b, tm.vertices.length);
            Generator.forEachRev(tm.vertices, v => {
                Fbs.IndexedVertex.createIndexedVertex(b, v.positionIndex, v.normalIndex);
            });
            const verticesOffset = b.endVector();

            const indicesOffset = Fbs.TriangleMesh.createIndicesVector(b, tm.indices);

            Fbs.TriangleMesh.startTriangleMesh(b);
            Fbs.TriangleMesh.addPositions(b, positionsOffset);
            Fbs.TriangleMesh.addNormals(b, normalsOffset);
            Fbs.TriangleMesh.addVertices(b, verticesOffset);
            Fbs.TriangleMesh.addIndices(b, indicesOffset);
            triangleMeshOffsets.push(Fbs.TriangleMesh.endTriangleMesh(b));

        });
        return Fbs.ModelGeometry.createTriangleMeshesVector(b, triangleMeshOffsets);
    }

    private generateTexturedBillboards(): flatbuffers.Offset {
        const b = this.b;
        const texturedBillboardIds = this.geometryDefinitionsMap.get(Fbs.GeometryType.TexturedBillboard);
        Fbs.ModelGeometry.startTexturedBillboardsVector(b, texturedBillboardIds.length);
        Generator.forEachRev(texturedBillboardIds, i => {
            const tb = this.geometryDefinitions[i] as TexturedBillboard;
            Fbs.TexturedBillboard.createTexturedBillboard(b, tb.leftUpXY.x, tb.leftUpXY.y, tb.leftUpUV.x, tb.leftUpUV.y, tb.rightDownXY.x, tb.rightDownXY.y, tb.rightDownUV.x, tb.rightDownUV.y, tb.IsInWorldUnits);
        });
        return b.endVector();
    }

    private generateBillboardTexts(): flatbuffers.Offset {
        const b = this.b;
        const billboardTextIds = this.geometryDefinitionsMap.get(Fbs.GeometryType.BillboardText);
        const strings = billboardTextIds.map(id => {
            const bt = this.geometryDefinitions[id] as BillboardText;
            return b.createString(bt.text);
        });
        const billboardTexts = billboardTextIds.map((id,i) => {
            const bt = this.geometryDefinitions[id] as BillboardText;
            Fbs.BillboardText.startBillboardText(b);
            Fbs.BillboardText.addTextStyleId(b, bt.textStyleId);
            Fbs.BillboardText.addText(b, strings[i]);
            return Fbs.BillboardText.endBillboardText(b);
        });
        return Fbs.ModelGeometry.createBillboardTextsVector(b, billboardTexts);
    }

    private generateGuid(uuid: UUID): flatbuffers.Offset {
        const b = this.b;
        return Fbs.Guid.createGuid(b,
            uuid.data[3] << 24 | uuid.data[2] << 16 | uuid.data[1] << 8 | uuid.data[0],
            uuid.data[5] << 8 | uuid.data[4],
            uuid.data[7] << 8 | uuid.data[6],
            uuid.data[8],
            uuid.data[9],
            uuid.data[10],
            uuid.data[11],
            uuid.data[12],
            uuid.data[13],
            uuid.data[14],
            uuid.data[15]
        );
    }



    /**
     * Helper: Performs a backwards forEach on an array
     * @param arr The array
     * @param f The function to be applied
     */
    private static forEachRev<T>(arr: T[], f: (e: T, i?: number) => void): void {
        for (let i=arr.length-1; i>=0; --i) f(arr[i], i);
    }

    /**
     * Helper: Loads a binary file from the given url and reads its bytes.
     * @param src The path to read the file from
     */
    static async loadBinaryFile(src: string): Promise<Uint8Array> {
        return new Promise((resolve, reject) => {
            const r = new XMLHttpRequest();
            r.open("GET", src, true);
            r.withCredentials = true;
            r.responseType = "arraybuffer";
            r.onload = () => {
                const arrayBuffer = r.response;
                if (arrayBuffer) {
                    const byteArray = new Uint8Array(arrayBuffer);
                    resolve(byteArray);
                } else {
                    reject("Error loading file");
                }
            };
            r.send(null);
        });
    }

}



interface GeometryDefinition {
    type: Fbs.GeometryType,
    index: number,
    boundingBox: interfaces.Box3;
}

/**
 * Entity id. NB: Currently only None and String are supported, given types number and string,
 * respectively.
 */
type Identifier = number|string|UUID;

/**
 * Represents both a trb GeometryInstance and Entity (in this implementation, these have
 * a one-to-one relationship to each other).
 */
interface Instance {
    idIndex: number,    // The idType-specific index of the ID of the entity corresponding to this instance.
    idType: Fbs.IdentifierType,
    definitionId: number,
    materialId: number,
    globalPlacement: interfaces.Vector3,
}

export interface Material {
    textureId: number,
    color: interfaces.ColorRGBA255,
}

export interface Texture {
    bytes: Uint8Array,
    type: Trimble.Technology.TrimBim.Fbs.TextureType,
}

interface IndexedVertex {
    positionIndex: number;
    normalIndex: number;
}



class TexturedBillboard implements GeometryDefinition {
    index: -1;

    leftUpXY: interfaces.Vector2;
    leftUpUV: interfaces.Vector2;
    rightDownXY: interfaces.Vector2;
    rightDownUV: interfaces.Vector2;
    IsInWorldUnits: boolean;

    get type(): Fbs.GeometryType {
        return Fbs.GeometryType.TexturedBillboard;
    }

    get boundingBox(): interfaces.Box3 {
        return {min: Utils.Vector3Const.zero, max: Utils.Vector3Const.zero};
    }
}

class BillboardText implements GeometryDefinition {
    index: -1;
    textStyleId: number;
    text: string;
    get type(): Fbs.GeometryType {
        return Fbs.GeometryType.BillboardText;
    }
    get boundingBox(): interfaces.Box3 {
        return {min: Utils.Vector3Const.zero, max: Utils.Vector3Const.zero};
    }
}

class TriangleMesh implements GeometryDefinition {
    index: -1;

    positions: interfaces.Vector3[];
    normals: interfaces.Vector3[];
    vertices: IndexedVertex[];
    indices: number[];

    get type(): Fbs.GeometryType {
        return Fbs.GeometryType.TriangleMesh;
    }

    get boundingBox(): interfaces.Box3 {
        if (this.positions.length === 0)
            return {min: Utils.Vector3Const.zero, max: Utils.Vector3Const.zero} as interfaces.Box3;
        const min = this.positions.reduce((a,b) => ({
            x: Math.min(a.x, b.x),
            y: Math.min(a.y, b.y),
            z: Math.min(a.z, b.z),
        }));
        const max = this.positions.reduce((a,b) => ({
            x: Math.max(a.x, b.x),
            y: Math.max(a.y, b.y),
            z: Math.max(a.z, b.z),
        }));
        return {min: min, max: max};
    }
}
