import { Injectable } from "@angular/core";
import { ContentProvider } from "@hcworkspace/data-models/estimate-models";
import { Observable, of } from "rxjs";
import {
    TrimbleLibraryAssembliesContentProvider,
    TrimbleLibraryWorkbenchAssembliesContentProvider
  } from '@hcworkspace/hcui/content-providers/feature';

@Injectable()
export class AssembliesContentSearchProviders {
  assembliesContentProviders$: Observable<ContentProvider[]>;

  constructor(
    private trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
    private trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider,
  ) {
    this.assembliesContentProviders$ = of(this.getAssembliesContentProviders());
  }

  private getAssembliesContentProviders() {
    const contentProviders: ContentProvider[] = [];

    contentProviders.push(this.trimbleLibraryAssembliesContentProvider);
    contentProviders.push(this.trimbleLibraryWorkbenchAssembliesContentProvider);

    return contentProviders;
  }
}