import { IdentifierType, PropertyType } from "../public-interfaces.js";
import { UUID } from "../UUID.js";
import { Matrix4, Vector3 } from "three";
import { Entity as TrbEntity, PropertySet as TrbPropertySet, GeometryDefinition, GeometryInstance, Guid, HierarchyNode, ProductBinding, XRef, Placement3, Vec3d } from "../TrimBim_generated/index.js";
import { TrimbimUtils } from "./TrimbimUtils.js";
export class QueryManager {
    model;
    boundingBoxManager;
    hierarchyManager;
    modelEntities;
    properties;
    geometry;
    productIndex;
    propertyIndex;
    trbEntity = new TrbEntity();
    placement = new Placement3();
    vec = new Vec3d();
    constructor(model, boundingBoxManager, hierarchyManager) {
        this.model = model;
        this.boundingBoxManager = boundingBoxManager;
        this.hierarchyManager = hierarchyManager;
        this.modelEntities = model.entities();
        this.properties = model.properties();
        this.geometry = model.geometry();
    }
    findByClass(entityClass) {
        const result = [];
        for (let entityId = 0, l = this.modelEntities.entitiesLength(); entityId < l; entityId++) {
            this.modelEntities.entities(entityId, this.trbEntity);
            if (this.modelEntities.entityClasses(this.trbEntity.classIndex()) === entityClass)
                result.push(entityId);
        }
        return result;
    }
    findProfileByKeyWords(entityId, profileNames, profileTypeMsgNums) {
        return this.searchPropertySet(entityId, profileNames) || this.searchProperty(entityId, profileTypeMsgNums);
    }
    searchProperty(entityId, profileTypeMsgNums) {
        const propertySetIds = this.getPropertySetIdsFromEntity(entityId);
        for (const propertySetId of propertySetIds) {
            const propSet = this.getPropertySet(propertySetId);
            for (const prop of propSet.properties) {
                if (prop.name === "PROFILE_TYPE")
                    return !!profileTypeMsgNums.find(num => prop.value.toString().includes(num.toString()));
            }
        }
        return false;
    }
    searchPropertySet(entityId, keyWords) {
        const propertySetIds = this.getPropertySetIdsFromEntity(entityId);
        for (const keyWord of keyWords) {
            for (const propertySetId of propertySetIds) {
                const propSet = this.getPropertySet(propertySetId);
                if (propSet.name.toLowerCase().includes(keyWord.toLowerCase())) {
                    return true;
                }
            }
        }
        return false;
    }
    findByProperty(propertySetNameMatch, propertyNameMatch, valueMatch) {
        const result = [];
        entityLoop: for (let entityId = 0, l = this.modelEntities.entitiesLength(); entityId < l; entityId++) {
            const propertySetIds = this.getPropertySetIdsFromEntity(entityId);
            for (const propertySetId of propertySetIds) {
                const propSet = this.getPropertySet(propertySetId);
                for (const prop of propSet.properties) {
                    const propertySetNameMatches = propertySetNameMatch === undefined ||
                        typeof propertySetNameMatch === "string" && propertySetNameMatch === propSet.name ||
                        propertySetNameMatch instanceof RegExp && propSet.name.match(propertySetNameMatch);
                    const propertyNameMatches = propertyNameMatch === undefined ||
                        typeof propertyNameMatch === "string" && propertyNameMatch === prop.name ||
                        propertyNameMatch instanceof RegExp && prop.name.match(propertyNameMatch);
                    const valueMatches = valueMatch === undefined ||
                        valueMatch instanceof RegExp && typeof prop.value === "string" && prop.value.match(valueMatch) ||
                        (typeof valueMatch === "bigint" || typeof valueMatch === "string") && valueMatch === prop.value ||
                        typeof valueMatch === "number" && typeof prop.value === "number" && Math.abs(valueMatch - prop.value) < Number.EPSILON;
                    if (propertySetNameMatches && propertyNameMatches && valueMatches) {
                        result.push(entityId);
                        continue entityLoop;
                    }
                }
            }
        }
        return result;
    }
    getProperties(entityId) {
        const propertySetIds = this.getPropertySetIdsFromEntity(entityId);
        const properties = [];
        for (const propertySetId of propertySetIds) {
            properties.push(this.getPropertySet(propertySetId));
        }
        return properties;
    }
    aggregateProperties(entityIds, aggregations) {
        for (const entityId of entityIds) {
            const propSets = this.getProperties(entityId);
            for (const a of aggregations)
                this.aggregate(a, propSets);
        }
    }
    getProperty(propSets, propertySetName, propertyName) {
        const set = propSets.find(s => s.name === propertySetName);
        return set ? set.properties.find(p => p.name === propertyName) : undefined;
    }
    aggregate(aggregation, propSets) {
        if (aggregation.operator === 1 /* AggregationOperator.SHARED */) {
            if (aggregation.value === null)
                return; // value varies
            const property = this.getProperty(propSets, aggregation.propertySetName, aggregation.propertyName);
            if (property) {
                if (aggregation.value === undefined) {
                    aggregation.value = property.value;
                    aggregation.type = property.type;
                }
                else if (aggregation.value !== property.value)
                    aggregation.value = null;
            }
            else {
                aggregation.value = null;
                aggregation.type = undefined; // not a shared value
            }
        }
        else if (aggregation.operator === 0 /* AggregationOperator.SUM */) {
            const property = this.getProperty(propSets, aggregation.propertySetName, aggregation.propertyName);
            if (property) {
                if (aggregation.value === undefined) {
                    aggregation.value = 0;
                    aggregation.type = property.type;
                }
                aggregation.value += typeof property.value === "string" ? Number.parseFloat(property.value) : property.value;
            }
        }
    }
    getMapConversions() {
        const mapConversionLength = this.model.mapConversionsLength();
        const mapConversions = new Array(mapConversionLength);
        for (let i = 0; i < mapConversionLength; i++) {
            const mapConversionTrb = this.model.mapConversions(i);
            mapConversionTrb.sourceOrigin(this.vec);
            mapConversions[i] =
                {
                    eastings: mapConversionTrb.eastings(),
                    northings: mapConversionTrb.northings(),
                    orthogonalHeight: mapConversionTrb.orthogonalHeight(),
                    projectionDescription: mapConversionTrb.projectionDescription(),
                    projectionGeodeticDatum: mapConversionTrb.projectionGeodeticDatum(),
                    projectionName: mapConversionTrb.projectionName(),
                    projectionProjectionType: mapConversionTrb.projectionProjectionType(),
                    projectionScaleToMetric: mapConversionTrb.projectionScaleToMetric(),
                    projectionUnitName: mapConversionTrb.projectionUnitName(),
                    projectionVerticalDatum: mapConversionTrb.projectionVerticalDatum(),
                    projectionZone: mapConversionTrb.projectionZone(),
                    scaleToMapProjection: mapConversionTrb.scaleToMapProjection(),
                    sourceOrigin: new Vector3(this.vec.x(), this.vec.y(), this.vec.z()),
                    xAxisAbscissa: mapConversionTrb.xAxisAbscissa(),
                    xAxisOrdinate: mapConversionTrb.xAxisOrdinate()
                };
        }
        return mapConversions;
    }
    findByGeometryType(geometryType) {
        const instance = new GeometryInstance();
        const definition = new GeometryDefinition();
        const result = [];
        entityLoop: for (let entityId = 0, l = this.modelEntities.entitiesLength(); entityId < l; entityId++) {
            const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
            if (!instanceIds)
                continue;
            for (const instanceId of instanceIds) {
                this.geometry.instances(instanceId, instance);
                this.geometry.definitions(instance.definitionId(), definition);
                if (definition.type() === geometryType) {
                    result.push(entityId);
                    continue entityLoop;
                }
            }
        }
        return result;
    }
    findEntitiesByLayer(layerIndex) {
        const instance = new GeometryInstance();
        const result = [];
        entityLoop: for (let entityId = 0, l = this.modelEntities.entitiesLength(); entityId < l; entityId++) {
            const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
            if (!instanceIds)
                continue;
            for (const instanceId of instanceIds) {
                this.geometry.instances(instanceId, instance);
                if (instance.layerId() === layerIndex) {
                    result.push(entityId);
                    continue entityLoop;
                }
            }
        }
        return result;
    }
    getAABBFromIds(entityIds, box) {
        const unionAABB = (entityId) => {
            const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
            if (instanceIds) {
                instanceIds.forEach(instanceId => {
                    box.union(this.boundingBoxManager.getTransformedBoundingBox(instanceId));
                });
            }
            const children = this.hierarchyManager.getDirectChildren(entityId);
            if (children) {
                for (const childId of children)
                    unionAABB(childId);
            }
        };
        entityIds.forEach(unionAABB);
    }
    getParents(entityIds, type) {
        const node = new HierarchyNode();
        let input = new Map();
        entityIds.forEach((v, i) => input.set(v, i));
        let input2 = new Map();
        const parentIds = new Set();
        while (input.size > 0) {
            for (let i = 0, l = this.modelEntities.hierarchiesLength(); i < l; i++) {
                this.modelEntities.hierarchies(i, node);
                if (node.type() !== type)
                    continue;
                const index = input.get(node.childElementId());
                if (index !== undefined) {
                    const parentId = node.parentElementId();
                    parentIds.delete(index);
                    parentIds.add(parentId);
                    input2.set(parentId, index);
                }
            }
            input.clear();
            const tmp = input2;
            input2 = input;
            input = tmp;
        }
        return Array.from(parentIds);
    }
    getEntity(entityId) {
        if (entityId < 0 || entityId > this.modelEntities.entitiesLength())
            return;
        const entity = {};
        this.modelEntities.entities(entityId, this.trbEntity);
        const identifierType = this.trbEntity.type();
        entity.id = entityId;
        entity.identifierType = identifierType;
        entity.identifier = this.getIdentifier(entity.identifierType, this.trbEntity);
        entity.class = this.modelEntities.entityClasses(this.trbEntity.classIndex());
        entity.transform = TrimbimUtils.placementToMatrix4(this.trbEntity.globalPlacement(this.placement), new Matrix4());
        return entity;
    }
    getIdentifier = (() => {
        const tmpGuid = new Guid();
        return (identifierType, e) => {
            switch (identifierType) {
                case IdentifierType.Guid:
                    const guid = this.modelEntities.guidIdentifiers(e.identifierIndex(), tmpGuid);
                    return createUUID(guid);
                case IdentifierType.String:
                    return this.modelEntities.stringIdentifiers(e.identifierIndex());
                case IdentifierType.SpatialHash:
                    return [
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).x(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).y(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).z(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d0(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d1(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d2(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d3(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d4(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d5(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d6(),
                        this.modelEntities.spatialHashIdentifiers(e.identifierIndex()).d7()
                    ];
                case IdentifierType.DwgHandle:
                    const id = this.modelEntities.dwgHandleIdentifiers(e.identifierIndex());
                    return [Number(id / 0x100000000n), Number(BigInt.asUintN(32, id))];
                case IdentifierType.None:
                    return;
                default:
                    console.warn("Unknown identifier", identifierType);
                    return;
            }
        };
    })();
    getProductId(entityId) {
        const index = this.loadProductIndex();
        return index[entityId];
    }
    loadProductIndex() {
        if (this.productIndex === undefined) {
            const entitiesLength = this.modelEntities.entitiesLength();
            this.productIndex = new Array(entitiesLength);
            const b = new ProductBinding();
            for (let i = 0, l = this.properties.productBindingsLength(); i < l; i++) {
                this.properties.productBindings(i, b);
                this.productIndex[b.entityId()] = b.productId();
            }
        }
        return this.productIndex;
    }
    getProduct(productId) {
        if (productId === undefined)
            return undefined;
        const p = this.properties.products(productId);
        const history = this.properties.histories(p.history());
        const owner = this.properties.owners(p.owner());
        return {
            name: this.properties.names(p.name()),
            description: this.properties.descriptions(p.description()),
            objectType: this.properties.objectTypes(p.objectType()),
            state: history.state(),
            changeAction: history.changeAction(),
            creationDate: history.creationDate(),
            lastModificationDate: history.lastModificationDate(),
            applicationIdentifier: owner.applicationIdentifier(),
            applicationFullName: owner.applicationFullName(),
            applicationVersion: owner.applicationVersion(),
            organizationId: owner.organizationId(),
            organizationDescription: owner.organizationDescription(),
            organizationName: owner.organizationName(),
            organizationRoles: owner.organizationRoles(),
            personId: owner.personId(),
            personFamilyName: owner.personFamilyName(),
            personGivenName: owner.personGivenName(),
            personRoles: owner.personRoles(),
            personMiddleNames: owner.personMiddleNames()
        };
    }
    getPropertySetIdsFromEntity(entityId) {
        const index = this.loadPropertyIndex();
        return index[entityId];
    }
    loadPropertyIndex() {
        if (this.propertyIndex === undefined) {
            const entitiesLength = this.modelEntities.entitiesLength();
            const index = new Map();
            const b = new TrbPropertySet();
            for (let i = 0, l = this.properties.propertySetBindingsLength(); i < l; i++) {
                this.properties.propertySetBindings(i, b);
                for (let j = 0, l = b.entitiesLength(); j < l; j++) {
                    const entityId = b.entities(j);
                    if (index.has(entityId)) {
                        index.get(entityId).add(i);
                    }
                    else {
                        index.set(entityId, new Set([i]));
                    }
                }
            }
            this.propertyIndex = new Array(entitiesLength);
            for (let i = 0; i < entitiesLength; i++) {
                if (index.has(i)) {
                    this.propertyIndex[i] = index.get(i);
                }
                else {
                    this.propertyIndex[i] = new Set();
                }
            }
        }
        return this.propertyIndex;
    }
    getPropertySet(propSetId) {
        if (propSetId === undefined)
            throw new RangeError("Must provide propSetId");
        const bindings = this.properties.propertySetBindings(propSetId);
        const definition = this.properties.definitions(bindings.definition());
        const properties = this.getSinglePropertyDefinitions(definition, bindings);
        return { name: this.properties.propertySetNames(definition.name()), properties };
    }
    getSinglePropertyDefinitions(def, bindings) {
        const properties = new Array(def.propertiesLength());
        for (let i = 0, l = def.propertiesLength(); i < l; i++) {
            const singlePropertyDefinition = def.properties(i);
            const name = this.properties.propertyNames(singlePropertyDefinition.name());
            const value = this.getValue(singlePropertyDefinition.type(), bindings.values(i));
            const type = singlePropertyDefinition.type();
            properties[i] = { name: name, value: value, type: type };
        }
        return properties;
    }
    getValue(type, index) {
        switch (type) {
            case PropertyType.LengthMeasure:
                return this.properties.lengthMeasures(index);
            case PropertyType.AreaMeasure:
                return this.properties.areaMeasures(index);
            case PropertyType.VolumeMeasure:
                return this.properties.volumeMeasures(index);
            case PropertyType.MassMeasure:
                return this.properties.massMeasures(index);
            case PropertyType.AngleMeasure:
                return this.properties.angleMeasures(index);
            case PropertyType.StringValue:
                return this.properties.stringValues(index);
            case PropertyType.IntValue:
                // convert uint32 to int32
                return index & 0x80000000 ? index - 0x100000000 : index;
            case PropertyType.DoubleValue:
                return this.properties.doubleValues(index);
            case PropertyType.DateTime:
                return this.properties.dateTimeValues(index);
            case PropertyType.Logical:
                return index;
            case PropertyType.Boolean:
                return index;
        }
    }
    getPropertySetNames() {
        const result = new Array(this.properties.propertySetNamesLength());
        for (let i = 0; i < result.length; i++) {
            result[i] = this.properties.propertySetNames(i);
        }
        return result;
    }
    getPropertyDefinitions(propertySetName) {
        if (propertySetName === undefined) {
            throw new Error("Must provide propSetName");
        }
        const propSetIds = this.getDefinitionIdsFromNames(propertySetName);
        if (propSetIds.size === 0) {
            throw new Error(`No property set name found matching ${propertySetName} `);
        }
        const result = new Map();
        for (const setId of propSetIds.keys()) {
            const setDefinition = this.properties.definitions(setId);
            for (let i = 0, l = setDefinition.propertiesLength(); i < l; i++) {
                const name = this.properties.propertyNames(setDefinition.properties(i).name());
                if (!result.has(name))
                    result.set(name, {
                        name: name,
                        type: setDefinition.properties(i).type()
                    });
            }
        }
        return Array.from(result.values());
    }
    getDefinitionIdsFromNames(setName, propertyName) {
        const setNameId = this.getSetNameId(setName);
        const propertyNameIds = propertyName ? this.getPropertyNameIds(propertyName) : undefined;
        const length = this.properties.definitionsLength();
        const definitionIds = new Map();
        for (let i = 0; i < length; i++) {
            const definition = this.properties.definitions(i);
            if (setNameId === definition.name()) {
                if (propertyNameIds !== undefined) {
                    const l = definition.propertiesLength();
                    for (let j = 0; j < l; j++) {
                        const property = definition.properties(j);
                        if (propertyNameIds.has(property.name())) {
                            definitionIds.set(i, j);
                        }
                    }
                }
                else {
                    definitionIds.set(i, undefined);
                }
            }
        }
        return definitionIds;
    }
    getSetNameId(name) {
        const length = this.properties.propertySetNamesLength();
        for (let i = 0; i < length; i++) {
            if (this.properties.propertySetNames(i) === name) {
                return i;
            }
        }
    }
    getPropertyNameIds(name) {
        const length = this.properties.propertyNamesLength();
        const indices = new Set();
        for (let i = 0; i < length; i++) {
            if (name === this.properties.propertyNames(i)) {
                indices.add(i);
            }
        }
        return indices;
    }
    getPropertyValues(propertyName) {
        if (propertyName === undefined) {
            throw new Error("Must provide propertyName");
        }
        const propertyIds = this.getPropertyNameIds(propertyName);
        if (propertyIds === undefined) {
            throw new Error(`PropertyName ${propertyName} does not exist`);
        }
        const result = new Set();
        const bindingsCount = this.properties.propertySetBindingsLength();
        for (let i = 0; i < bindingsCount; i++) {
            const setBinding = this.properties.propertySetBindings(i);
            const setDefinition = this.properties.definitions(setBinding.definition());
            const propertyCount = setDefinition.propertiesLength();
            for (let propertyIdx = 0; propertyIdx < propertyCount; propertyIdx++) {
                const nameIndex = setDefinition.properties(propertyIdx).name();
                if (propertyIds.has(nameIndex)) {
                    const type = setDefinition.properties(propertyIdx).type();
                    result.add(this.getValue(type, setBinding.values(propertyIdx)));
                }
            }
        }
        return [...result];
    }
    /**
     * Converts static ids to runtime ids that are used for modifying the model.
     * @param  {string[]} guids
     * @returns {number[]}
     */
    getEntityIdsFromGuids(guids) {
        const uuids = new Map();
        const tmpUuid = new UUID({});
        let index = 0;
        for (const id of guids) {
            if (id.length === 22) {
                uuids.set(id, index);
            }
            else if (id.length === 36) {
                // This is probably not good enough...
                tmpUuid.setMsGuid(id);
                uuids.set(tmpUuid.ifcGuid, index);
            }
            else {
                console.warn("Only IFC GUID and MS GUID is currently supported");
            }
            index++;
        }
        const tmpGuid = new Guid();
        const matchingEntityIds = new Array(guids.length);
        let foundIds = 0;
        for (let i = 0, l = this.modelEntities.entitiesLength(); i < l; i++) {
            this.modelEntities.entities(i, this.trbEntity);
            if (this.trbEntity.type() === IdentifierType.Guid) {
                this.modelEntities.guidIdentifiers(this.trbEntity.identifierIndex(), tmpGuid);
                tmpUuid.setFromBufferData(tmpGuid.bb.bytes().buffer, tmpGuid.bb_pos);
                const id = tmpUuid.ifcGuid;
                if (uuids.has(id)) {
                    matchingEntityIds[uuids.get(id)] = i;
                    foundIds++;
                    if (foundIds === guids.length)
                        return matchingEntityIds;
                }
            }
        }
        if (matchingEntityIds.length !== guids.length) {
            console.warn("Not all ids could be converted");
        }
        return matchingEntityIds;
    }
    getEntitiesFromIds(entityIds) {
        if (entityIds) {
            const entities = Array(entityIds.length);
            for (let i = 0, l = entityIds.length; i < l; i++)
                entities[i] = this.getEntity(entityIds[i]);
            return entities;
        }
        else {
            const entitiesLength = this.modelEntities.entitiesLength();
            const entities = Array(entitiesLength);
            for (let entityId = 0; entityId < entitiesLength; entityId++)
                entities[entityId] = this.getEntity(entityId);
            return entities;
        }
    }
    getXRefs() {
        const result = new Array(this.model.xrefsLength());
        const xref = new XRef();
        for (let i = 0; i < this.model.xrefsLength(); i++) {
            this.model.xrefs(i, xref);
            result[i] = {
                filename: xref.filename(),
                transform: TrimbimUtils.xrefToMatrix4(xref, new Matrix4())
            };
        }
        return result;
    }
}
const createUUID = (guid) => new UUID({ data: guid.bb.bytes().slice(guid.bb_pos, guid.bb_pos + 16) });
//# sourceMappingURL=QueryManager.js.map