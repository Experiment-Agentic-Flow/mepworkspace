export type DrawingFileOrFolder = {
  id: string;
  name: string;
  parentId: string;
  type: string;
  selected: boolean;
};

export const FILE_TYPE = 'FILE';

export const ACCEPTED_FILE_EXTENSIONS = ['pdf', 'png', 'svg'];
