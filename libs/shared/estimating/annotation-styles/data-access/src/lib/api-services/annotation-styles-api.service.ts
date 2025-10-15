import { Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { StylesFacade } from '../+state/styles.facade';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

/**
 * Implements the `AnnotationLayersApi` interface that provides access to AnnotationLayers related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the `AnnotationLayersApi`. It is not intended to be used
 * directly. Consumers should instead inject the `AnnotationLayersApi` abstract type
 */
@Injectable({ providedIn: 'root' })
export class AnnotationStylesApiService implements AnnotationStylesApi {
  readonly activeStyle = this.stylesFacade.activeStyle;
  readonly companyStyles = this.stylesFacade.companyStyles;
  readonly jobStyles = this.stylesFacade.jobStyles;
  readonly jobStyles$ = this.stylesFacade.jobStyles$;

  constructor(private stylesFacade: StylesFacade) {}

  loadJobStyles(jobId: string, industry: Industry) {
    this.stylesFacade.loadJobStyles(jobId, industry);
  }
}
