import { ConnectApplication } from '../models/connect-applications.model';

export const CONNECT_APPLICATION_MOCK: ConnectApplication = {
  appConnectors: [
    {
      id: 'id-mock',
      files: [
        {
          fileId: 'file-id-mock',
          fileName: 'file-name-mock',
        },
      ],
    },
  ],
};

export const CONNECT_APPLICATION_FILE_MOCK = 'file-mock-string';
export const CONNECT_APPLICATION_FILE_NAME_MOCK = 'file-name.exe';
export const CONNECT_APPLICATION_TYPE_MOCK = 'revit';
