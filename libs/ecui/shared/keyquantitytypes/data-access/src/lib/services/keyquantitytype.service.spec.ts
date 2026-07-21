import { TestBed } from '@angular/core/testing';

import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { KeyQuantityTypeService } from './keyquantitytype.service';
import { KeyQuantityTypeDto } from '../models/dto/keyquantitytype';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe(KeyQuantityTypeService.name, () => {
  let subject: KeyQuantityTypeService;
  let httpTestingController: HttpTestingController;

  const makeKeyQuantityType = (id: string, name: string = '', datemodified: Date = undefined): KeyQuantityTypeDto => ({
    id,
    name: name || `name-${id}`,
    lastModified: datemodified,
    lastModifiedBy: '',
    lastModifiedById: '',
    created: datemodified,
    createdBy: '',
    createdById: '',
  });

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }],
    });
    subject = TestBed.inject(KeyQuantityTypeService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('getAllKeyQuantityTypes', () => {
    it('should return all key quantity types when requested', () => {
      const costLibrary = [makeKeyQuantityType('1'), makeKeyQuantityType('2', 'name')];
      const results: KeyQuantityTypeDto[][] = [];

      subject.getAllKeyQuantityTypes().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/keyquantitytypes/`);
      expect(testRequest.request.method).toEqual('GET');
      testRequest.flush(costLibrary);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(costLibrary);
    });

    it('should propagate error when HTTP request fails', () => {
      let error: unknown;

      subject.getAllKeyQuantityTypes().subscribe({
        next: () => {
          throw new Error('should not emit');
        },
        error: (err) => (error = err),
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/keyquantitytypes/`);
      testRequest.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      expect(error).toBeDefined();
    });
  });

  describe('hardDeleteKeyQuantityType', () => {
    it('should send DELETE request to hard-delete endpoint when id is provided', () => {
      const keyQuantityType = makeKeyQuantityType('1', 'harddelete');
      const results: KeyQuantityTypeDto[] = [];

      subject.hardDeleteKeyQuantityType(keyQuantityType.id).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        `${config.costLibraryURI}/keyquantitytypes/${keyQuantityType.id}/hard`
      );
      expect(testRequest.request.method).toEqual('DELETE');
      testRequest.flush(keyQuantityType);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(keyQuantityType);
    });

    it('should propagate error when hard delete request fails', () => {
      let error: unknown;

      subject.hardDeleteKeyQuantityType('1').subscribe({
        next: () => {
          throw new Error('should not emit');
        },
        error: (err) => (error = err),
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/keyquantitytypes/1/hard`);
      testRequest.flush('Not found', { status: 404, statusText: 'Not Found' });

      expect(error).toBeDefined();
    });
  });
});
