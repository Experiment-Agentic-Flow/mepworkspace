import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';
import { DEFAULT_FILTER_STATE, ModelFilterState } from '../filters-tab/filter.models';
import { getModelVisibilityChange, withModelLoadingState, withThumbnail } from './model-panel-content-files.utils';

type ProjectSelectionContext = {
  setFilterState: (state: ModelFilterState) => void;
  setSelectedProject: (project: Project) => void;
  setProjectDropdownOpen: (open: boolean) => void;
  emitProjectSelected: (project: Project) => void;
  loadProjectFiles: (projectId: string) => void;
};

type ModelVisibilityContext = {
  files: FSObject[];
  visibility: Map<string, boolean>;
  loading: Map<string, boolean>;
};

export function applyProjectSelection(project: Project, context: ProjectSelectionContext): void {
  context.setFilterState({ ...DEFAULT_FILTER_STATE });
  context.setSelectedProject(project);
  context.setProjectDropdownOpen(false);
  context.emitProjectSelected(project);
  context.loadProjectFiles(project.id);
}

export function shouldHideProjectDropdown(
  hostElement: HTMLElement,
  target: EventTarget | null,
  isDropdownOpen: boolean
): boolean {
  if (!target || !isDropdownOpen) return false;
  return !hostElement.contains(target as Node);
}

export function isModelVisible(
  modelId: string,
  context: Pick<ModelVisibilityContext, 'files' | 'visibility'>
): boolean {
  const isTCModel = context.files.some((file) => file.id === modelId);
  const defaultVisibility = !isTCModel;
  return context.visibility.get(modelId) ?? defaultVisibility;
}

export function buildModelVisibilityPayload(
  modelId: string,
  context: ModelVisibilityContext
): {
  visible: boolean;
  fileName?: string;
  loadingMap: Map<string, boolean>;
} {
  const change = getModelVisibilityChange(context.files, context.visibility, modelId);
  return {
    visible: change.visible,
    fileName: change.fileName,
    loadingMap: withModelLoadingState(context.loading, modelId, true),
  };
}

/**
 * Loads a Trimble Connect file thumbnail as an authenticated blob URL.
 *
 * The `tokenThumburl=true` endpoint returns a `/data/{id}/{pathToken}` URL, but that URL
 * still requires a valid session (responds 401 INVALID_SESSION when loaded directly by an
 * <img> tag which cannot attach the bearer token). We fetch the binary through HttpClient
 * so the auth interceptor adds the Authorization header, then wrap it in an object URL.
 *
 * Caller is responsible for revoking the returned URL via `URL.revokeObjectURL()` when the
 * thumbnail is no longer displayed to avoid leaking blob references.
 */
export async function loadThumbnailUrl(
  httpClient: HttpClient,
  connectUri: string,
  fileId: string
): Promise<string | null> {
  try {
    const response = await firstValueFrom(
      httpClient.get<{
        id: string;
        versionId: string;
        thumbnailUrl: string[];
      }>(`${connectUri}/files/${fileId}?tokenThumburl=true`)
    );

    const signedUrl = response?.thumbnailUrl?.[0];
    if (!signedUrl) return null;

    const blob = await firstValueFrom(
      httpClient.get(signedUrl, { responseType: 'blob' })
    );

    if (!blob) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export function withLoadedThumbnail(
  currentThumbnails: Map<string, string>,
  fileId: string,
  thumbnailUrl: string | null
): Map<string, string> | null {
  if (!thumbnailUrl) return null;
  return withThumbnail(currentThumbnails, fileId, thumbnailUrl);
}
