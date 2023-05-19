import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AltItemsService } from './alt-items.service';
import { ProductClassification } from '@hcworkspace/sxui/job-analysis/model';

describe('AltItemsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AltItemsService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AltItemsService);
    expect(subject).toBeTruthy();
  });

  describe('search()', () => {
    it('should call search method', () => {
      const subject = TestBed.inject(AltItemsService);
      const searchSpy = spyOn(subject, 'search').and.callThrough();
      subject.search(1, 10);
      expect(searchSpy).toHaveBeenCalled();
    });
  });

  describe('mockAltItemsData()', () => {
    it('should call mockAltItemsData method', () => {
      const subject = TestBed.inject(AltItemsService);
      const mockAltItemsDataSpy = spyOn(subject, 'mockAltItemsData').and.callThrough();
      const mockData = subject.mockAltItemsData(1, 10);
      expect(mockAltItemsDataSpy).toHaveBeenCalled();
      expect(mockData[0].id).toBeDefined();
      expect(mockData[0].resUpc).toBeDefined();
      expect(mockData[0].description).toEqual('description-10-1');
      expect(mockData[0].resManufacturer).toEqual('manufacturer-10-1');
      expect(mockData[0].resManufacturerCatalogCode).toEqual('EMTELB1-1/2X30-10-1');
      expect(mockData[0].size).toBeDefined();
      expect(mockData[0].price).toBeDefined();
    });
  });

  describe('getRandomInt()', () => {
    it('should call getRandomInt method', () => {
      const subject = TestBed.inject(AltItemsService);
      const getRandomIntSpy = spyOn(subject, 'getRandomInt').and.callThrough();
      const randomNumber = subject.getRandomInt(1, 10);
      expect(getRandomIntSpy).toHaveBeenCalled();
      expect(randomNumber).toBeDefined();
    });
  });

  describe('getDrillDownFilterData()', () => {
    it('should call getDrillDownFilterData method', () => {
      const subject = TestBed.inject(AltItemsService);
      const getDrillDownFilterDataSpy = spyOn(subject, 'getDrillDownFilterData').and.callThrough();
      subject.getDrillDownFilterData();
      expect(getDrillDownFilterDataSpy).toHaveBeenCalled();
    });
  });

  describe('getResultFilterData()', () => {
    it('should call getResultFilterData method', () => {
      const subject = TestBed.inject(AltItemsService);
      const getResultFilterDataSpy = spyOn(subject, 'getResultFilterData').and.callThrough();
      subject.getResultFilterData();
      expect(getResultFilterDataSpy).toHaveBeenCalled();
    });
  });
  
  describe('getSubCategoriesFilterData()', () => {
    [
      { key: ProductClassification.manufacturerName, parentCategories: [] },
      { key: ProductClassification.componentGroup, parentCategories: [] },
      {
        key: ProductClassification.componentGroup,
        parentCategories: [
          {
            filterKey: 'componentGroup',
            filterHeading: 'Component Group',
            id: '4a6eee7a-eaf5-8614-adaa-3d9deb791811',
            hasChildren: true,
            children: [
              {
                id: '7164c3be-94cd-2608-9e83-883a4b4fa76d',
                filterHeading: 'Grounding & Bonding',
                filterKey: 'componentGroup',
                filterValue: ['Grounding & Bonding'],
                hasChildren: true,
              },
            ],
            areChildrenLoaded: true,
          },
        ],
      },
    ].forEach((testCase) => {
      it('should call getSubCategoriesFilterData method', () => {
        const subject = TestBed.inject(AltItemsService);
        const getDrillDownFilterDataSpy = spyOn(subject, 'getSubCategoriesFilterData').and.callThrough();
        subject.getSubCategoriesFilterData(testCase.key, testCase.parentCategories);
        expect(getDrillDownFilterDataSpy).toHaveBeenCalled();
      });
    });
  });
});
