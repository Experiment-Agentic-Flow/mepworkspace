export interface AssemblyLibraryFolderResponse {
  id: string;
  path?: string;
  name?: string;

  // For New Workbench Endpoint - remove path and name
  description?: string;
  isSeeded?: boolean;
  parentId?: string;
  hasChildren?: boolean;
}
