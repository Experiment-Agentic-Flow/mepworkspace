import { Signal } from '@angular/core';

/**
 * `DesignationsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DesignationsApi {
  /**
   * The value indicating the designations categoryId.
   */
  categoryId: Signal<string>;
}
