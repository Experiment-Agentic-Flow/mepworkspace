import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Signal } from '@angular/core';
import { Observable } from 'rxjs';
/**
 * `CustomerApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class CustomerApi {
  readonly customer: Signal<Customer>;
  readonly customerSelected: Signal<boolean>;
  readonly selectedCustomerId: Signal<string>;
  readonly sku$: Observable<string>;
  readonly customerId$: Observable<string>;
  readonly companyName$: Observable<string>;
}
