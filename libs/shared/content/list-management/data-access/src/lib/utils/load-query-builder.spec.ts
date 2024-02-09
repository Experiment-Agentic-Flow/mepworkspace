import { HttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { LoadQueryBuilder } from './load-query-builder';
import { MockService } from 'ng-mocks';

describe('LoadQueryBuilder', () => {
  let httpClient: HttpClient;
  let loadQueryBuilder: LoadQueryBuilder;

  beforeEach(() => {
    httpClient = MockService(HttpClient);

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
      jest.spyOn(httpClient, 'get').mockReturnValue(of({}));

      const result = await loadQueryBuilder.execute();

      expect(result).toEqual({ data: [], totalCount: 0 });
    });

    it('should return the response if the response is valid', async () => {
      jest.spyOn(httpClient, 'get').mockReturnValue(of({ data: [{ id: '1' }], totalCount: 1 }));

      const result = await loadQueryBuilder.execute();

      expect(result).toEqual({ data: [{ id: '1' }], totalCount: 1 });
    });

    it('should return an empty array if the response is invalid', async () => {
      jest.spyOn(httpClient, 'get').mockImplementation(() => throwError(() => new Error('test')));

      const result = await loadQueryBuilder.execute();

      expect(result).toEqual({ data: [], totalCount: 0 });
    });
  });
});
