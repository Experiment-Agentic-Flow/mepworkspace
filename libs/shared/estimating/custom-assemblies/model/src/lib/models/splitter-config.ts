export interface SplitterConfig {
  name: SplitterType;
  columns: {
    //visible: boolean;
    size: number;
    minSize: number;
    rows: {
      //  visible: boolean;
      size: number;
      minSize: number;
    }[];
  }[];
}


export type SplitterType = 'Assemblies' | 'AssemblyBuilder';
