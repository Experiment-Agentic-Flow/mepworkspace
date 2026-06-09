import { TestBed } from '@angular/core/testing';
import { AssemblyMapperService } from './assembly-mapper.service';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ContentItem,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem, LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Guid } from 'guid-typescript';

describe('AssemblyMapperService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyMapperService],
    });
  });

  const mockAssemblyContent = () => {
    const assemblyContent = {
      itemId: 'item-item-id',
      assemblyType: AssemblyType.Count,
      catalog: 'catalog',
      itemDescription: 'description',
      children: [mockAssemblyItemContent()],
      measureType: ItemMeasureType.Count,
      designationKey: 'designation-key',
    } as ContentItem;

    return assemblyContent;
  };

  const mockAssemblyItemContent = () => {
    const assemblyItemContent = {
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
      priceOrigin: undefined,
      laborOrigin: undefined,
      laborType: undefined,
      assemblyCategory: AssemblyCategory.Assembly,
    } as ContentItem;

    return assemblyItemContent;
  };

  const mockEstimateLineItem = () => {
    const item = {
      id: 'item-id',
      discountMultiplier: 1,
      componentProperties: {
        finish: 'finish',
        material: 'material',
        installationType: 'installationType',
        color: 'color',
        upc: 'upc',
      },
      estimateId: 'estimate-id',
      isAssembly: false,
      labor: 0,
      laborTotal: 0,
      manufacturer: 'manufacturer',
      material: 'material',
      netPrice: 100,
      origin: Origin.Manual,
      priceTotal: 0,
      sizeString: 'size-string',
      sizes: [],
      wbsMetadata: {},
      catalog: Catalog.Custom,
      catalogNumber: 'item-catalog-number',
      assemblyProperties: undefined,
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
      laborOrigin: LaborOrigin.CompanyDefined,
      laborType: LaborUnits.TrimbleLabor,
    } as EstimateLineItem;

    return item;
  };

  const mockComponentLineItem = () => {
    const componentLineItem = {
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

    return componentLineItem;
  };

  it('should map a content item to an assembly', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    jest.spyOn(subject, 'mapContentItemToAssemblyItem').mockImplementation();

    const assemblyContent = mockAssemblyContent();

    // Act
    const result = subject.mapContentItemToAssembly(assemblyContent);

    // Assert
    expect(result).toEqual({
      id: undefined,
      assemblyCategory: assemblyContent.assemblyCategory,
      assemblyType: assemblyContent.assemblyType,
      catalog: assemblyContent.catalog,
      description: assemblyContent.itemDescription,
      itemId: assemblyContent.itemId,
      items: expect.anything(),
      measureType: assemblyContent.measureType,
      key: assemblyContent.designationKey,
    } as Assembly);

    expect(subject.mapContentItemToAssemblyItem).toHaveBeenCalled();
  });

  it('should default the assembly items to be an empty array', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    jest.spyOn(subject, 'mapContentItemToAssemblyItem').mockImplementation();

    const assemblyContent = mockAssemblyContent();
    assemblyContent.children = undefined;

    // Act
    const result = subject.mapContentItemToAssembly(assemblyContent);

    // Assert
    expect(result.items).toEqual([]);
  });

  it('should map a content item to an assembly item', () => {
    const subject = TestBed.inject(AssemblyMapperService);

    const assemblyItemContent = mockAssemblyItemContent();

    // Act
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

  it('should map a line item to an assembly item', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    jest.spyOn(subject, 'getCalculationBaseType');

    const componentLine = mockComponentLineItem();

    // Act
    const result = subject.mapCustomLineItemToAssemblyItem(componentLine);

    // Assert
    expect(result).toEqual({
      estimateLineItemId: undefined, // custom items added to an assembly should not have a lineId, they will be allocated a newId on saving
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
    expect(subject.getCalculationBaseType).toHaveBeenCalledWith(componentLine);
  });

  it('should map a line item to an assembly', () => {
    const subject = TestBed.inject(AssemblyMapperService);

    let assembly = {
      ...mockEstimateLineItem(),
      assemblyCount: 10,
      assemblyLength: 100,
      assemblyCategory: AssemblyCategory.Designation,
    };
    let content = [
      {
        ...mockEstimateLineItem(),
        assemblyProperties: {
          itemFrequency: 3,
          itemQuantity: 2,
          calculationBase: CalculationBaseType.Length,
        },
        priceOrigin: PriceOrigin.CompanyPriced,
        discountMultiplier: 0.5,
        quantity: 14,
      },
      {
        ...mockEstimateLineItem(),
        assemblyProperties: {
          itemFrequency: 5,
          itemQuantity: 4,
        },
        discountMultiplier: 1,
        quantity: 19,
      },
    ];

    //"old" assemblies don't have an assemblyItemFrequency property
    assembly.assemblyProperties = undefined;
    content[1].measureType = ItemMeasureType.Count;
    content[1].id = undefined;

    // Act
    const result = subject.mapEstimateLineItemToAssembly(assembly, content);

    // Assert
    expect(result).toEqual({
      id: assembly.id,
      assemblyType: assembly.assemblyType,
      assemblyCategory: assembly.assemblyCategory,
      catalog: assembly.catalog,
      description: assembly.itemDescription,
      itemId: assembly.itemId,
      measureType: assembly.measureType,
      length: assembly.assemblyLength,
      count: assembly.assemblyCount,
      annotationGroupId: assembly.annotationGroupId,
      estimateLineItemId: assembly.id,
      items: [
        {
          assemblyItemId: 'item-id',
          catalog: assembly.catalog,
          catalogNumber: assembly.catalogNumber,
          calculationBase: CalculationBaseType.Length,
          componentProperties: content[0].componentProperties,
          frequency: 3,
          frequencyManuallyChanged: false,
          itemDescription: assembly.itemDescription,
          itemId: assembly.itemId,
          itemType: assembly.itemType,
          laborHours: assembly.labor,
          laborQuantity: assembly.laborQuantity,
          manufacturer: assembly.manufacturer,
          material: assembly.material,
          measureType: assembly.measureType,
          priceQuantity: assembly.priceQuantity,
          quantity: 2,
          quantityManuallyChanged: false,
          size: assembly.sizeString,
          totalQuantity: 14,
          unitPrice: assembly.unitPrice,
          netPrice: assembly.netPrice,
          priceOrigin: PriceOrigin.CompanyPriced,
          discountMultiplier: 0.5,
          laborOrigin: assembly.laborOrigin,
          laborType: assembly.laborType,
          laborValues: {},
        } as AssemblyItem,
        {
          assemblyItemId: result.items[1].assemblyItemId,
          catalog: assembly.catalog,
          catalogNumber: assembly.catalogNumber,
          calculationBase: undefined,
          componentProperties: content[1].componentProperties,
          frequency: 5,
          frequencyManuallyChanged: false,
          itemDescription: assembly.itemDescription,
          itemId: assembly.itemId,
          itemType: assembly.itemType,
          laborHours: assembly.labor,
          laborQuantity: assembly.laborQuantity,
          manufacturer: assembly.manufacturer,
          material: assembly.material,
          measureType: ItemMeasureType.Count,
          priceQuantity: assembly.priceQuantity,
          quantity: 4,
          quantityManuallyChanged: false,
          size: assembly.sizeString,
          totalQuantity: 19,
          unitPrice: assembly.unitPrice,
          netPrice: assembly.netPrice,
          priceOrigin: undefined,
          discountMultiplier: 1,
          laborOrigin: assembly.laborOrigin,
          laborType: assembly.laborType,
          laborValues: {},
        } as AssemblyItem,
      ],
    } as Assembly);
  });

  it('should map a line item to an assembly item from Custom Item', () => {
    const subject = TestBed.inject(AssemblyMapperService);

    const componentLine = mockComponentLineItem();

    // make this look like custom item
    componentLine.id = <any>[componentLine.id];

    // Act
    const result = subject.mapCustomLineItemToAssemblyItem(componentLine);

    // Assert
    expect(result).toEqual({
      estimateLineItemId: undefined, // custom items added to an assembly should not have a lineId, they will be allocated a newId on saving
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

  it('should map an assembly item to a line item', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    jest.spyOn(subject, 'getCalculationBaseType');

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

    // Act
    const result = subject.mapAssemblyItemToLineItem(assemblyItem);

    // Assert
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
    expect(subject.getCalculationBaseType).toHaveBeenCalledWith(assemblyItem);
  });

  it('should map an assembly item to a new assembly component', () => {
    const subject = TestBed.inject(AssemblyMapperService);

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

    // Act
    const result = subject.mapAssemblyItemToNewAssemblyComponent(assemblyItem);

    // Assert
    expect(result).toEqual({
      calculationBaseType: assemblyItem.calculationBase,
      catalog: assemblyItem.catalog,
      catalogNumber: assemblyItem.catalogNumber,
      color: assemblyItem.componentProperties.color,
      discountMultiplier: assemblyItem.discountMultiplier,
      finish: assemblyItem.componentProperties.finish,
      id: assemblyItem.assemblyItemId,
      installationType: assemblyItem.componentProperties.installationType,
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
      material: assemblyItem.componentProperties.material,
      measureType: assemblyItem.measureType,
      netPrice: assemblyItem.netPrice,
      origin: Origin.Manual,
      priceOrigin: assemblyItem.priceOrigin,
      priceQuantity: assemblyItem.priceQuantity,
      sizeString: assemblyItem.size,
      unitPrice: assemblyItem.unitPrice,
      upc: assemblyItem.componentProperties.upc,
      tsi: assemblyItem.componentProperties.tsi,
    });
  });

  describe('mapDefinitionToAssembly', () => {
    it('should map an AssemblyDefinition to an Assembly', () => {
      const subject = TestBed.inject(AssemblyMapperService);

      const definition = {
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
            priceOrigin: PriceOrigin.CompanyPriced,
            priceQuantity: 1,
            sizeString: 'size',
            tsi: 'tsi',
            unitPrice: 50,
            upc: 'upc',
          },
        ],
      };

      // Act
      const result = subject.mapDefinitionToAssembly(definition as any);

      // Assert
      expect(result).toEqual(
        expect.objectContaining({
          assemblyType: AssemblyType.Count,
          assemblyCategory: AssemblyCategory.Assembly,
          catalog: 'catalog',
          itemId: 'item-id',
          description: 'description',
          measureType: ItemMeasureType.Count,
        })
      );
      expect(result.items.length).toBe(1);
      expect(result.items[0]).toEqual(
        expect.objectContaining({
          calculationBase: CalculationBaseType.Length,
          catalog: 'component-catalog',
          catalogNumber: 'cat-num',
          componentProperties: {
            color: 'color',
            finish: 'finish',
            installationType: 'installation-type',
            material: 'material',
            upc: 'upc',
            tsi: 'tsi',
          },
          discountMultiplier: 0.9,
          frequency: 3,
          itemDescription: 'component-desc',
          itemId: 'comp-item-id',
          itemType: 'item-type',
          laborHours: 5,
          laborOrigin: LaborOrigin.CompanyDefined,
          laborQuantity: 10,
          laborType: LaborUnits.TrimbleLabor,
          laborValues: { key: 1 },
          manufacturer: 'mfg',
          measureType: ItemMeasureType.Length,
          netPrice: 100,
          priceOrigin: PriceOrigin.CompanyPriced,
          priceQuantity: 1,
          quantity: 2,
          size: 'size',
          unitPrice: 50,
        })
      );
      expect(Guid.isGuid(result.items[0].assemblyItemId)).toBeTruthy();
    });
  });

  describe('mapComponentDefinitionToLineItem', () => {
  it('should map an AssemblyComponentDefinition to a Partial<EstimateLineItem>', () => {
    const subject = TestBed.inject(AssemblyMapperService);

    const componentDefinition = {
      calculationBase: CalculationBaseType.Length,
      catalog: 'component-catalog',
      catalogNumber: 'catalog-123',
      color: 'red',
      discountMultiplier: 0.85,
      finish: 'glossy',
      installationType: 'surface-mount',
      itemDescription: 'Test Component Description',
      itemFrequency: 5,
      itemId: 'component-item-id-123',
      itemQuantity: 10,
      itemType: 'Conduit',
      labor: 2.5,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborQuantity: 100,
      laborType: LaborUnits.TrimbleLabor,
      laborValues: { standard: 2.5, overtime: 3.5 },
      manufacturer: 'ACME Corp',
      material: 'Steel',
      measureType: ItemMeasureType.Length,
      netPrice: 95.5,
      origin: Origin.Manual,
      priceOrigin: PriceOrigin.CompanyPriced,
      priceQuantity: 10,
      sizeString: '1/2"',
      tsi: 'TSI-12345',
      unitPrice: 100,
      upc: 'UPC-67890',
    };

    // Act
    const result = subject.mapComponentDefinitionToLineItem(componentDefinition as any);

    // Assert
    expect(result).toEqual({
      id: expect.any(String),
      assemblyProperties: {
        calculationBase: CalculationBaseType.Length,
        itemFrequency: 5,
        itemQuantity: 10,
      },
      catalog: 'component-catalog' as Catalog,
      catalogNumber: 'catalog-123',
      componentProperties: {
        color: 'red',
        finish: 'glossy',
        installationType: 'surface-mount',
        material: 'Steel',
        upc: 'UPC-67890',
        tsi: 'TSI-12345',
      },
      discountMultiplier: 0.85,
      itemDescription: 'Test Component Description',
      itemId: 'component-item-id-123',
      itemType: 'Conduit',
      labor: 2.5,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborQuantity: 100,
      laborType: LaborUnits.TrimbleLabor,
      laborValues: { standard: 2.5, overtime: 3.5 },
      manufacturer: 'ACME Corp',
      measureType: ItemMeasureType.Length,
      netPrice: 95.5,
      origin: Origin.Manual,
      priceOrigin: PriceOrigin.CompanyPriced,
      priceQuantity: 10,
      quantity: 10,
      sizeString: '1/2"',
      unitPrice: 100,
    });

    // Verify a new GUID was generated for the id
    expect(Guid.isGuid(result.id)).toBeTruthy();
  });

  it('should handle optional properties being undefined', () => {
    const subject = TestBed.inject(AssemblyMapperService);

    const minimalComponentDefinition = {
      calculationBase: CalculationBaseType.Count,
      catalog: 'test-catalog',
      discountMultiplier: 1,
      itemDescription: 'Minimal Component',
      itemFrequency: 1,
      itemId: 'minimal-id',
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
    };

    // Act
    const result = subject.mapComponentDefinitionToLineItem(minimalComponentDefinition as any);

    // Assert
    expect(result).toEqual({
      id: expect.any(String),
      assemblyProperties: {
        calculationBase: CalculationBaseType.Count,
        itemFrequency: 1,
        itemQuantity: 1,
      },
      catalog: 'test-catalog' as Catalog,
      catalogNumber: undefined,
      componentProperties: {
        color: undefined,
        finish: undefined,
        installationType: undefined,
        material: undefined,
        upc: undefined,
        tsi: undefined,
      },
      discountMultiplier: 1,
      itemDescription: 'Minimal Component',
      itemId: 'minimal-id',
      itemType: undefined,
      labor: 0,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborQuantity: 1,
      laborType: undefined,
      laborValues: undefined,
      manufacturer: undefined,
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      origin: Origin.Manual,
      priceOrigin: PriceOrigin.NotSet,
      priceQuantity: 1,
      quantity: 1,
      sizeString: undefined,
      unitPrice: 0,
    });

    expect(Guid.isGuid(result.id)).toBeTruthy();
  });
});

  describe('getCalculationBaseType', () => {
    it('should return the assemblyProperties calculation base if set', () => {
      const subject = TestBed.inject(AssemblyMapperService);

      const assemblyItem = {
        assemblyProperties: {
          calculationBase: CalculationBaseType.Length,
        },
      };

      // Act
      const result = subject.getCalculationBaseType(assemblyItem);

      // Assert
      expect(result).toEqual(CalculationBaseType.Length);
    });

    it('should return the calculation base if set', () => {
      const subject = TestBed.inject(AssemblyMapperService);

      const assemblyItem = {
        calculationBase: CalculationBaseType.Length,
      };

      // Act
      const result = subject.getCalculationBaseType(assemblyItem);

      // Assert
      expect(result).toEqual(CalculationBaseType.Length);
    });

    it('should return the calculation base length if no calculation base set and measure type is length', () => {
      const subject = TestBed.inject(AssemblyMapperService);

      const assemblyItem = {
        measureType: 'LeNgTh',
      };

      // Act
      const result = subject.getCalculationBaseType(assemblyItem);

      // Assert
      expect(result).toEqual(CalculationBaseType.Length);
    });

    it('should return the calculation base count if no calculation base set and no measure type is set', () => {
      const subject = TestBed.inject(AssemblyMapperService);

      const assemblyItem = {
        measureType: undefined,
      };

      // Act
      const result = subject.getCalculationBaseType(assemblyItem);

      // Assert
      expect(result).toEqual(CalculationBaseType.Count);
    });
  });
});
