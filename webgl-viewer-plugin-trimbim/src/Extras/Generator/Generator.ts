import { Offset, Builder } from "flatbuffers";
import * as Fbs from "../../TrimBim_generated";
import {GeometryDefinition, Identifier, Instance, Material, TextStyle, Texture,} from "./GeneratorTypes";
import {
    IndexedVertex,
    GridLineSegment,
    TexturedBillboard,
    BillboardText,
    TriangleMesh,
    GridLineContainer,
    AlignmentCurve,
    HorizontalCurve,
    VerticalCurve,
    HorizontalLineSegment,
    VerticalLineSegment,
    HorizontalCircularArcSegment,
    HorizontalClothoidalArcSegment,
    HorizontalTransitionArcSegment,
    VerticalCircularArcSegment,
    VerticalParabolicArcSegment
} from "./GeometryTypes";
import { forEachRev, loadBinaryFile } from "./generator-utils";
import { UUID } from "../../UUID";
import {Color, Vector2, Vector3} from "three";

export {
    loadBinaryFile,
    Material,
    Texture,
    IndexedVertex,
    GridLineSegment,
    HorizontalCurve,
    VerticalCurve,
    HorizontalLineSegment,
    VerticalLineSegment,
    HorizontalCircularArcSegment,
    HorizontalClothoidalArcSegment,
    HorizontalTransitionArcSegment,
    VerticalCircularArcSegment,
    VerticalParabolicArcSegment
};

export class Generator {
    private b = new Builder(1024);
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
        this.materials.push(Object.assign({textureId: -1}, material));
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

