export interface TreeNode {
    name: string;
    folders: TreeNode[];
    schedules: Schedule[] | null;
  }
  
  export interface Schedule {
    id: string;
    name: string;
    path: string;
  }