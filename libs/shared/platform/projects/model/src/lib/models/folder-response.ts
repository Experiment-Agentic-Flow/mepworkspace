import { PARENT_TYPE } from './file-upload-response';
import { UserResponse } from './user-response';

export interface FolderResponse {
  id: string;
  name: string;
  type: string;
  versionId: string;
  parentId: string;
  parentType: PARENT_TYPE;
  createdBy: UserResponse;
  createdOn: string;
  modifiedOn: string;
  modifiedBy: UserResponse;
  size: number;
  projectId: string;
}
