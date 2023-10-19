import { TestBed } from '@angular/core/testing';
import { AssemblyMapperService } from './assembly-mapper.service';
import { AssemblyType, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";

describe('AssemblyMapperService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyMapperService],
    });
  });

  const mockAssemblyContent = () => {
    const assemblyContent = {
      itemId: 'item-id',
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
  
  const mockComponentLineItem = () => {
    const componentLineItem = {
      id: 'id',
      catalog: 'catalog' as any,
      itemDescription: 'item-description',
      itemId: 'item-id',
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
