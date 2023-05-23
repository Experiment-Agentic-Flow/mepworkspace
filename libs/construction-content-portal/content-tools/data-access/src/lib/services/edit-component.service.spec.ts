import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EditComponentService } from './edit-component.service';

describe('EditComponentService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EditComponentService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EditComponentService);
    expect(subject).toBeTruthy();
  });

  describe('search()', () => {
    it('should call search method', () => {
      const subject = TestBed.inject(EditComponentService);
      const searchSpy = spyOn(subject, 'search').and.callThrough();
      subject.search(1, 10);
      expect(searchSpy).toHaveBeenCalled();
    });
  });

  describe('mockEditComponentsData()', () => {
    it('should call mockEditComponentsData method', () => {
      const subject = TestBed.inject(EditComponentService);
      const mockEditComponentsDataSpy = spyOn(subject, 'mockEditComponentsData').and.callThrough();
      const mockData = subject.mockEditComponentsData(1, 10);
      expect(mockEditComponentsDataSpy).toHaveBeenCalled();
      expect(mockData[0].id).toBeDefined();
      expect(mockData[0].itemDescription).toBeDefined();
      expect(mockData[0].manufacturer).toEqual('manufacturer-10-1');
      expect(mockData[0].catalogNumber).toEqual('EMTELB1-1/2X30-10-1');
      expect(mockData[0].itemType).toEqual('item-10-1');
      expect(mockData[0].size).toBeDefined();
    });
  });

  describe('getRandomInt()', () => {
    it('should call getRandomInt method', () => {
      const subject = TestBed.inject(EditComponentService);
      const getRandomIntSpy = spyOn(subject, 'getRandomInt').and.callThrough();
      const randomNumber = subject.getRandomInt(1, 10);
      expect(getRandomIntSpy).toHaveBeenCalled();
      expect(randomNumber).toBeDefined();
    });
  });

  describe('getDrillDownFilterData()', () => {
    it('should call getDrillDownFilterData method', () => {
      const subject = TestBed.inject(EditComponentService);
      const getDrillDownFilterDataSpy = spyOn(subject, 'getDrillDownFilterData').and.callThrough();
      subject.getDrillDownFilterData();
      expect(getDrillDownFilterDataSpy).toHaveBeenCalled();
    });
  });

  describe('getResultFilterData()', () => {
    it('should call getResultFilterData method', () => {
      const subject = TestBed.inject(EditComponentService);
      const getResultFilterDataSpy = spyOn(subject, 'getResultFilterData').and.callThrough();
      subject.getResultFilterData();
      expect(getResultFilterDataSpy).toHaveBeenCalled();
    });
  });
});
