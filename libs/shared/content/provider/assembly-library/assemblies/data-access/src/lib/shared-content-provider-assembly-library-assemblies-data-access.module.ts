import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssemblyLibraryAssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';
import { AssemblyLibraryAssembliesApiService } from './api-services/assembly-library-assemblies-api.service';

@NgModule({
  imports: [CommonModule],
  providers: [
    { provide: AssemblyLibraryAssembliesApi, useExisting: AssemblyLibraryAssembliesApiService },
  ],
})
export class SharedContentProviderAssemblyLibraryAssembliesDataAccessModule {}

