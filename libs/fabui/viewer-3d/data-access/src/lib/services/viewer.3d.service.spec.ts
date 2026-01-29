import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { BillOfMaterials } from '@hcworkspace/fabui/bill-of-materials/models';
import { Viewer3DService } from './billOfMaterials.service';

describe('BillOfMaterialsService', () => {
  let service:Viewer3DService;

  const mockBillOfMaterial: BillOfMaterials = {
    id: '1',
    name: 'Commercial HVAC System - Building A',
    D: 'BOM-2024-001',
    sequence: '001',
    suffix: 'A',
    number: 'HVAC-001',
    company: 'ABC Mechanical Inc.',
    projectPhoto: 'https://via.placeholder.com/150',
    assignedShop: 'Shop 1 - North',
    startDate: '2024-01-15T00:00:00.000Z',
    endDate: '2024-06-30T00:00:00.000Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BillOfMaterialsService],
    });
    service = TestBed.inject(BillOfMaterialsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBillOfMaterials', () => {
    it('should return mock bill of materials with default pagination', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials());

      expect(result.billOfMaterials).toBeDefined();
      expect(result.billOfMaterials.length).toBe(5);
      expect(result.totalCount).toBe(5);
      expect(result.stats.totalActiveProjects).toBe(5);
      expect(result.stats.totalAvgCompletion).toBe(65);
    });

    it('should return mock bill of materials with custom pagination - page 1', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials(1, 2));

      expect(result.billOfMaterials.length).toBe(2);
      expect(result.totalCount).toBe(5);
      expect(result.billOfMaterials[0].id).toBe('1');
      expect(result.billOfMaterials[1].id).toBe('2');
    });

    it('should return mock bill of materials with custom pagination - page 2', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials(2, 2));

      expect(result.billOfMaterials.length).toBe(2);
      expect(result.totalCount).toBe(5);
      expect(result.billOfMaterials[0].id).toBe('3');
      expect(result.billOfMaterials[1].id).toBe('4');
    });

    it('should return remaining items on last page', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials(3, 2));

      expect(result.billOfMaterials.length).toBe(1);
      expect(result.totalCount).toBe(5);
      expect(result.billOfMaterials[0].id).toBe('5');
    });

    it('should return empty array when page exceeds available data', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials(10, 2));

      expect(result.billOfMaterials.length).toBe(0);
      expect(result.totalCount).toBe(5);
    });

    it('should return all items with large page size', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials(1, 1000));

      expect(result.billOfMaterials.length).toBe(5);
      expect(result.totalCount).toBe(5);
    });

    it('should contain valid bill of materials data', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials(1, 5));

      const bom = result.billOfMaterials[0];
      expect(bom.id).toBeDefined();
      expect(bom.name).toBeDefined();
      expect(bom.D).toBeDefined();
      expect(bom.sequence).toBeDefined();
      expect(bom.suffix).toBeDefined();
      expect(bom.number).toBeDefined();
      expect(bom.company).toBeDefined();
      expect(bom.assignedShop).toBeDefined();
      expect(bom.startDate).toBeDefined();
    });
  });
});



