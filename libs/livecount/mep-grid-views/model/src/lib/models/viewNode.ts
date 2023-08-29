export interface ViewNode {
    id: string;
    nodeName: string;
    treeId: string;
    forestId: string;
    deleted?: boolean;
    metadata?: ViewMetadata;
  }
  
  export interface ViewMetadata {
    gridConfig?: any;
  }
  