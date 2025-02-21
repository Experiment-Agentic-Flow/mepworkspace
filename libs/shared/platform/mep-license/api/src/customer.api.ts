import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Signal } from '@angular/core';
/**
 * `CustomerApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class CustomerApi {
  readonly customer: Signal<Customer>;
  readonly selectedCustomerId: Signal<string>;
}
