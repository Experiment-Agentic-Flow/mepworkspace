export interface AssemblyResponse {
  id: string;
  key?: string;
  description: string;
  created: string;
  modified: string;
  assemblyType?: string;
  assemblyCategory?: string;
  inUse?: boolean;
}
