import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

import { CostCenterService } from './costcenter.service';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

const config: CostLibraryConfig = { costLibraryURI: 'http://localhost:49792/costlibraries' } as CostLibraryConfig;
const baseUrl = `${config.costLibraryURI}/costcenters`;

describe(CostCenterService.name, () => {
  let subject: CostCenterService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useValue: config }],
    });
    subject = TestBed.inject(CostCenterService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('add', () => {
    it('should create a new cost center when valid data is provided', () => {
      const newCenter = { name: 'New Center' };
      const created = { id: 'new-id', name: 'New Center' };
      let result: any;

      subject.add(newCenter as any).subscribe((data) => (result = data));

      const req = httpController.expectOne(`${baseUrl}/`);
      req.flush(created);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toBe(`${baseUrl}/`);
      expect(req.request.body).toEqual(newCenter);
      expect(result).toEqual(created);
      expect(result.id).toBe('new-id');
    });
  });

  describe('update', () => {
    it('should patch a cost center when id and patch operations are provided', () => {
      const id = 'abc-123';
      const patch = new JsonPatch();
      patch.replace('name', 'Updated Center');
      let result: any;

      subject.update(id, patch).subscribe((data) => (result = data));

      const req = httpController.expectOne(`${baseUrl}/${id}`);
      req.flush({ id, name: 'Updated Center' });

      expect(req.request.method).toBe('PATCH');
      expect(req.request.url).toBe(`${baseUrl}/${id}`);
      expect(req.request.body).toEqual(patch.items);
      expect(result.id).toBe(id);
      expect(result.name).toBe('Updated Center');
    });
  });

  describe('delete', () => {
    it('should delete a cost center when id is provided', () => {
      const id = 'abc-123';
      let result: any;

      subject.delete(id).subscribe((data) => (result = data));

      const req = httpController.expectOne(`${baseUrl}/${id}`);
      req.flush(true);

      expect(req.request.method).toBe('DELETE');
      expect(req.request.url).toBe(`${baseUrl}/${id}`);
      expect(result).toBe(true);
    });
  });
});
