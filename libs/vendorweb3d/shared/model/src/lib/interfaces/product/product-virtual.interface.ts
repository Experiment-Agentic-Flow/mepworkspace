import { ProductCore } from './product-core.interface';

export interface VirtualProduct {
  data: ProductCore;
  offsetTop?: number;
  offsetLeft?: number;
}
