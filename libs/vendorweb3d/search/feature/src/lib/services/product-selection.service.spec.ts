import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductSelectionService } from './product-selection.service';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

describe('ProductSelectionService', () => {
  let service: ProductSelectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductSelectionService],
    });

    service = TestBed.inject(ProductSelectionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('addToSelectedProductsPerPage should add a product to the selected set', () => {
    const pageNumber = 5;
    const testProductId = 25;

    service.addToSelectedProductsPerPage(testProductId, pageNumber);

    expect(service.selectedProductsPerPage[pageNumber].has(testProductId)).toBe(true);
  });

  it('removeFromSelectedProductsPerPage should remove a product from the selected set', () => {
    const pageNumber = 10;
    const testProductId = 25789;

    service.addToSelectedProductsPerPage(testProductId, pageNumber);

    service.removeFromSelectedProductsPerPage(testProductId, pageNumber);

    expect(service.selectedProductsPerPage[pageNumber].has(testProductId)).toBe(false);
  });

  it('selectAllProductsOnPage should select all products on the page', () => {
    const productIds = [1, 2, 3];
    const pageNumber = 1;

    service.selectAllProductsOnPage(productIds, pageNumber);

    expect(service.selectedProductsPerPage[pageNumber].size).toBe(productIds.length);
  });

  it('deselectAllProductsOnPage should clear selected products on the page', () => {
    const productIds = [1, 2, 3];
    const pageNumber = 2000;

    service.selectAllProductsOnPage(productIds, pageNumber);
    service.deselectAllProductsOnPage(pageNumber);

    expect(service.selectedProductsPerPage[pageNumber].size).toBe(0);
  });

  it('clearSelectedProductsPerPage should clear all selected products', () => {
    const productIds = [1, 2, 3];
    const pageNumber = 150;

    service.selectAllProductsOnPage(productIds, pageNumber);
    service.clearSelectedProductsPerPage();

    expect(service.selectedProductsPerPage).toEqual({});
  });

  it('getProductsPageSelectionState should return selection state value as "null" if some items are selected', () => {
    const pageNumber = 37;
    const products = [
      {
        id: 1,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        files: [
          {
            id: 'file1',
            productId: 1,
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ],
        material: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
      } as ProductDetails,
      {
        id: 2,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        files: [
          {
            id: 'file1',
            productId: 1,
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ],
        material: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
      } as ProductDetails,
    ];

    service.selectAllProductsOnPage([1], pageNumber);

    const result = service.getProductsPageSelectionState(products, pageNumber);

    expect(result).toBeNull();
  });

  it('getProductsPageSelectionState should return selection state value as "true" if all items are selected', () => {
    const pageNumber = 1111;
    const productIds = [1, 2];
    const products = [
      {
        id: 1,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        files: [
          {
            id: 'file1',
            productId: 1,
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ],
        material: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
      } as ProductDetails,
      {
        id: 2,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        files: [
          {
            id: 'file1',
            productId: 1,
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ],
        material: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
      } as ProductDetails,
    ];

    service.selectAllProductsOnPage(productIds, pageNumber);

    const result = service.getProductsPageSelectionState(products, pageNumber);

    expect(result).toBe(true);
  });

  it('getProductsPageSelectionState should return selection state as "false" if all items are deselected', () => {
    const pageNumber = 777;
    const products = [
      {
        id: 1,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        files: [
          {
            id: 'file1',
            productId: 1,
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ],
        material: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
      } as ProductDetails,
      {
        id: 2,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        files: [
          {
            id: 'file1',
            productId: 1,
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ],
        material: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
      } as ProductDetails,
    ];

    service.deselectAllProductsOnPage(pageNumber);
    const result = service.getProductsPageSelectionState(products, pageNumber);

    expect(result).toBe(false);
  });

  it('removeItemsFromAllPages should remove products by id from the selected set', () => {
    const pageNumber = 1;
    const itemsToRemove = [1, 2, 3];
    const productIds = [1, 2, 3, 4];

    service.selectAllProductsOnPage(productIds, pageNumber);

    service.removeItemsFromAllPages(itemsToRemove);

    expect(service.selectedProductsPerPage[pageNumber].has(1)).toBe(false);
    expect(service.selectedProductsPerPage[pageNumber].has(2)).toBe(false);
    expect(service.selectedProductsPerPage[pageNumber].has(3)).toBe(false);
    expect(service.selectedProductsPerPage[pageNumber].has(4)).toBe(true);
  });

  it('isSelected should return true if the product is selected on the given page', () => {
    const productId = 1;
    const pageNumber = 2;

    service.addToSelectedProductsPerPage(productId, pageNumber);

    const result = service.isSelected(productId, pageNumber);

    expect(result).toBe(true);
  });

  it('isSelected should return false if the product is not selected on the given page', () => {
    const productId = 1;
    const pageNumber = 2;

    service.removeFromSelectedProductsPerPage(productId, pageNumber);

    const result = service.isSelected(productId, pageNumber);

    expect(result).toBe(false);
  });

  it('isSelected should return false if the page does not exist', () => {
    const productId = 1;
    const pageNumber = 999;

    const result = service.isSelected(productId, pageNumber);

    expect(result).toBe(false);
  });
});
