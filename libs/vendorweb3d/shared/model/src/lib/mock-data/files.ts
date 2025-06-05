import { DownloadFile } from '../models/download-file.model';
import { DownloadHistory } from '../models/download-history.model';

export const MOCK_HISTORY_ITEMS: DownloadHistory[] = Array.from({ length: 10 }, (_) => ({
  id: '1',
  productId: 1,
  fileType: 'pdf',
  applicationVersion: null,
  image: '',
  fileName: 'test',
  downloadedAt: '',
  isUpdateAvailable: true,
}));

export const DOWNLOAD_HISTORY_PAGINATED_OBJECT = {
  items: MOCK_HISTORY_ITEMS,
  itemCount: 100,
  totalPages: 2,
  totalItems: 100,
  pageNumber: 1,
  pageSize: 50,
  loading: false,
};

export const DOWNLOAD_HISTORY_EMPTY_STATE = {
  items: [],
  itemCount: null,
  totalPages: null,
  totalItems: null,
  pageNumber: null,
  pageSize: null,
  loading: true,
};

export const DOWNLOAD_LIST_EMPTY_STATE = {
  items: [],
  screenType: null,
  addedItemsCount: null,
  testField: null,
};

export const MOCK_DOWNLOAD_FILES: DownloadFile[] = [
  {
    productId: 1,
    path: '',
    downloadPath: {
      basic: '',
      advanced: '',
    },
    fileDownloads: [
      {
        fileType: 'itm',
        applicationVersion: null,
        downloadUrl: '',
        fileName: 'test',
        image: '',
      },
    ],
  },
];
