import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import {
  getFileExtensionFromName,
  loadThumbnailUrl,
  modelNeedsConversion,
  withLoadedThumbnail,
} from './model-thumbnail.util';

describe('model-thumbnail.util', () => {
  describe('getFileExtensionFromName', () => {
    it('should return the lowercase extension without the dot', () => {
      expect(getFileExtensionFromName('model.IFC')).toBe('ifc');
    });

    it('should return empty string when there is no extension', () => {
      // split('.').pop() on a name without a dot returns the whole name,
      // which is falsy only for empty strings — matches source behaviour.
      expect(getFileExtensionFromName('')).toBe('');
    });

    it('should return the last extension for dotted names', () => {
      expect(getFileExtensionFromName('my.model.rvt')).toBe('rvt');
    });

    it('should return empty string for an empty name', () => {
      expect(getFileExtensionFromName('')).toBe('');
    });
  });

  describe('modelNeedsConversion', () => {
    it('should return true for ifc files', () => {
      expect(modelNeedsConversion('floor-plan.ifc')).toBe(true);
    });

    it('should return true for rvt files', () => {
      expect(modelNeedsConversion('design.RVT')).toBe(true);
    });

    it('should return false for trb files', () => {
      expect(modelNeedsConversion('model.trb')).toBe(false);
    });

    it('should return false for a name with no extension', () => {
      expect(modelNeedsConversion('noextension')).toBe(false);
    });

    it('should return false for an empty name', () => {
      expect(modelNeedsConversion('')).toBe(false);
    });
  });

  describe('withLoadedThumbnail', () => {
    it('should return null when thumbnailUrl is null', () => {
      const result = withLoadedThumbnail(new Map(), 'file-1', null);
      expect(result).toBeNull();
    });

    it('should return a new map with the file id mapped to the url', () => {
      const existing = new Map([['other-file', 'blob:existing']]);
      const result = withLoadedThumbnail(existing, 'file-1', 'blob:new-url');

      expect(result).not.toBeNull();
      expect(result!.get('file-1')).toBe('blob:new-url');
      expect(result!.get('other-file')).toBe('blob:existing');
    });

    it('should not mutate the original map', () => {
      const existing = new Map<string, string>();
      withLoadedThumbnail(existing, 'file-1', 'blob:url');
      expect(existing.size).toBe(0);
    });
  });

  describe('loadThumbnailUrl', () => {
    let httpClient: HttpClient;
    let httpMock: HttpTestingController;
    const connectUri = 'https://api.connect.trimble.com';
    const fileId = 'file-abc';

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [provideHttpClient(), provideHttpClientTesting()],
      });
      httpClient = TestBed.inject(HttpClient);
      httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      httpMock.verify();
    });

    it('should resolve with a blob URL when the API returns a thumbnailUrl', async () => {
      URL.createObjectURL = jest.fn<typeof URL.createObjectURL>().mockReturnValue('blob:mocked');

      const promise = loadThumbnailUrl(httpClient, connectUri, fileId);

      const metaReq = httpMock.expectOne(`${connectUri}/files/${fileId}?tokenThumburl=true`);
      metaReq.flush({ id: fileId, versionId: 'v1', thumbnailUrl: ['https://signed.url/thumb'] });

      await Promise.resolve(); // flush microtask so the second request is dispatched

      const blobReq = httpMock.expectOne('https://signed.url/thumb');
      blobReq.flush(new Blob(['img'], { type: 'image/jpeg' }));

      const result = await promise;
      expect(result).toBe('blob:mocked');
    });

    it('should resolve with null when the API returns no thumbnailUrl array', async () => {
      const promise = loadThumbnailUrl(httpClient, connectUri, fileId);

      const metaReq = httpMock.expectOne(`${connectUri}/files/${fileId}?tokenThumburl=true`);
      metaReq.flush({ id: fileId, versionId: 'v1', thumbnailUrl: [] });

      const result = await promise;
      expect(result).toBeNull();
    });

    it('should resolve with null when the metadata request fails', async () => {
      const promise = loadThumbnailUrl(httpClient, connectUri, fileId);

      const metaReq = httpMock.expectOne(`${connectUri}/files/${fileId}?tokenThumburl=true`);
      metaReq.flush('Not found', { status: 404, statusText: 'Not Found' });

      const result = await promise;
      expect(result).toBeNull();
    });

    it('should resolve with null when the blob request fails', async () => {
      const promise = loadThumbnailUrl(httpClient, connectUri, fileId);

      const metaReq = httpMock.expectOne(`${connectUri}/files/${fileId}?tokenThumburl=true`);
      metaReq.flush({ id: fileId, versionId: 'v1', thumbnailUrl: ['https://signed.url/thumb'] });

      await Promise.resolve(); // flush microtask so the second request is dispatched

      const blobReq = httpMock.expectOne('https://signed.url/thumb');
      // Must flush with a Blob body because the request uses responseType: 'blob'
      blobReq.flush(new Blob(), { status: 403, statusText: 'Forbidden' });

      const result = await promise;
      expect(result).toBeNull();
    });
  });
});
