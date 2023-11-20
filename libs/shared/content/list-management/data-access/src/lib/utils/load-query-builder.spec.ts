import { HttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { LoadQueryBuilder } from './load-query-builder';

describe('LoadQueryBuilder', () => {
  let httpClient: HttpClient;
  let loadQueryBuilder: LoadQueryBuilder;

  beforeEach(() => {
    httpClient = jasmine.createSpyObj('HttpClient', ['get']);
    loadQueryBuilder = new LoadQueryBuilder('baseURI', 'loadEndpoint', 'resourceId', httpClient);
  });

  it('should be created', () => {
    expect(loadQueryBuilder).toBeTruthy();
  });

  describe('execute', () => {
    it('should return an empty array if the query is invalid', async () => {
      loadQueryBuilder = new LoadQueryBuilder(null, null, null, httpClient);

      const result = await loadQueryBuilder.execute();

      expect(result).toEqual({ data: [], totalCount: 0 });
    });

    it('should return an empty array if the response is invalid', async () => {
      (httpClient.get as jasmine.Spy).and.returnValue(of({}));

      const result = await loadQueryBuilder.execute();

      expect(result).toEqual({ data: [], totalCount: 0 });
    });

    it('should return the response if the response is valid', async () => {
      (httpClient.get as jasmine.Spy).and.returnValue(of({ data: [{ id: '1' }], totalCount: 1 }));

      const result = await loadQueryBuilder.execute();

      expect(result).toEqual({ data: [{ id: '1' }], totalCount: 1 });
    });

    it('should return an empty array if the response is invalid', async () => {
      (httpClient.get as jasmine.Spy).and.returnValue(throwError({}));

      const result = await loadQueryBuilder.execute();

      expect(result).toEqual({ data: [], totalCount: 0 });
    });
  });
});
