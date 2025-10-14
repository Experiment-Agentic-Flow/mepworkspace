import { Signal } from '@angular/core';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';

/**
 * Defines state and operations that are exposed as part of the library's public interface
 */
export abstract class AnnotationStylesApi {
  abstract readonly activeStyle: Signal<Style>;
  abstract readonly companyStyles: Signal<Style[]>;
  abstract readonly jobStyles: Signal<Style[]>;
}
