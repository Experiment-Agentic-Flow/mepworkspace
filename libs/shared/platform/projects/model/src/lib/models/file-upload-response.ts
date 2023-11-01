/**
 * https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Files/initiateFilePackageUpload
 */
export class FileUploadResponse {
  contents: Array<FileUploadDetails>;
  created: string;
  createdBy: {
    id: string;
    tiduuid: string;
  };
  name: string;
  parentId: string;
  parentType: PARENT_TYPE;
  projectId: string;
  status: STATUS;
  uploadId: string;
}

export interface FileUploadDetails {
  fileset: boolean;
  multipart: boolean;
  status: STATUS;
  type: TYPE;
  url: string;
}

export enum PARENT_TYPE {
  folder = 'FOLDER',
  todo = 'TODO',
  comment = 'COMMENT',
  objectlink = 'OBJECTLINK',
}

export enum STATUS {
  uploadable = 'UPLOADABLE',
}
export enum TYPE {
  singlepart = 'SINGLEPART',
  multipart = 'MULTIPART',
}
