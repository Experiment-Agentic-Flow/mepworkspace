export interface SplitterConfig {
  name: SplitterType;
  columns: {    
    size: number;
    minSize: number;
    rows: {      
      size: number;
      minSize: number;
    }[];
  }[];
}


export type SplitterType = 'Assemblies' | 'AssemblyBuilder';
