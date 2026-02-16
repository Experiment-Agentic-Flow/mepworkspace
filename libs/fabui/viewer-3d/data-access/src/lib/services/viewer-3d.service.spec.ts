import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { firstValueFrom } from 'rxjs';
import { Viewer3DService } from './viewer-3d.service';

describe('Viewer3DService', () => {
  let service: Viewer3DService;
  let apiBaseUri: string;

  const mockBillOfMaterial: BOMItem = {
    id: '5',
    partNumber: 'VENT-005',
    name: 'Industrial Ventilation Ductwork',
    category: 'Ductwork',
    quantity: 12,
    length: 15,
    totalWeight: 420.0,
    status: 'shipped',
    weight: 35.0,
    size: '18 inch x 12 inch',
  };

  beforeEach(() => {
    apiBaseUri = 'http://api.test';
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [Viewer3DService, { provide: API_SERVICE_BASE_URI, useValue: apiBaseUri }],
    });
    service = TestBed.inject(Viewer3DService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBillOfMaterials', () => {
    it('should return array of BOMItems', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials());

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(10);
    });

    it('should return BOMItems with required properties', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials());
      const bom = result[0];

      expect(bom.id).toBeDefined();
      expect(bom.partNumber).toBeDefined();
      expect(bom.name).toBeDefined();
      expect(bom.category).toBeDefined();
      expect(bom.quantity).toBeDefined();
      expect(bom.status).toBeDefined();
    });

    it('should contain valid BOMItem data with correct types', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials());
      const bom = result[0];

      expect(typeof bom.id).toBe('string');
      expect(typeof bom.partNumber).toBe('string');
      expect(typeof bom.name).toBe('string');
      expect(typeof bom.quantity).toBe('number');
      expect(['pending', 'validated', 'approved', 'fabricated', 'shipped', 'installed']).toContain(bom.status);
    });

    it('should have unique IDs for each item', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials());
      const ids = result.map((item) => item.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should contain items from different categories', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials());
      const categories = result.map((item) => item.category);

      expect(new Set(categories).size).toBeGreaterThan(1);
    });

    it('should contain mock BOMItem with all properties', async () => {
      const result = await firstValueFrom(service.getBillOfMaterials());
      const ductworkItem = result.find((item) => item.category === 'Ductwork');

      expect(ductworkItem).toEqual(mockBillOfMaterial);
    });
  });
});
