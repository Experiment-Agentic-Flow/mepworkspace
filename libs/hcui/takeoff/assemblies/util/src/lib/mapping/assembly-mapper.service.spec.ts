import { TestBed } from '@angular/core/testing';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ContentItem,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  Assembly,
  AssemblyComponentDefinition,
  AssemblyDefinition,
  AssemblyItem,
  AssemblyView,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem, LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

import { AssemblyMapperService } from './assembly-mapper.service';

describe('AssemblyMapperService', () => {
  let subject: AssemblyMapperService;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [AssemblyMapperService],
    });

    subject = TestBed.inject(AssemblyMapperService);
  });

  function createAssemblyContent(): ContentItem {
    return {
      itemId: 'item-item-id',
      assemblyType: AssemblyType.Count,
      assemblyCategory: AssemblyCategory.Assembly,
      catalog: 'catalog',
      itemDescription: 'description',
      children: [createAssemblyItemContent()],
      measureType: ItemMeasureType.Count,
      designationKey: 'designation-key',
    } as ContentItem;
  }

  function createAssemblyItemContent(): ContentItem {
    return {
      catalog: 'item-catalog',
      catalogNumber: 'item-catalog-number',
      finish: 'finish',
      material: 'material',
      installationType: 'installationType',
      color: 'color',
      itemProps: {
        upc: 'upc',
        tsi: 'tsi',
      },
      assemblyItemFrequency: 10,
      assemblyItemCalculationBase: CalculationBaseType.Length,
      itemDescription: 'item-description',
      itemId: 'item-item-id',
      itemType: 'item-item-type',
      laborHours: 50,
      laborQuantity: 100,
      manufacturerName: 'item-manufacturer',
      materialName: 'item-material',
      measureType: ItemMeasureType.Length,
      priceQuantity: 1,
      quantity: 10,
      size: 'item-size',
      unitPrice: 123,
      laborValues: {},
      discountMultiplier: 1,
      netPrice: 0,
      assemblyCategory: AssemblyCategory.Assembly,
    } as ContentItem;
  }

  function createComponentLineItem(): Partial<EstimateLineItem> {
    return {
      id: 'id',
      catalog: 'catalog' as any,
      itemDescription: 'item-description',
      itemId: 'item-item-id',
      itemType: 'item-type',
      labor: 50,
      laborQuantity: 100,
      manufacturer: 'item-manufacturer',
      material: 'item-material',
      measureType: ItemMeasureType.Length,
      priceQuantity: 100,
      sizeString: 'item-size',
      unitPrice: 123,
      assemblyProperties: {
        itemFrequency: 12,
        itemQuantity: 4,
        calculationBase: CalculationBaseType.Length,
      },
      quantity: 9,
      laborValues: {},
      netPrice: 2,
    };
  }

  it('should map a content item to an assembly', () => {
    const assemblyContent = createAssemblyContent();

    const result = subject.mapContentItemToAssembly(assemblyContent);

    expect(result).toEqual({
      id: undefined,
      assemblyCategory: assemblyContent.assemblyCategory,
      assemblyType: assemblyContent.assemblyType,
      catalog: assemblyContent.catalog,
      description: assemblyContent.itemDescription,
      itemId: assemblyContent.itemId,
      items: expect.arrayContaining([
        expect.objectContaining({
          itemId: assemblyContent.children?.[0].itemId,
          itemDescription: assemblyContent.children?.[0].itemDescription,
          itemType: assemblyContent.children?.[0].itemType,
        }),
      ]),
      measureType: assemblyContent.measureType,
      key: assemblyContent.designationKey,
    } as Assembly);
  });

  it('should map a content item to an assembly with empty items when children are undefined', () => {
    const assemblyContent = createAssemblyContent();
    assemblyContent.children = undefined;

    const result = subject.mapContentItemToAssembly(assemblyContent);

    expect(result.items).toEqual([]);
  });

  it('should map a content item to an assembly item', () => {
    const assemblyItemContent = createAssemblyItemContent();

    const result = subject.mapContentItemToAssemblyItem(assemblyItemContent);

    expect(result).toEqual({
      estimateLineItemId: result.estimateLineItemId,
      assemblyItemId: result.assemblyItemId,
      catalog: assemblyItemContent.catalog,
      calculationBase: assemblyItemContent.assemblyItemCalculationBase,
      catalogNumber: assemblyItemContent.catalogNumber,
      componentProperties: {
        finish: assemblyItemContent.finish,
        material: assemblyItemContent.material,
        installationType: assemblyItemContent.installationType,
        color: assemblyItemContent.color,
        upc: assemblyItemContent.itemProps?.upc,
        tsi: assemblyItemContent.itemProps?.tsi,
      },
      frequency: assemblyItemContent.assemblyItemFrequency,
      itemDescription: assemblyItemContent.itemDescription,
      itemId: assemblyItemContent.itemId,
      itemType: assemblyItemContent.itemType,
      laborHours: assemblyItemContent.laborHours,
      laborQuantity: assemblyItemContent.laborQuantity,
      manufacturer: assemblyItemContent.manufacturerName,
      measureType: assemblyItemContent.measureType,
      priceQuantity: assemblyItemContent.priceQuantity,
      quantity: assemblyItemContent.quantity,
      size: assemblyItemContent.size,
      totalQuantity: 0,
      unitPrice: assemblyItemContent.unitPrice,
      laborValues: {},
      discountMultiplier: assemblyItemContent.discountMultiplier,
      netPrice: assemblyItemContent.netPrice,
      priceOrigin: assemblyItemContent.priceOrigin,
      laborOrigin: assemblyItemContent.laborOrigin,
      laborType: assemblyItemContent.laborType,
    });
  });

  it('should map a line item to an assembly item from custom item', () => {
    const componentLine = createComponentLineItem();
    const getCalculationBaseTypeSpy = jest.spyOn(subject, 'getCalculationBaseType');

    const result = subject.mapCustomLineItemToAssemblyItem(componentLine);

    expect(result).toEqual({
      assemblyItemId: result.assemblyItemId,
      catalog: componentLine.catalog,
      calculationBase: CalculationBaseType.Length,
      frequency: 12,
      itemDescription: componentLine.itemDescription,
      itemId: componentLine.itemId,
      itemType: componentLine.itemType,
      laborHours: componentLine.labor,
      laborQuantity: componentLine.laborQuantity,
      manufacturer: componentLine.manufacturer,
      measureType: componentLine.measureType,
      priceQuantity: componentLine.priceQuantity,
      quantity: 4,
      size: componentLine.sizeString,
      totalQuantity: 9,
      unitPrice: componentLine.unitPrice,
      laborValues: {},
      netPrice: componentLine.netPrice,
    });
    expect(getCalculationBaseTypeSpy).toHaveBeenCalledWith(componentLine);
  });

  it('should map a legacy line item to an assembly item when assemblyProperties are missing', () => {
    const lineItem = {
      ...createComponentLineItem(),
      id: undefined,
      measureType: ItemMeasureType.Count,
      assemblyProperties: undefined,
    } as unknown as EstimateLineItem;

    const result = subject.mapEstimateLineItemToAssemblyItem(lineItem, 10, 100);

    expect(result).toEqual(
      expect.objectContaining({
        calculationBase: undefined,
        frequency: undefined,
        quantity: undefined,
        totalQuantity: lineItem.quantity,
        measureType: ItemMeasureType.Count,
      })
    );
    expect(result.assemblyItemId).toBeTruthy();
  });

  it('should map a line item to an assembly item from Custom Item', () => {
    const componentLine = createComponentLineItem();

    // make this look like custom item
    componentLine.id = <any>[componentLine.id];
    componentLine.componentProperties = undefined;

    // Act
    const result = subject.mapCustomLineItemToAssemblyItem(componentLine);

    // Assert
    expect(result).toEqual({
      assemblyItemId: result.assemblyItemId,
      catalog: componentLine.catalog,
      calculationBase: CalculationBaseType.Length,
      componentProperties: undefined, // custom items do not have extended component properties such as color, finish, material, etc.
      frequency: 12,
      itemDescription: componentLine.itemDescription,
      itemId: componentLine.itemId,
      itemType: componentLine.itemType,
      laborHours: componentLine.labor,
      laborQuantity: componentLine.laborQuantity,
      manufacturer: componentLine.manufacturer,
      measureType: componentLine.measureType,
      priceQuantity: componentLine.priceQuantity,
      quantity: 4,
      size: componentLine.sizeString,
      totalQuantity: 9,
      unitPrice: componentLine.unitPrice,
      laborValues: {},
      netPrice: componentLine.netPrice,
    });
  });

  it('should map an estimate line item to an assembly item', () => {
    const lineItem = {
      id: 'line-id',
      estimateId: 'estimate-id',
      catalog: Catalog.Assemblies,
      catalogNumber: 'cat-number',
      assemblyProperties: {
        calculationBase: CalculationBaseType.Length,
        itemFrequency: 2,
        itemQuantity: 3,
      },
      componentProperties: {
        color: 'blue',
      },
      itemDescription: 'line-description',
      itemId: 'line-item-id',
      itemType: 'line-item-type',
      isAssembly: false,
      labor: 4,
      laborTotal: 4,
      laborQuantity: 5,
      laborValues: { value: 1 },
      manufacturer: 'manufacturer',
      material: 'material',
      measureType: ItemMeasureType.Length,
      priceQuantity: 6,
      priceTotal: 9,
      quantity: 7,
      sizeString: 'size',
      sizes: [],
      unitPrice: 8,
      wbsMetadata: {},
      origin: Origin.Manual,
      discountMultiplier: 0.9,
      netPrice: 9,
      priceOrigin: PriceOrigin.CompanyPriced,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborType: LaborUnits.TrimbleLabor,
    } as EstimateLineItem;

    const result = subject.mapEstimateLineItemToAssemblyItem(lineItem, 10, 20);

    expect(result).toEqual(
      expect.objectContaining({
        assemblyItemId: lineItem.id,
        calculationBase: lineItem.assemblyProperties?.calculationBase,
        frequency: lineItem.assemblyProperties?.itemFrequency,
        quantity: lineItem.assemblyProperties?.itemQuantity,
        totalQuantity: lineItem.quantity,
        material: lineItem.material,
      })
    );
  });

  it('should generate guid for assembly item id when estimate line item id is not set', () => {
    const lineItem = {
      ...createComponentLineItem(),
      id: undefined,
      measureType: ItemMeasureType.Count,
    } as unknown as EstimateLineItem;

    const result = subject.mapEstimateLineItemToAssemblyItem(lineItem, 0, 0);

    expect(result.assemblyItemId).toBeTruthy();
  });

  it('should map an assembly item to a line item', () => {
    const assemblyItem: AssemblyItem = {
      estimateLineItemId: 'id',
      assemblyItemId: 'id',
      frequency: 10,
      quantity: 1,
      catalog: 'catalog',
      calculationBase: CalculationBaseType.Length,
      catalogNumber: 'catalog-number',
      itemDescription: 'description',
      itemId: 'item-id',
      itemType: 'item-type',
      laborHours: 50,
      laborQuantity: 100,
      manufacturer: 'manufacturer',
      measureType: ItemMeasureType.Length,
      priceQuantity: 100,
      size: 'item-size',
      unitPrice: 123,
      totalQuantity: 5,
      laborValues: {},
    };

    const result = subject.mapAssemblyItemToLineItem(assemblyItem);

    expect(result).toEqual(
      expect.objectContaining({
        id: assemblyItem.estimateLineItemId,
        assemblyProperties: {
          itemFrequency: assemblyItem.frequency,
          itemQuantity: assemblyItem.quantity,
          calculationBase: assemblyItem.calculationBase,
        },
        catalog: assemblyItem.catalog,
        catalogNumber: assemblyItem.catalogNumber,
        itemDescription: assemblyItem.itemDescription,
        itemId: assemblyItem.itemId,
        itemType: assemblyItem.itemType,
        labor: assemblyItem.laborHours,
        laborQuantity: assemblyItem.laborQuantity,
        manufacturer: assemblyItem.manufacturer,
        measureType: assemblyItem.measureType,
        priceQuantity: assemblyItem.priceQuantity,
        quantity: assemblyItem.totalQuantity,
        sizeString: assemblyItem.size,
        unitPrice: assemblyItem.unitPrice,
      })
    );
  });

  it('should map an assembly item to a new assembly component', () => {
    const assemblyItem: AssemblyItem = {
      estimateLineItemId: 'estimate-line-item-id',
      assemblyItemId: 'assembly-item-id',
      frequency: 10,
      quantity: 5,
      catalog: 'catalog',
      calculationBase: CalculationBaseType.Length,
      catalogNumber: 'catalog-number',
      componentProperties: {
        finish: 'finish',
        material: 'material',
        installationType: 'installation-type',
        color: 'color',
        upc: 'upc',
        tsi: 'tsi',
      },
      itemDescription: 'description',
      itemId: 'item-id',
      itemType: 'item-type',
      laborHours: 50,
      laborQuantity: 100,
      laborValues: { key: 'value' },
      manufacturer: 'manufacturer',
      measureType: ItemMeasureType.Length,
      priceQuantity: 100,
      size: 'item-size',
      unitPrice: 123,
      totalQuantity: 50,
      discountMultiplier: 0.9,
      netPrice: 110.7,
      priceOrigin: PriceOrigin.CompanyPriced,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborType: LaborUnits.TrimbleLabor,
    };

    const result = subject.mapAssemblyItemToNewAssemblyComponent(assemblyItem);

    expect(result).toEqual({
      calculationBaseType: assemblyItem.calculationBase,
      catalog: assemblyItem.catalog,
      catalogNumber: assemblyItem.catalogNumber,
      color: assemblyItem.componentProperties?.color,
      discountMultiplier: assemblyItem.discountMultiplier,
      finish: assemblyItem.componentProperties?.finish,
      id: assemblyItem.assemblyItemId,
      installationType: assemblyItem.componentProperties?.installationType,
      itemDescription: assemblyItem.itemDescription,
      itemFrequency: assemblyItem.frequency,
      itemId: assemblyItem.itemId,
      itemQuantity: assemblyItem.quantity,
      itemType: assemblyItem.itemType,
      labor: assemblyItem.laborHours,
      laborOrigin: assemblyItem.laborOrigin,
      laborQuantity: assemblyItem.laborQuantity,
      laborType: assemblyItem.laborType,
      laborValues: assemblyItem.laborValues,
      manufacturer: assemblyItem.manufacturer,
      material: assemblyItem.componentProperties?.material,
      measureType: assemblyItem.measureType,
      netPrice: assemblyItem.netPrice,
      origin: Origin.Manual,
      priceOrigin: assemblyItem.priceOrigin,
      priceQuantity: assemblyItem.priceQuantity,
      sizeString: assemblyItem.size,
      unitPrice: assemblyItem.unitPrice,
      upc: assemblyItem.componentProperties?.upc,
      tsi: assemblyItem.componentProperties?.tsi,
    } as any);
  });

  it('should map a definition to an assembly', () => {
    const definition: AssemblyDefinition = {
      assemblyType: AssemblyType.Count,
      assemblyCategory: AssemblyCategory.Assembly,
      catalog: 'catalog',
      itemId: 'item-id',
      itemDescription: 'description',
      measureType: ItemMeasureType.Count,
      components: [
        {
          calculationBase: CalculationBaseType.Length,
          catalog: 'component-catalog',
          catalogNumber: 'cat-num',
          color: 'color',
          discountMultiplier: 0.9,
          finish: 'finish',
          installationType: 'installation-type',
          itemDescription: 'component-desc',
          itemFrequency: 3,
          itemId: 'comp-item-id',
          itemQuantity: 2,
          itemType: 'item-type',
          labor: 5,
          laborOrigin: LaborOrigin.CompanyDefined,
          laborQuantity: 10,
          laborType: LaborUnits.TrimbleLabor,
          laborValues: { key: 1 },
          manufacturer: 'mfg',
          material: 'material',
          measureType: ItemMeasureType.Length,
          netPrice: 100,
          origin: Origin.Manual,
          priceOrigin: PriceOrigin.CompanyPriced,
          priceQuantity: 1,
          sizeString: 'size',
          unitPrice: 12,
          upc: 'upc',
          tsi: 'tsi',
        } as AssemblyComponentDefinition,
      ],
    } as AssemblyDefinition;

    const result = subject.mapDefinitionToAssembly(definition);

    expect(result).toEqual({
      assemblyType: definition.assemblyType,
      assemblyCategory: definition.assemblyCategory,
      catalog: definition.catalog,
      description: definition.itemDescription,
      itemId: definition.itemId,
      measureType: definition.measureType,
      items: expect.arrayContaining([
        expect.objectContaining({
          catalog: definition.components[0].catalog,
          catalogNumber: definition.components[0].catalogNumber,
          calculationBase: definition.components[0].calculationBase,
          frequency: definition.components[0].itemFrequency,
          itemDescription: definition.components[0].itemDescription,
          itemId: definition.components[0].itemId,
          itemType: definition.components[0].itemType,
        }),
      ]),
    } as Assembly);
  });

  it('should map a component definition to a line item', () => {
    const componentDefinition: AssemblyComponentDefinition = {
      calculationBase: CalculationBaseType.Length,
      catalog: 'component-catalog',
      catalogNumber: 'cat-num',
      color: 'color',
      discountMultiplier: 0.9,
      finish: 'finish',
      installationType: 'installation-type',
      itemDescription: 'component-desc',
      itemFrequency: 3,
      itemId: 'comp-item-id',
      itemQuantity: 2,
      itemType: 'item-type',
      labor: 5,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborQuantity: 10,
      laborType: LaborUnits.TrimbleLabor,
      laborValues: { key: 1 },
      manufacturer: 'mfg',
      material: 'material',
      measureType: ItemMeasureType.Length,
      netPrice: 100,
      origin: Origin.Manual,
      priceOrigin: PriceOrigin.CompanyPriced,
      priceQuantity: 1,
      sizeString: 'size',
      unitPrice: 12,
      upc: 'upc',
      tsi: 'tsi',
    } as AssemblyComponentDefinition;

    const result = subject.mapComponentDefinitionToLineItem(componentDefinition);

    expect(result).toEqual(
      expect.objectContaining({
        catalog: componentDefinition.catalog,
        catalogNumber: componentDefinition.catalogNumber,
        assemblyProperties: {
          calculationBase: componentDefinition.calculationBase,
          itemFrequency: componentDefinition.itemFrequency,
          itemQuantity: componentDefinition.itemQuantity,
        },
        componentProperties: {
          color: componentDefinition.color,
          finish: componentDefinition.finish,
          installationType: componentDefinition.installationType,
          material: componentDefinition.material,
          upc: componentDefinition.upc,
          tsi: componentDefinition.tsi,
        },
        itemDescription: componentDefinition.itemDescription,
        itemId: componentDefinition.itemId,
        itemType: componentDefinition.itemType,
        labor: componentDefinition.labor,
        laborQuantity: componentDefinition.laborQuantity,
        laborType: componentDefinition.laborType,
        measureType: componentDefinition.measureType,
        quantity: componentDefinition.itemQuantity,
        sizeString: componentDefinition.sizeString,
        unitPrice: componentDefinition.unitPrice,
      })
    );
  });

  it('should map a component definition with optional values omitted', () => {
    const componentDefinition = {
      calculationBase: CalculationBaseType.Count,
      catalog: 'component-catalog',
      discountMultiplier: 1,
      itemDescription: 'component-desc',
      itemFrequency: 1,
      itemId: 'comp-item-id',
      itemQuantity: 1,
      labor: 0,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborQuantity: 1,
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      origin: Origin.Manual,
      priceOrigin: PriceOrigin.NotSet,
      priceQuantity: 1,
      unitPrice: 0,
    } as AssemblyComponentDefinition;

    const result = subject.mapComponentDefinitionToLineItem(componentDefinition);

    expect(result).toEqual(
      expect.objectContaining({
        componentProperties: {
          color: undefined,
          finish: undefined,
          installationType: undefined,
          material: undefined,
          upc: undefined,
          tsi: undefined,
        },
        itemType: undefined,
        manufacturer: undefined,
        laborType: undefined,
        laborValues: undefined,
      })
    );
  });

  it('should prioritize assemblyProperties calculation base when determining calculation base type', () => {
    const result = subject.getCalculationBaseType({
      assemblyProperties: { calculationBase: CalculationBaseType.Length },
      calculationBase: CalculationBaseType.Count,
      measureType: ItemMeasureType.Count,
    });

    expect(result).toBe(CalculationBaseType.Length);
  });

  it('should fallback to calculationBase when assemblyProperties calculation base is missing', () => {
    const result = subject.getCalculationBaseType({
      calculationBase: CalculationBaseType.Length,
      measureType: ItemMeasureType.Count,
    });

    expect(result).toBe(CalculationBaseType.Length);
  });

  it('should infer calculation base from measure type and default to count', () => {
    const lengthResult = subject.getCalculationBaseType({
      measureType: 'LeNgTh',
    });
    const countResult = subject.getCalculationBaseType({
      measureType: undefined,
    });

    expect(lengthResult).toBe(CalculationBaseType.Length);
    expect(countResult).toBe(CalculationBaseType.Count);
  });

  it('should map an assembly view to an assembly', () => {
    const assemblyView = {
      header: {
        id: 'assembly-id',
        estimateId: 'estimate-id',
        annotationGroupId: 'annotation-group-id',
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
        catalog: 'catalog',
        itemDescription: 'description',
        itemId: 'item-id',
        measureType: ItemMeasureType.Count,
        length: 10,
        count: 2,
      },
      components: [
        {
          id: 'component-id',
          catalog: 'catalog',
          catalogNumber: 'catalog-number',
          itemFrequency: 3,
          calculationBase: CalculationBaseType.Length,
          color: 'color',
          itemDescription: 'component-description',
          itemId: 'component-item-id',
          itemType: 'component-item-type',
          labor: 5,
          laborQuantity: 6,
          laborValues: {},
          manufacturer: 'manufacturer',
          measureType: ItemMeasureType.Length,
          priceQuantity: 7,
          quantity: 8,
          sizeString: 'size',
          unitPrice: 9,
        },
      ],
    } as AssemblyView;

    const result = subject.mapAssemblyViewToAssembly(assemblyView);

    expect(result).toEqual(
      expect.objectContaining({
        id: assemblyView.header.id,
        assemblyType: assemblyView.header.assemblyType,
        assemblyCategory: assemblyView.header.assemblyCategory,
        catalog: assemblyView.header.catalog,
        description: assemblyView.header.itemDescription,
        itemId: assemblyView.header.itemId,
        measureType: assemblyView.header.measureType,
        length: assemblyView.header.length,
        count: assemblyView.header.count,
        annotationGroupId: assemblyView.header.annotationGroupId,
        estimateLineItemId: assemblyView.header.id,
        items: expect.arrayContaining([
          expect.objectContaining({
            assemblyItemId: assemblyView.components[0].id,
            catalog: assemblyView.components[0].catalog,
            catalogNumber: assemblyView.components[0].catalogNumber,
            frequency: assemblyView.components[0].itemFrequency,
            quantity: assemblyView.components[0].quantity,
            itemDescription: assemblyView.components[0].itemDescription,
            itemId: assemblyView.components[0].itemId,
            itemType: assemblyView.components[0].itemType,
          }),
        ]),
      })
    );
  });

  it('should map an assembly view to estimate line items', () => {
    const assemblyView = {
      header: {
        id: 'assembly-id',
        estimateId: 'estimate-id',
        annotationGroupId: 'annotation-group-id',
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
        catalog: 'catalog',
        itemDescription: 'description',
        itemId: 'item-id',
        measureType: ItemMeasureType.Count,
        length: 10,
        count: 2,
      },
      components: [
        {
          id: 'component-id',
          catalog: 'catalog',
          catalogNumber: 'catalog-number',
          itemFrequency: 3,
          itemQuantity: 12,
          calculationBase: CalculationBaseType.Length,
          material: 'material',
          itemDescription: 'component-description',
          itemId: 'component-item-id',
          itemType: 'component-item-type',
          labor: 5,
          laborQuantity: 6,
          laborValues: {},
          manufacturer: 'manufacturer',
          measureType: ItemMeasureType.Length,
          priceQuantity: 7,
          quantity: 8,
          sizeString: 'size',
          unitPrice: 9,
          netPrice: 11,
          priceOrigin: PriceOrigin.CompanyPriced,
          laborOrigin: LaborOrigin.CompanyDefined,
          laborType: LaborUnits.TrimbleLabor,
        },
      ],
    } as AssemblyView;

    const result = subject.mapAssemblyViewToEstimateLineItem(assemblyView);

    expect(result).toEqual([
      expect.objectContaining({
        id: assemblyView.components[0].id,
        estimateId: assemblyView.header.estimateId,
        annotationGroupId: assemblyView.header.annotationGroupId,
        assemblyCount: assemblyView.header.count,
        assemblyLength: assemblyView.header.length,
        assemblyType: assemblyView.header.assemblyType,
        assemblyCategory: assemblyView.header.assemblyCategory,
        catalog: assemblyView.components[0].catalog,
        catalogNumber: assemblyView.components[0].catalogNumber,
        itemDescription: assemblyView.components[0].itemDescription,
        itemId: assemblyView.components[0].itemId,
        itemType: assemblyView.components[0].itemType,
        labor: assemblyView.components[0].labor,
        laborTotal: assemblyView.components[0].labor,
        assemblyProperties: {
          itemFrequency: assemblyView.components[0].itemFrequency,
          itemQuantity: assemblyView.components[0].itemQuantity,
          calculationBase: assemblyView.components[0].calculationBase,
        },
        componentProperties: expect.objectContaining({
          material: assemblyView.components[0].material,
        }),
        material: assemblyView.components[0].material,
        quantity: assemblyView.components[0].quantity,
        sizeString: assemblyView.components[0].sizeString,
        unitPrice: assemblyView.components[0].unitPrice,
        origin: Origin.Manual,
      }),
    ]);
  });

  it('should map an assembly view component with minimal fields to estimate line items', () => {
    const assemblyView = {
      header: {
        id: 'assembly-id',
        estimateId: 'estimate-id',
        annotationGroupId: 'annotation-group-id',
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
        catalog: 'catalog',
        itemDescription: 'description',
        itemId: 'item-id',
        measureType: ItemMeasureType.Count,
        length: 10,
        count: 2,
      },
      components: [
        {
          id: 'component-id',
          catalog: 'catalog',
          itemDescription: 'component-description',
          itemId: 'component-item-id',
          itemType: 'component-item-type',
          labor: 5,
          laborQuantity: 6,
          laborValues: {},
          measureType: ItemMeasureType.Length,
          priceQuantity: 7,
          quantity: 8,
          unitPrice: 9,
          netPrice: 11,
        },
      ],
    } as AssemblyView;

    const result = subject.mapAssemblyViewToEstimateLineItem(assemblyView);

    expect(result).toEqual([
      expect.objectContaining({
        id: 'component-id',
        componentProperties: {
          color: undefined,
          finish: undefined,
          installationType: undefined,
          material: undefined,
          upc: undefined,
          tsi: undefined,
        },
        assemblyProperties: {
          calculationBase: undefined,
          itemFrequency: undefined,
          itemQuantity: undefined,
        },
        material: undefined,
        laborTotal: 5,
        priceTotal: 11,
        estimateId: 'estimate-id',
      }),
    ]);
  });

  it('should map an estimate line item to a new assembly header', () => {
    const lineItem: EstimateLineItem = {
      id: 'line-item-id',
      estimateId: 'estimate-id',
      annotationGroupId: 'annotation-group-id',
      assemblyType: AssemblyType.Count,
      assemblyCategory: AssemblyCategory.Assembly,
      catalog: Catalog.Custom,
      itemDescription: 'Assembly description',
      itemId: 'item-id',
      assemblyCount: 5,
      assemblyLength: 10.5,
      drawingId: 'drawing-id',
      workBreakdown1: 'wbs1',
      workBreakdown2: 'wbs2',
      workBreakdown3: 'wbs3',
      workBreakdown4: 'wbs4',
      workBreakdown5: 'wbs5',
      workBreakdown6: 'wbs6',
      wbsMetadata: { key: { nodeId: 'wbs-id', treeId: 'tree-id', forestId: 'forest-id', categoryName: 'WBS Name' } },
    };

    const result = subject.mapEstimateLineItemToNewAssemblyHeader(lineItem);

    expect(result).toEqual({
      annotationGroupId: lineItem.annotationGroupId,
      assemblyCategory: lineItem.assemblyCategory,
      assemblyType: lineItem.assemblyType,
      assemblyCount: lineItem.assemblyCount,
      assemblyLength: lineItem.assemblyLength,
      catalog: lineItem.catalog,
      description: lineItem.itemDescription,
      drawingId: lineItem.drawingId,
      id: lineItem.id,
      itemId: lineItem.itemId,
      workBreakdown1: lineItem.workBreakdown1,
      workBreakdown2: lineItem.workBreakdown2,
      workBreakdown3: lineItem.workBreakdown3,
      workBreakdown4: lineItem.workBreakdown4,
      workBreakdown5: lineItem.workBreakdown5,
      workBreakdown6: lineItem.workBreakdown6,
      wbsMetadata: lineItem.wbsMetadata,
    });
  });

  it('should use default value 0 when assemblyCount is undefined', () => {
    const lineItem: EstimateLineItem = {
      id: 'line-item-id',
      estimateId: 'estimate-id',
      annotationGroupId: 'annotation-group-id',
      assemblyType: AssemblyType.Count,
      assemblyCategory: AssemblyCategory.Assembly,
      catalog: Catalog.Custom,
      itemDescription: 'Assembly description',
      itemId: 'item-id',
      assemblyCount: undefined,
      assemblyLength: 10.5,
      drawingId: 'drawing-id',
      workBreakdown1: 'wbs1',
      workBreakdown2: 'wbs2',
      workBreakdown3: 'wbs3',
      workBreakdown4: 'wbs4',
      workBreakdown5: 'wbs5',
      workBreakdown6: 'wbs6',
      wbsMetadata: { key: { nodeId: 'wbs-id', treeId: 'tree-id', forestId: 'forest-id', categoryName: 'WBS Name' } },
    };

    const result = subject.mapEstimateLineItemToNewAssemblyHeader(lineItem);

    expect(result).toEqual({
      annotationGroupId: lineItem.annotationGroupId,
      assemblyCategory: lineItem.assemblyCategory,
      assemblyType: lineItem.assemblyType,
      assemblyCount: 0,
      assemblyLength: 10.5,
      catalog: lineItem.catalog,
      description: lineItem.itemDescription,
      drawingId: lineItem.drawingId,
      id: lineItem.id,
      itemId: lineItem.itemId,
      workBreakdown1: lineItem.workBreakdown1,
      workBreakdown2: lineItem.workBreakdown2,
      workBreakdown3: lineItem.workBreakdown3,
      workBreakdown4: lineItem.workBreakdown4,
      workBreakdown5: lineItem.workBreakdown5,
      workBreakdown6: lineItem.workBreakdown6,
      wbsMetadata: lineItem.wbsMetadata,
    });
  });

  it('should use default value 0 when assemblyLength is undefined', () => {
    const lineItem: EstimateLineItem = {
      id: 'line-item-id',
      estimateId: 'estimate-id',
      annotationGroupId: 'annotation-group-id',
      assemblyType: AssemblyType.Count,
      assemblyCategory: AssemblyCategory.Assembly,
      catalog: Catalog.Custom,
      itemDescription: 'Assembly description',
      itemId: 'item-id',
      assemblyCount: 5,
      assemblyLength: undefined,
      drawingId: 'drawing-id',
      workBreakdown1: 'wbs1',
      workBreakdown2: 'wbs2',
      workBreakdown3: 'wbs3',
      workBreakdown4: 'wbs4',
      workBreakdown5: 'wbs5',
      workBreakdown6: 'wbs6',
      wbsMetadata: { key: { nodeId: 'wbs-id', treeId: 'tree-id', forestId: 'forest-id', categoryName: 'WBS Name' } },
    };

    const result = subject.mapEstimateLineItemToNewAssemblyHeader(lineItem);

    expect(result).toEqual({
      annotationGroupId: lineItem.annotationGroupId,
      assemblyCategory: lineItem.assemblyCategory,
      assemblyType: lineItem.assemblyType,
      assemblyCount: 5,
      assemblyLength: 0,
      catalog: lineItem.catalog,
      description: lineItem.itemDescription,
      drawingId: lineItem.drawingId,
      id: lineItem.id,
      itemId: lineItem.itemId,
      workBreakdown1: lineItem.workBreakdown1,
      workBreakdown2: lineItem.workBreakdown2,
      workBreakdown3: lineItem.workBreakdown3,
      workBreakdown4: lineItem.workBreakdown4,
      workBreakdown5: lineItem.workBreakdown5,
      workBreakdown6: lineItem.workBreakdown6,
      wbsMetadata: lineItem.wbsMetadata,
    });
  });
});
