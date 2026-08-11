import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CalculationsService } from './calculations.service';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import {
  FileCalculationResponse,
  FileCalculation,
  CalculationChangesResponse,
} from '@hcworkspace/building-materials/file-processing/model';

describe('CalculationsService', () => {
  let service: CalculationsService;
  let httpMock: HttpTestingController;
  const baseUri = 'http://test-api.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CalculationsService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });

    service = TestBed.inject(CalculationsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCalculations', () => {
    it('should return calculations for a given fileId', () => {
      const fileId = 'test-file-123';
      const mockCalculations: FileCalculation[] = [
        {
          targetField: 'UPC',
          dataType: 'String',
          formula: null,
          sourceFields: [
            {
              name: 'UPC',
              sampleValues: ['69029108774', '69029108763'],
            },
          ],
        },
        {
          targetField: 'Price',
          dataType: 'Number',
          formula: 'MULTIPLY(Quantity, UnitPrice)',
          sourceFields: [
            {
              name: 'Quantity',
              sampleValues: ['10', '20'],
            },
            {
              name: 'UnitPrice',
              sampleValues: ['5.99', '12.50'],
            },
          ],
        },
      ];
      const mockResponse: FileCalculationResponse = {
        fileId,
        calculations: mockCalculations,
        primaryKeyTargetFields: ['UPC'],
      };

      service.getCalculations(fileId).subscribe((response) => {
        expect(response).toEqual(mockResponse);
        expect(response.fileId).toBe(fileId);
        expect(response.calculations.length).toBe(2);
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');

      req.flush(mockResponse);
    });

    it('should handle HTTP errors', () => {
      const fileId = 'error-file';
      const errorMessage = 'Server error';

      service.getCalculations(fileId).subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations?fileId=${fileId}`);

      req.flush(errorMessage, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('confirmCalculations', () => {
    it('should POST fileId to /Calculations/Confirm', () => {
      const fileId = 'test-file-123';
      let completed = false;

      service.confirmCalculations(fileId).subscribe(() => {
        completed = true;
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Confirm`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ fileId });

      req.flush(null);
      expect(completed).toBe(true);
    });

    it('should handle HTTP errors on confirm', () => {
      const fileId = 'error-file';
      const errorMessage = 'Confirmation failed';

      service.confirmCalculations(fileId).subscribe({
        next: () => fail('should have failed with 400 error'),
        error: (error) => {
          expect(error.status).toBe(400);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Confirm`);
      expect(req.request.method).toBe('POST');

      req.flush(errorMessage, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('saveCalculations', () => {
    it('should PUT the request body to /Calculations', () => {
      const request: FileCalculationResponse = {
        fileId: 'test-file-123',
        calculations: [],
        primaryKeyTargetFields: ['UPC', 'GTIN'],
      };
      let completed = false;

      service.saveCalculations(request).subscribe(() => {
        completed = true;
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(request);

      req.flush(null);
      expect(completed).toBe(true);
    });

    it('should handle HTTP errors on save', () => {
      const request: FileCalculationResponse = { fileId: 'error-file', calculations: [], primaryKeyTargetFields: [] };
      const errorMessage = 'Save failed';

      service.saveCalculations(request).subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations`);
      expect(req.request.method).toBe('PUT');

      req.flush(errorMessage, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('getCalculationChanges', () => {
    it('should return calculation changes for a given fileId', () => {
      const fileId = 'test-file-123';
      const mockResponse: CalculationChangesResponse = {
        hasChanges: true,
        fileId,
        primaryKeyChanges: [{ previousPrimaryKeys: ['OldPK1', 'OldPK2'], newPrimaryKey: ['NewPK1'] }],
        mappingChanges: [
          { sourceField: 'SourceA', previousTargetFields: ['OldTarget'], newTargetFields: ['NewTarget'] },
        ],
        calculationChanges: [{ targetField: 'FieldA', previousFormula: 'OldFormula', newFormula: 'NewFormula' }],
      };

      service.getCalculationChanges(fileId).subscribe((response) => {
        expect(response).toEqual(mockResponse);
        expect(response.fileId).toBe(fileId);
        expect(response.hasChanges).toBe(true);
        expect(response.primaryKeyChanges.length).toBe(1);
        expect(response.mappingChanges.length).toBe(1);
        expect(response.calculationChanges.length).toBe(1);
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Changes?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');

      req.flush(mockResponse);
    });

    it('should return response with hasChanges false when no changes exist', () => {
      const fileId = 'no-changes-file';
      const mockResponse: CalculationChangesResponse = {
        hasChanges: false,
        fileId,
        primaryKeyChanges: [],
        mappingChanges: [],
        calculationChanges: [],
      };

      service.getCalculationChanges(fileId).subscribe((response) => {
        expect(response.hasChanges).toBe(false);
        expect(response.primaryKeyChanges).toEqual([]);
        expect(response.mappingChanges).toEqual([]);
        expect(response.calculationChanges).toEqual([]);
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Changes?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');

      req.flush(mockResponse);
    });

    it('should handle HTTP errors', () => {
      const fileId = 'error-file';
      const errorMessage = 'Server error';

      service.getCalculationChanges(fileId).subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Changes?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');

      req.flush(errorMessage, { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle 404 when file not found', () => {
      const fileId = 'not-found-file';

      service.getCalculationChanges(fileId).subscribe({
        next: () => fail('should have failed with 404 error'),
        error: (error) => {
          expect(error.status).toBe(404);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Changes?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');

      req.flush('File not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('deleteBusinessRule', () => {
    it('should DELETE to /Calculations/Variant with request body', () => {
      const fileId = 'test-file-123';
      const targetField = 'Price';
      const formula = 'MULTIPLY(Quantity, UnitPrice)';
      let completed = false;

      service.deleteBusinessRule(fileId, targetField, formula).subscribe(() => {
        completed = true;
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Variant`);
      expect(req.request.method).toBe('DELETE');
      expect(req.request.body).toEqual({ fileId, targetField, formula });

      req.flush(null);
      expect(completed).toBe(true);
    });

    it('should handle HTTP errors on delete', () => {
      const fileId = 'error-file';
      const targetField = 'Price';
      const formula = 'INVALID_FORMULA';

      service.deleteBusinessRule(fileId, targetField, formula).subscribe({
        next: () => fail('should have failed with 404 error'),
        error: (error) => {
          expect(error.status).toBe(404);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Variant`);
      expect(req.request.method).toBe('DELETE');

      req.flush('Business rule not found', { status: 404, statusText: 'Not Found' });
    });

    it('should handle server errors on delete', () => {
      const fileId = 'server-error-file';
      const targetField = 'Amount';
      const formula = 'SUM(Values)';

      service.deleteBusinessRule(fileId, targetField, formula).subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Variant`);
      expect(req.request.method).toBe('DELETE');

      req.flush('Internal server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('validateFormula', () => {
    it('should validate a formula and return valid response', () => {
      const request = {
        formula: 'TRIM([Field])',
        sourceFields: ['Field'],
      };
      const mockResponse = { isValid: true, errorMessage: null };

      service.validateFormula(request).subscribe((response) => {
        expect(response).toEqual(mockResponse);
        expect(response.isValid).toBe(true);
        expect(response.errorMessage).toBeNull();
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Validate`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);

      req.flush(mockResponse);
    });

    it('should return invalid response with error message', () => {
      const request = {
        formula: 'INVALID_SYNTAX',
        sourceFields: ['Field'],
      };
      const mockResponse = { isValid: false, errorMessage: 'Invalid function name' };

      service.validateFormula(request).subscribe((response) => {
        expect(response.isValid).toBe(false);
        expect(response.errorMessage).toBe('Invalid function name');
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Validate`);
      expect(req.request.method).toBe('POST');

      req.flush(mockResponse);
    });

    it('should handle HTTP errors', () => {
      const request = {
        formula: 'TRIM([Field])',
        sourceFields: ['Field'],
      };

      service.validateFormula(request).subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${baseUri}/Calculations/Validate`);
      expect(req.request.method).toBe('POST');

      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
