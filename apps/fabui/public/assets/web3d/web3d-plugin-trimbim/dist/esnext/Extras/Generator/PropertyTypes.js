import * as Fbs from "../../TrimBim_generated/index.js";
import { forEachRev } from "./generator-utils.js";
export class Property {
    name;
    value;
    constructor(name, value) {
        this.name = name;
        this.value = value;
    }
}
export class PropertySets {
    propertySetNames = [];
    propertyNames = [];
    stringValuesCount = 0;
    propertySets = [];
    constructor() {
        this.propertySetNames = [];
        this.propertyNames = [];
        this.stringValuesCount = 0;
    }
    addPropertySet(propertySet) {
        propertySet.stringValuesIndex = this.stringValuesCount;
        this.propertySetNames.push(propertySet.name);
        propertySet.properties.forEach((property) => {
            if (!this.propertyNames.includes(property.name)) {
                this.propertyNames.push(property.name);
            }
        });
        this.stringValuesCount += propertySet.properties.length;
        this.propertySets.push(propertySet);
    }
    generatePropertySetBindings(b) {
        return this.propertySets.map((propertySet) => propertySet.generatePropertySetBindings(this, b));
    }
    generatePropertySetNames(b) {
        return this.propertySetNames.map((name) => b.createString(name));
    }
    generatePropertyNames(b) {
        return this.propertyNames.map((name) => b.createString(name));
    }
    generateDefinitions(b) {
        return this.propertySets.map((propertySet) => propertySet.generateDefinition(this, b));
    }
    generateStringValues(b) {
        const values = this.propertySets.flatMap((propertySet) => propertySet.properties.map((property) => property.value));
        return this.propertySets.flatMap((propertySet) => propertySet.properties.map((property) => b.createString(property.value)));
    }
}
export class PropertySet {
    name;
    properties;
    entities;
    stringValuesIndex;
    constructor(name, properties = [], entities = []) {
        this.name = name;
        this.properties = properties.map(property => new Property(property.name, property.value));
        this.entities = entities;
    }
    generatePropertySetBindings(propertySets, b) {
        const valuesOffset = Fbs.PropertySet.createValuesVector(b, this.properties.map((_property, i) => this.stringValuesIndex + i));
        const entitiesOffset = Fbs.PropertySet.createEntitiesVector(b, this.entities);
        Fbs.PropertySet.startPropertySet(b);
        Fbs.PropertySet.addDefinition(b, propertySets.propertySetNames.indexOf(this.name));
        Fbs.PropertySet.addValues(b, valuesOffset);
        Fbs.PropertySet.addEntities(b, entitiesOffset);
        return Fbs.PropertySet.endPropertySet(b);
    }
    generateDefinition(propertySets, b) {
        Fbs.PropertySetDefinition.startPropertiesVector(b, this.properties.length);
        forEachRev(this.properties, property => {
            Fbs.SinglePropertyDefinition.createSinglePropertyDefinition(b, propertySets.propertyNames.indexOf(property.name), Fbs.PropertyType.StringValue);
        });
        const propertiesOffset = b.endVector();
        Fbs.PropertySetDefinition.startPropertySetDefinition(b);
        Fbs.PropertySetDefinition.addName(b, propertySets.propertySetNames.indexOf(this.name));
        Fbs.PropertySetDefinition.addProperties(b, propertiesOffset);
        return Fbs.PropertySetDefinition.endPropertySetDefinition(b);
    }
}
//# sourceMappingURL=PropertyTypes.js.map