    public addInstance(definitionId: number, materialId: number, position: Vector3, givenId?: string|UUID): Identifier {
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

    public addTriangleMeshDefinition(positions: Vector3[], normals: Vector3[], vertices: IndexedVertex[], indices: number[]): number {
        const t = new TriangleMesh();
        t.positions = positions;
        t.normals = normals;
        t.vertices = vertices;
        t.indices = indices;
        return this.addDefinition(t);
    }

    public addTriangleDefinition(v1: Vector3, v2: Vector3, v3: Vector3): number {
        const t = new TriangleMesh();

        t.positions = [v1, v2, v3];

        const normal = v2.clone().sub(v1).cross(v3.clone().sub(v1)).normalize();
        t.normals = [new Vector3(normal.x, normal.y, normal.z)];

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
        p.leftUpXY = new Vector2(-width/2, -height/2 );
        p.leftUpUV = new Vector2(0, 1 );
        p.rightDownXY = new Vector2(width/2, height/2 );
        p.rightDownUV = new Vector2(1, 0);
        p.IsInWorldUnits = worldUnits;
        return this.addDefinition(p);
    }

    public addBillboardTextDefinition(text: string, textStyleId: number): number {
        const t = new BillboardText();
        t.text = text;
        t.textStyleId = textStyleId;
        return this.addDefinition(t);
    }

    public addGridLineContainerDefinition(lineSegments: GridLineSegment[]): number {
        const g = new GridLineContainer();
        g.gridLineSegments = lineSegments;
        return this.addDefinition(g);
    }

    public addAlignmentCurveDefinition(horizontalCurve: HorizontalCurve, verticalCurve: VerticalCurve, name: string): number {
        const a = new AlignmentCurve();
        a.horizontalCurve = horizontalCurve;
        a.verticalCurve = verticalCurve;
        a.name = name;
        return this.addDefinition(a);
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
            forEachRev(this.instances, (e, i) => {
                Fbs.Entity.createEntity(
                    b, e.idType, e.idIndex, 0,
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

        const modelGeometry: Offset = this.generateModelGeometries();

        const mapConversionsOffset = Fbs.Model.createMapConversionsVector(b, []);
        const metadataOffset = Fbs.Model.createMetadataVector(b, []);

        // Model
        Fbs.Model.startModel(b);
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

    private generateModelGeometries(): Offset {
        const b = this.b;

        const mg_children = {
            alignmentCurves: Fbs.ModelGeometry.createAlignmentCurvesVector(b, this.generateGeometries(Fbs.GeometryType.AlignmentCurve)),
            billboards: Fbs.ModelGeometry.createBillboardsVector(b, []),
            billboardTexts: Fbs.ModelGeometry.createBillboardTextsVector(b, this.generateGeometries(Fbs.GeometryType.BillboardText)),
            bolts: Fbs.ModelGeometry.createBoltsVector(b, []),
            bReps: Fbs.ModelGeometry.createBRepsVector(b, []),
            bRepWithNormals: Fbs.ModelGeometry.createBRepWithNormalsVector(b, []),
            bRepWithUVs: Fbs.ModelGeometry.createBRepWithUVsVector(b, []),
            coordinateGeometryPoints: Fbs.ModelGeometry.createCoordinateGeometryPointsVector(b, []),
            definitions: null as number,
            graphicsContainers: Fbs.ModelGeometry.createGraphicsContainersVector(b, []),
            gridLineContainers: Fbs.ModelGeometry.createGridLineContainersVector(b, this.generateGeometries(Fbs.GeometryType.GridLineContainer)),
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
            triangleMeshes: Fbs.ModelGeometry.createTriangleMeshesVector(b, this.generateGeometries(Fbs.GeometryType.TriangleMesh)),
            triangleMeshes8: Fbs.ModelGeometry.createTriangleMeshes8Vector(b, []),
        };

        Fbs.ModelGeometry.startLocalPlacementsVector(b, 1);
        Fbs.Placement3.createPlacement3(b, 0,0,0, 1,0,0, 0,1,0);
        mg_children.localPlacements = b.endVector();

        // Surface materials:
        Fbs.ModelGeometry.startSurfaceMaterialsVector(b, this.materials.length);
        forEachRev(this.materials, (m, i) => {
            const to255 = (v: number) => v !== undefined ? v * 255 : 255;
            const colorTo255 = (c: Color, key: string) => c !== undefined ? to255((c as any)[key]) : 255;
            Fbs.SurfaceMaterial.createSurfaceMaterial(
                b,
                colorTo255(m.color, "r"), colorTo255(m.color, "g"), colorTo255(m.color, "b"), to255(m.opacity),
                m.textureId, Fbs.Sidedness.Double, Fbs.LineStyle.Normal, 0, 0
            );
        });
        mg_children.surfaceMaterials = b.endVector();

        {   // Layers
            const layerName0Offset = b.createString("Layer");
            mg_children.layers = Fbs.ModelGeometry.createLayersVector(b, [layerName0Offset]);
        }

        // Instances
        Fbs.ModelGeometry.startInstancesVector(b, this.instances.length);
        forEachRev(this.instances, (e, i) => {
            Fbs.GeometryInstance.createGeometryInstance(b, 0, i, e.definitionId, e.materialId, 0);
        });
        mg_children.instances = b.endVector();

        // Definitions
        Fbs.ModelGeometry.startDefinitionsVector(b, this.definitionCount);
        forEachRev(this.geometryDefinitions, (def, i) => {
            const bb = def.boundingBox;
            Fbs.GeometryDefinition.createGeometryDefinition(
                b, def.type, def.index,
                bb.min.x,bb.min.y,bb.min.z,
                bb.max.x,bb.max.y,bb.max.z
            );
        });
        mg_children.definitions = b.endVector();

        {   // TextStyles
            const fontOffsets = this.textStyles.map(ts => b.createString(ts.font || ""));
            const textStyles = this.textStyles.map((ts, i) => {
                Fbs.TextStyle.startTextStyle(b);
                Fbs.TextStyle.addFont(b, fontOffsets[i]);
                Fbs.TextStyle.addSize(b, ts.size || 0);
                Fbs.TextStyle.addOptions(b, ts.attenuated ? 1 : 0);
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

    private generateGeometries(geometryType: Fbs.GeometryType): Offset[] {
        return this.geometryDefinitionsMap.get(geometryType)
            .map(i => this.geometryDefinitions[i].generate(this.b));
    }

    private generateTexturedBillboards(): Offset {
        const b = this.b;
        const texturedBillboardIds = this.geometryDefinitionsMap.get(Fbs.GeometryType.TexturedBillboard);
        Fbs.ModelGeometry.startTexturedBillboardsVector(b, texturedBillboardIds.length);
        forEachRev(texturedBillboardIds, i => {
            const tb = this.geometryDefinitions[i] as TexturedBillboard;
            tb.generate(b);
        });
        return b.endVector();
    }

    private generateGuid(uuid: UUID): Offset {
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
}
