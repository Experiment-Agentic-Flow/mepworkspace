import { FSObject } from 'trimble-connect-sdk';

const MODEL_EXTENSIONS = [
  '.ifc',
  '.trb',
  '.rvt',
  '.nwd',
  '.nwc',
  '.dwg',
  '.dxf',
  '.skp',
  '.3dm',
  '.fbx',
  '.obj',
  '.stl',
  '.stp',
  '.step',
] as const;

export function getFileExtensionFromName(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() || '';
}

export function getModelFilesFromTrimbleFiles(files: FSObject[]): FSObject[] {
  return files.filter((file) => {
    if (file.tp?.toLowerCase() !== 'file') return false;
    const fileName = (file.nm || '').toLowerCase();
    return MODEL_EXTENSIONS.some((ext) => fileName.endsWith(ext));
  });
}

export function formatFileSizeFromBytes(bytes: number): string {
  if (!bytes) return 'Unknown size';
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function fileNeedsConversion(file: FSObject): boolean {
  const ext = getFileExtensionFromName(file.nm || '');
  return ['ifc', 'rvt', 'skp', 'tekla'].includes(ext);
}

export function isValid3DModel(file: FSObject): boolean {
  const ext = getFileExtensionFromName(file.nm || '');
  return ['trb', 'ifc', 'rvt', 'skp'].includes(ext);
}

export function getThumbnailById(thumbnails: Map<string, string>, fileId: string): string | null {
  return thumbnails.get(fileId) || null;
}

export function withModelLoadingState(
  currentMap: Map<string, boolean>,
  modelId: string,
  isLoading: boolean
): Map<string, boolean> {
  const next = new Map(currentMap);
  next.set(modelId, isLoading);
  return next;
}

export function getModelVisibilityChange(
  files: FSObject[],
  modelVisibility: Map<string, boolean>,
  modelId: string
): { visible: boolean; fileName?: string } {
  const file = files.find((candidate) => candidate.id === modelId);
  const isTCModel = files.some((candidate) => candidate.id === modelId);
  const defaultVisibility = !isTCModel;
  const visible = !(modelVisibility.get(modelId) ?? defaultVisibility);
  return {
    visible,
    fileName: file?.nm,
  };
}

export function withThumbnail(
  thumbnails: Map<string, string>,
  fileId: string,
  thumbnailUrl: string
): Map<string, string> {
  const next = new Map(thumbnails);
  next.set(fileId, thumbnailUrl);
  return next;
}
