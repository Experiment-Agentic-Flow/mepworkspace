import { AssemblyDto } from '../../models/assembly';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  selectedId?: string | number; // which Assemblies record has been selected
  loaded: boolean; // has the Assemblies list been loaded
  error?: string | null | any ; // last none error (if any)
  assemblies: AssemblyDto[];
  assembliesByLibraryId: AssemblyDto[];
  createdAssembly: AssemblyDto;
  createAssemblyError: string;
  updatedAssembly: AssemblyDto;
  updatedAssemblyError?: any;
  deletedAssemblyId?: string;
  deletedAssemblyError?: any;
  uploadImage: string;
  deleteImage: boolean;
  downloadImage: ArrayBuffer;
  uploadImageError?: any,
  deleteImageError?: any,
  downloadImageError?: any,
  loadAssembliesError?: any
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}
