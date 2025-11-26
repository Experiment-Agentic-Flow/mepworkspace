import { mapSortBy, mapSortDirection } from './uploads-grid-sort.utils';
import { UploadsGridSortBy, UploadsGridSortDirection } from '@hcworkspace/materials-gpt/feedme/model';

describe('uploads-grid-sort.utils', () => {
  describe('mapSortBy', () => {
    it('should map known selectors to enum', () => {
      expect(mapSortBy('fileName')).toBe(UploadsGridSortBy.FileName);
      expect(mapSortBy('uploadedAt')).toBe(UploadsGridSortBy.UploadedAt);
      expect(mapSortBy('dateUploaded')).toBe(UploadsGridSortBy.UploadedAt);
      expect(mapSortBy('status')).toBe(UploadsGridSortBy.Status);
      expect(mapSortBy('documentType')).toBe(UploadsGridSortBy.DocumentType);
    });
    it('should return UploadedAt for unknown selector', () => {
      expect(mapSortBy('unknown')).toBe(UploadsGridSortBy.UploadedAt);
    });
  });

  describe('mapSortDirection', () => {
    it('should map true to Desc and false to Asc', () => {
      expect(mapSortDirection(true)).toBe(UploadsGridSortDirection.Desc);
      expect(mapSortDirection(false)).toBe(UploadsGridSortDirection.Asc);
    });
  });
});
