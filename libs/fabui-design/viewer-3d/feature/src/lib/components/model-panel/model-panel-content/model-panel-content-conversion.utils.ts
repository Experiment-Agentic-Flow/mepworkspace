import { FSObject, type FileEntry, type Project as TcProject } from 'trimble-connect-sdk';

type ConversionService = {
  isFileConvertedToTRB: (fileId: string) => Promise<boolean>;
  convertFileToTRB: (project: TcProject, file: FileEntry) => Promise<void>;
};

type ConversionContext = {
  service: ConversionService;
  needsConversion: (file: FSObject) => boolean;
  getFileExtension: (fileName: string) => string;
  selectedProject: TcProject | null;
  currentStatusMap: () => Map<string, boolean>;
  setStatusMap: (map: Map<string, boolean>) => void;
  currentInProgressMap: () => Map<string, boolean>;
  setInProgressMap: (map: Map<string, boolean>) => void;
  toastWarning: (message: string) => void;
  toastSuccess: (message: string) => void;
  toastError: (message: string) => void;
  getErrorMessage: (error: unknown, fallback: string) => string;
};

export async function checkConversionStatusForFiles(
  files: FSObject[],
  context: Pick<ConversionContext, 'service' | 'needsConversion' | 'currentStatusMap' | 'setStatusMap'>
): Promise<void> {
  const filesToCheck = files.filter((file) => context.needsConversion(file));
  if (filesToCheck.length === 0) return;

  const checks = filesToCheck.map(async (file) => {
    try {
      const isConverted = await context.service.isFileConvertedToTRB(file.id);
      const statusMap = new Map(context.currentStatusMap());
      statusMap.set(file.id, isConverted);
      context.setStatusMap(statusMap);
    } catch {
      // status unknown
    }
  });

  await Promise.all(checks);
}

export async function triggerFileConversion(file: FSObject, context: ConversionContext): Promise<void> {
  const project = context.selectedProject;
  if (!project) {
    context.toastWarning('No project selected. Please select a project first.');
    return;
  }

  const fileType = context.getFileExtension(file.nm || '').toUpperCase();
  const proceed = confirm(
    `Convert ${file.nm || 'this file'} to viewable format?\n\n` +
      `This ${fileType} file needs to be converted before viewing in 3D.\n` +
      `The conversion process may take a few minutes.\n\n` +
      `Would you like to start the conversion now?`
  );
  if (!proceed) return;

  const inProgressMap = new Map(context.currentInProgressMap());
  inProgressMap.set(file.id, true);
  context.setInProgressMap(inProgressMap);

  try {
    await context.service.convertFileToTRB(project, file as unknown as FileEntry);

    const statusMap = new Map(context.currentStatusMap());
    statusMap.set(file.id, true);
    context.setStatusMap(statusMap);
    context.toastSuccess(`${file.nm || 'File'} is now ready to view in 3D.`);
  } catch (error: unknown) {
    const message = context.getErrorMessage(error, 'Unknown error');
    context.toastError(`Conversion failed. ${message}. Please try opening this file in Trimble Connect Web first.`);
  } finally {
    const clearMap = new Map(context.currentInProgressMap());
    clearMap.delete(file.id);
    context.setInProgressMap(clearMap);
  }
}
