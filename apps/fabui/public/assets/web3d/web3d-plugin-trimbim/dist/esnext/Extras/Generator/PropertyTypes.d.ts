import { Offset, Builder } from "flatbuffers";
export declare class Property {
    name: string;
    value: string;
    constructor(name: string, value: string);
}
export declare class PropertySets {
    propertySetNames: string[];
    propertyNames: string[];
    stringValuesCount: number;
    propertySets: PropertySet[];
    constructor();
    addPropertySet(propertySet: PropertySet): void;
    generatePropertySetBindings(b: Builder): Offset[];
    generatePropertySetNames(b: Builder): Offset[];
    generatePropertyNames(b: Builder): Offset[];
    generateDefinitions(b: Builder): Offset[];
    generateStringValues(b: Builder): Offset[];
}
export declare class PropertySet {
    name: string;
    properties: Property[];
    entities: number[];
    stringValuesIndex: number;
    constructor(name: string, properties?: Property[], entities?: number[]);
    generatePropertySetBindings(propertySets: PropertySets, b: Builder): Offset;
    generateDefinition(propertySets: PropertySets, b: Builder): Offset;
}
