import * as flatbuffers from 'flatbuffers';
import { History } from './history';
import { Owner } from './owner';
import { Product } from './product';
import { ProductBinding } from './product-binding';
import { PropertySet } from './property-set';
import { PropertySetDefinition } from './property-set-definition';
export declare class ModelProperties {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): ModelProperties;
    static getRootAsModelProperties(bb: flatbuffers.ByteBuffer, obj?: ModelProperties): ModelProperties;
    static getSizePrefixedRootAsModelProperties(bb: flatbuffers.ByteBuffer, obj?: ModelProperties): ModelProperties;
    productBindings(index: number, obj?: ProductBinding): ProductBinding | null;
    productBindingsLength(): number;
    products(index: number, obj?: Product): Product | null;
    productsLength(): number;
    owners(index: number, obj?: Owner): Owner | null;
    ownersLength(): number;
    histories(index: number, obj?: History): History | null;
    historiesLength(): number;
    names(index: number): string;
    names(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
    namesLength(): number;
    descriptions(index: number): string;
    descriptions(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
    descriptionsLength(): number;
    objectTypes(index: number): string;
    objectTypes(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
    objectTypesLength(): number;
    propertySetBindings(index: number, obj?: PropertySet): PropertySet | null;
    propertySetBindingsLength(): number;
    propertySetNames(index: number): string;
    propertySetNames(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
    propertySetNamesLength(): number;
    propertyNames(index: number): string;
    propertyNames(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
    propertyNamesLength(): number;
    definitions(index: number, obj?: PropertySetDefinition): PropertySetDefinition | null;
    definitionsLength(): number;
    lengthMeasures(index: number): number | null;
    lengthMeasuresLength(): number;
    lengthMeasuresArray(): Float64Array | null;
    areaMeasures(index: number): number | null;
    areaMeasuresLength(): number;
    areaMeasuresArray(): Float64Array | null;
    volumeMeasures(index: number): number | null;
    volumeMeasuresLength(): number;
    volumeMeasuresArray(): Float64Array | null;
    massMeasures(index: number): number | null;
    massMeasuresLength(): number;
    massMeasuresArray(): Float64Array | null;
    angleMeasures(index: number): number | null;
    angleMeasuresLength(): number;
    angleMeasuresArray(): Float64Array | null;
    stringValues(index: number): string;
    stringValues(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
    stringValuesLength(): number;
    doubleValues(index: number): number | null;
    doubleValuesLength(): number;
    doubleValuesArray(): Float64Array | null;
    dateTimeValues(index: number): flatbuffers.Long | null;
    dateTimeValuesLength(): number;
    static startModelProperties(builder: flatbuffers.Builder): void;
    static addProductBindings(builder: flatbuffers.Builder, productBindingsOffset: flatbuffers.Offset): void;
    static startProductBindingsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addProducts(builder: flatbuffers.Builder, productsOffset: flatbuffers.Offset): void;
    static startProductsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addOwners(builder: flatbuffers.Builder, ownersOffset: flatbuffers.Offset): void;
    static createOwnersVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startOwnersVector(builder: flatbuffers.Builder, numElems: number): void;
    static addHistories(builder: flatbuffers.Builder, historiesOffset: flatbuffers.Offset): void;
    static startHistoriesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addNames(builder: flatbuffers.Builder, namesOffset: flatbuffers.Offset): void;
    static createNamesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startNamesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addDescriptions(builder: flatbuffers.Builder, descriptionsOffset: flatbuffers.Offset): void;
    static createDescriptionsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startDescriptionsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addObjectTypes(builder: flatbuffers.Builder, objectTypesOffset: flatbuffers.Offset): void;
    static createObjectTypesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startObjectTypesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addPropertySetBindings(builder: flatbuffers.Builder, propertySetBindingsOffset: flatbuffers.Offset): void;
    static createPropertySetBindingsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startPropertySetBindingsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addPropertySetNames(builder: flatbuffers.Builder, propertySetNamesOffset: flatbuffers.Offset): void;
    static createPropertySetNamesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startPropertySetNamesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addPropertyNames(builder: flatbuffers.Builder, propertyNamesOffset: flatbuffers.Offset): void;
    static createPropertyNamesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startPropertyNamesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addDefinitions(builder: flatbuffers.Builder, definitionsOffset: flatbuffers.Offset): void;
    static createDefinitionsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startDefinitionsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addLengthMeasures(builder: flatbuffers.Builder, lengthMeasuresOffset: flatbuffers.Offset): void;
    static createLengthMeasuresVector(builder: flatbuffers.Builder, data: number[] | Float64Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createLengthMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startLengthMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addAreaMeasures(builder: flatbuffers.Builder, areaMeasuresOffset: flatbuffers.Offset): void;
    static createAreaMeasuresVector(builder: flatbuffers.Builder, data: number[] | Float64Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createAreaMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startAreaMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addVolumeMeasures(builder: flatbuffers.Builder, volumeMeasuresOffset: flatbuffers.Offset): void;
    static createVolumeMeasuresVector(builder: flatbuffers.Builder, data: number[] | Float64Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createVolumeMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startVolumeMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addMassMeasures(builder: flatbuffers.Builder, massMeasuresOffset: flatbuffers.Offset): void;
    static createMassMeasuresVector(builder: flatbuffers.Builder, data: number[] | Float64Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createMassMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startMassMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addAngleMeasures(builder: flatbuffers.Builder, angleMeasuresOffset: flatbuffers.Offset): void;
    static createAngleMeasuresVector(builder: flatbuffers.Builder, data: number[] | Float64Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createAngleMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startAngleMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
    static addStringValues(builder: flatbuffers.Builder, stringValuesOffset: flatbuffers.Offset): void;
    static createStringValuesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
    static startStringValuesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addDoubleValues(builder: flatbuffers.Builder, doubleValuesOffset: flatbuffers.Offset): void;
    static createDoubleValuesVector(builder: flatbuffers.Builder, data: number[] | Float64Array): flatbuffers.Offset;
    /**
     * @deprecated This Uint8Array overload will be removed in the future.
     */
    static createDoubleValuesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
    static startDoubleValuesVector(builder: flatbuffers.Builder, numElems: number): void;
    static addDateTimeValues(builder: flatbuffers.Builder, dateTimeValuesOffset: flatbuffers.Offset): void;
    static createDateTimeValuesVector(builder: flatbuffers.Builder, data: flatbuffers.Long[]): flatbuffers.Offset;
    static startDateTimeValuesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endModelProperties(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createModelProperties(builder: flatbuffers.Builder, productBindingsOffset: flatbuffers.Offset, productsOffset: flatbuffers.Offset, ownersOffset: flatbuffers.Offset, historiesOffset: flatbuffers.Offset, namesOffset: flatbuffers.Offset, descriptionsOffset: flatbuffers.Offset, objectTypesOffset: flatbuffers.Offset, propertySetBindingsOffset: flatbuffers.Offset, propertySetNamesOffset: flatbuffers.Offset, propertyNamesOffset: flatbuffers.Offset, definitionsOffset: flatbuffers.Offset, lengthMeasuresOffset: flatbuffers.Offset, areaMeasuresOffset: flatbuffers.Offset, volumeMeasuresOffset: flatbuffers.Offset, massMeasuresOffset: flatbuffers.Offset, angleMeasuresOffset: flatbuffers.Offset, stringValuesOffset: flatbuffers.Offset, doubleValuesOffset: flatbuffers.Offset, dateTimeValuesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
