import { TestBed } from '@angular/core/testing';
import { AssemblyMapperService } from './assembly-mapper.service';
import { AssemblyType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem, Origin } from "@hcworkspace/takeoff/estimate/model";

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
      measureType: ItemMeasureType.Count
    } as ContentItem;

    return assemblyContent;
  } 

  const mockAssemblyItemContent = () => {
    const assemblyItemContent = {
      catalog: 'item-catalog',
      catalogNumber: 'item-catalog-number',
      assemblyItemFrequency: 10,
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
      unitPrice: 123
    } as ContentItem;
    
    return assemblyItemContent;
  }

  const mockEstimateLineItem = () => {
    const item = {
      id: 'item-id',
      discountMultiplier : 1,
      estimateId: "estimate-id",
      isAssembly: false,
      labor: 0,
      laborTotal: 0,
      manufacturer: "manufacturer",
      material: "material",
      netPrice: 0,
      origin: Origin.Manual, 
      priceTotal: 0, 
      sizeString: "size-string", 
      sizes: [], 
      wbsMetadata: {},
      catalog: Catalog.Custom,
      catalogNumber: 'item-catalog-number',
      assemblyItemFrequency: undefined,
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
      unitPrice: 123
    } as EstimateLineItem;
    
    return item;
  }
  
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
      unitPrice: 123
    };
    
    return componentLineItem;
  } 

  it('should map a content item to an assembly', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    spyOn(subject, 'mapContentItemToAssemblyItem');
    
    const assemblyContent = mockAssemblyContent();

    // Act
    const result = subject.mapContentItemToAssembly(assemblyContent);

    // Assert
    expect(result).toEqual({
      id: undefined,
      assemblyType: assemblyContent.assemblyType,
      catalog: assemblyContent.catalog,
      description: assemblyContent.itemDescription,
      itemId: assemblyContent.itemId,
      items: jasmine.anything(),
      measureType: assemblyContent.measureType,
    });

    expect(subject.mapContentItemToAssemblyItem).toHaveBeenCalled();
  });

  it('should default the assembly items to be an empty array', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    spyOn(subject, 'mapContentItemToAssemblyItem');
    
    const assemblyContent = mockAssemblyContent();
    assemblyContent.children = undefined;

    // Act
    const result = subject.mapContentItemToAssembly(assemblyContent);

    // Assert
    expect(result.items).toEqual([])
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
      catalogNumber: assemblyItemContent.catalogNumber,
      frequency: assemblyItemContent.assemblyItemFrequency,
      itemDescription: assemblyItemContent.itemDescription,
      itemId: assemblyItemContent.itemId,
      itemType: assemblyItemContent.itemType,
      laborHours: assemblyItemContent.laborHours,
      laborQuantity: assemblyItemContent.laborQuantity,
      manufacturer: assemblyItemContent.manufacturerName,
      material: assemblyItemContent.materialName,
      measureType: assemblyItemContent.measureType,
      priceQuantity: assemblyItemContent.priceQuantity,
      quantity: assemblyItemContent.quantity,
      size: assemblyItemContent.size,
      totalQuantity: 0,
      unitPrice: assemblyItemContent.unitPrice
    });
  });

  it('should map a line item to an assembly item', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    
    const componentLine = mockComponentLineItem();

    // Act
    const result = subject.mapLineItemToAssemblyItem(componentLine);

    // Assert
    expect(result).toEqual({
      estimateLineItemId: componentLine.id,
      assemblyItemId: result.assemblyItemId,
      catalog: componentLine.catalog,
      frequency: 0,
      itemDescription: componentLine.itemDescription,
      itemId: componentLine.itemId,
      itemType: componentLine.itemType,
      laborHours: componentLine.labor,
      laborQuantity: componentLine.laborQuantity,
      manufacturer: componentLine.manufacturer,
      material: componentLine.material,
      measureType: componentLine.measureType,
      priceQuantity: componentLine.priceQuantity,
      quantity: 0,
      size: componentLine.sizeString,
      totalQuantity: 0,
      unitPrice: componentLine.unitPrice,
    });
  });

  it('should map a line item to an assembly', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    
    let assembly = {...mockEstimateLineItem(), assemblyItemFrequency: undefined, assemblyCount: 10, assemblyLength: 100, annotationGroupId: 'annotation-group-id'};
    let content = [{...mockEstimateLineItem()}, {...mockEstimateLineItem()}];

    //"old" assemblies don't have an assemblyItemFrequency property
    assembly.assemblyItemFrequency = undefined;
    content[1].measureType = ItemMeasureType.Count;

    // Act
    const result = subject.mapEstimateLineItemToAssembly(assembly, content);

    // Assert
    expect(result).toEqual({
      id: assembly.id,
      assemblyType: assembly.assemblyType,
      catalog: assembly.catalog,
      description: assembly.itemDescription,
      itemId: assembly.itemId,
      measureType: assembly.measureType,
      length: assembly.assemblyLength,
      count: assembly.assemblyCount,
      annotationGroupId: "annotation-group-id",
      items: [
        {
          estimateLineItemId: assembly.id,
          assemblyItemId: result.items[0].assemblyItemId,
          catalog: assembly.catalog,
          catalogNumber: assembly.catalogNumber,
          frequency: 1,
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
          quantity: 0.1,
          quantityManuallyChanged: false,
          size: assembly.sizeString,
          totalQuantity: 10,
          unitPrice: assembly.unitPrice
        } as AssemblyItem,
        {
          estimateLineItemId: assembly.id,
          assemblyItemId: result.items[1].assemblyItemId,
          catalog: assembly.catalog,
          catalogNumber: assembly.catalogNumber,
          frequency: 1,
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
          quantity: 1,
          quantityManuallyChanged: false,
          size: assembly.sizeString,
          totalQuantity: 10,
          unitPrice: assembly.unitPrice
        } as AssemblyItem
      ]
    } as Assembly);
  });

  it('should map a line item to an assembly with annotationId', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    
    let assembly = {...mockEstimateLineItem(), assemblyItemFrequency: undefined, assemblyCount: 10, assemblyLength: 100, annotationId: 'annotation-id'};
    let content = [{...mockEstimateLineItem()}, {...mockEstimateLineItem()}];

    //"old" assemblies don't have an assemblyItemFrequency property
    assembly.assemblyItemFrequency = undefined;
    content[1].measureType = ItemMeasureType.Count;

    // Act
    const result = subject.mapEstimateLineItemToAssembly(assembly, content);

    // Assert
    expect(result).toEqual({
      id: assembly.id,
      assemblyType: assembly.assemblyType,
      catalog: assembly.catalog,
      description: assembly.itemDescription,
      itemId: assembly.itemId,
      measureType: assembly.measureType,
      length: assembly.assemblyLength,
      count: assembly.assemblyCount,
      annotationGroupId: assembly.annotationGroupId,
      items: [
        {
          estimateLineItemId: assembly.id,
          assemblyItemId: result.items[0].assemblyItemId,
          catalog: assembly.catalog,
          catalogNumber: assembly.catalogNumber,
          frequency: 1,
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
          quantity: 0.1,
          quantityManuallyChanged: false,
          size: assembly.sizeString,
          totalQuantity: 10,
          unitPrice: assembly.unitPrice
        } as AssemblyItem,
        {
          estimateLineItemId: assembly.id,
          assemblyItemId: result.items[1].assemblyItemId,
          catalog: assembly.catalog,
          catalogNumber: assembly.catalogNumber,
          frequency: 1,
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
          quantity: 1,
          quantityManuallyChanged: false,
          size: assembly.sizeString,
          totalQuantity: 10,
          unitPrice: assembly.unitPrice
        } as AssemblyItem
      ]
    } as Assembly);
  });

  it('should map a line item to an assembly item from Custom Item', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    
    const componentLine = mockComponentLineItem();

    // make this look like custom item
    componentLine.id = <any>[componentLine.id];

    // Act
    const result = subject.mapLineItemToAssemblyItem(componentLine);

    // Assert
    expect(result).toEqual({
      estimateLineItemId: componentLine.id[0],
      assemblyItemId: result.assemblyItemId,
      catalog: componentLine.catalog,
      frequency: 0,
      itemDescription: componentLine.itemDescription,
      itemId: componentLine.itemId,
      itemType: componentLine.itemType,
      laborHours: componentLine.labor,
      laborQuantity: componentLine.laborQuantity,
      manufacturer: componentLine.manufacturer,
      material: componentLine.material,
      measureType: componentLine.measureType,
      priceQuantity: componentLine.priceQuantity,
      quantity: 0,
      size: componentLine.sizeString,
      totalQuantity: 0,
      unitPrice: componentLine.unitPrice,
    });
  });
  

  it('should map an assembly item to a line item', () => {
    const subject = TestBed.inject(AssemblyMapperService);
    
    const assemblyItem : AssemblyItem = {
      estimateLineItemId: 'id',
      assemblyItemId: 'id',
      frequency: 10,
      quantity: 1,
      catalog: 'catalog',
      catalogNumber: 'catalog-number',
      itemDescription: 'description',
      itemId: 'item-id',
      itemType: 'item-type',
      laborHours: 50,
      laborQuantity: 100,
      manufacturer: 'manufacturer',
      material: 'material',
      measureType: ItemMeasureType.Length,
      priceQuantity: 100,
      size: 'item-size',
      unitPrice: 123,
      totalQuantity: 5
    }

    // Act
    const result = subject.mapAssemblyItemToLineItem(assemblyItem);

    // Assert
    expect(result).toEqual(jasmine.objectContaining({
      id: assemblyItem.estimateLineItemId,
      assemblyItemFrequency: assemblyItem.frequency,
      assemblyItemQuantity: assemblyItem.quantity,
      catalog: assemblyItem.catalog,
      catalogNumber: assemblyItem.catalogNumber,
      itemDescription: assemblyItem.itemDescription,
      itemId: assemblyItem.itemId,
      itemType: assemblyItem.itemType,
      labor: assemblyItem.laborHours,
      laborQuantity: assemblyItem.laborQuantity,
      manufacturer: assemblyItem.manufacturer,
      material: assemblyItem.material,
      measureType: assemblyItem.measureType,
      priceQuantity: assemblyItem.priceQuantity,
      quantity: assemblyItem.totalQuantity,
      sizeString: assemblyItem.size,
      unitPrice: assemblyItem.unitPrice,
    }));
  });
});
