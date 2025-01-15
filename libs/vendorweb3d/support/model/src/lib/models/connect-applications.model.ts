export interface ConnectApplication {
  appConnectors: ConnectApplicationItem[];
}

export interface ConnectApplicationItem {
  id: string;
  files: ConnectApplicationFile[];
}

export interface ConnectApplicationFile {
  fileId: string;
  fileName: string;
}
