import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { Viewer3DService } from './viewer-3d.service';

const MOCK_BASE_URI = 'https://api.example.com';

describe('Viewer3DService', () => {
  let subject: Viewer3DService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [
        Viewer3DService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_SERVICE_BASE_URI, useValue: MOCK_BASE_URI },
      ],
    });

    subject = TestBed.inject(Viewer3DService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  describe('getBillOfMaterials', () => {
    it('should POST to the correct URL with offset pagination parameters', async () => {
      // Arrange
      const resultPromise = firstValueFrom(subject.getBillOfMaterials());

      // Act
      const req = httpController.expectOne(`${MOCK_BASE_URI}/part/search`);

      // Assert
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        pagination: { type: 'offset', pageIndex: 0, pageSize: 500 },
      });

      req.flush({ data: [] });
      await resultPromise;
    });

    it('should map API response to BOMItem array with correct field mapping', async () => {
      // Arrange
      const apiPart = {
        id: 'part-1',
        partId: 'P001',
        data: { productName: 'Elbow 90', category: 'Fittings', length: 10, weight: 2.5, size: '4 inch' },
      };

      const resultPromise = firstValueFrom(subject.getBillOfMaterials());

      // Act
      httpController.expectOne(`${MOCK_BASE_URI}/part/search`).flush({ data: [apiPart] });
      const result = await resultPromise;

      // Assert
      expect(result).toEqual<BOMItem[]>([
        {
          id: 'part-1',
          partId: 'P001',
          name: 'Elbow 90',
          category: 'Fittings',
          quantity: 0,
          length: 10,
          totalWeight: 2.5,
          status: '',
          size: '4 inch',
          weight: 2.5,
        },
      ]);
    });

    it('should default quantity to 0 and status to empty string for every part', async () => {
      // Arrange
      const apiPart = {
        id: 'part-2',
        partId: 'P002',
        data: { productName: 'Tee', category: 'Fittings', length: null, weight: null, size: null },
      };

      const resultPromise = firstValueFrom(subject.getBillOfMaterials());

      // Act
      httpController.expectOne(`${MOCK_BASE_URI}/part/search`).flush({ data: [apiPart] });
      const result = await resultPromise;

      // Assert
      expect(result[0].quantity).toBe(0);
      expect(result[0].status).toBe('');
    });

    it('should return an empty array when API response contains no parts', async () => {
      // Arrange
      const resultPromise = firstValueFrom(subject.getBillOfMaterials());

      // Act
      httpController.expectOne(`${MOCK_BASE_URI}/part/search`).flush({ data: [] });
      const result = await resultPromise;

      // Assert
      expect(result).toEqual([]);
    });

    it('should map all parts when API response contains multiple entries', async () => {
      // Arrange
      const apiParts = [
        {
          id: '1',
          partId: 'P1',
          data: { productName: 'Part A', category: 'Cat A', length: 5, weight: 1, size: '2 inch' },
        },
        {
          id: '2',
          partId: 'P2',
          data: { productName: 'Part B', category: 'Cat B', length: 8, weight: 3, size: '3 inch' },
        },
      ];

      const resultPromise = firstValueFrom(subject.getBillOfMaterials());

      // Act
      httpController.expectOne(`${MOCK_BASE_URI}/part/search`).flush({ data: apiParts });
      const result = await resultPromise;

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('1');
      expect(result[1].id).toBe('2');
    });

    it('should propagate HTTP errors to the caller', () => {
      // Arrange
      let caughtError: unknown;
      subject.getBillOfMaterials().subscribe({
        error: (err) => {
          caughtError = err;
        },
      });

      // Act
      httpController
        .expectOne(`${MOCK_BASE_URI}/part/search`)
        .flush(null, { status: 500, statusText: 'Internal Server Error' });

      // Assert
      expect(caughtError).toBeDefined();
    });
  });
});
