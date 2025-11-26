import { UploadsGridSortBy, UploadsGridSortDirection } from '@hcworkspace/materials-gpt/feedme/model';

export function mapSortBy(selector: string): UploadsGridSortBy {
  const sortByMap: Record<string, UploadsGridSortBy> = {
    fileName: UploadsGridSortBy.FileName,
    uploadedAt: UploadsGridSortBy.UploadedAt,
    dateUploaded: UploadsGridSortBy.UploadedAt,
    status: UploadsGridSortBy.Status,
    documentType: UploadsGridSortBy.DocumentType,
  };
  return sortByMap[selector] ?? UploadsGridSortBy.UploadedAt;
}

export function mapSortDirection(desc: boolean): UploadsGridSortDirection {
  return desc ? UploadsGridSortDirection.Desc : UploadsGridSortDirection.Asc;
}
