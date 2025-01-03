export interface ConnectApplication {
  id: string;
  files: ConnectApplicationFile[];
}

export interface ConnectApplicationFile {
  fileId: string;
  fileName: string;
}
