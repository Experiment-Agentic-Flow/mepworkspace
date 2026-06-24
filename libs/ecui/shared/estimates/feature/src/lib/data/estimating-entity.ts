import { Estimate } from './estimate';
import { TwineRec } from './twine-rec';

export class EstimatingEntity extends TwineRec {
  estimateId: string;

  // this should be initialized when the item is attached to an estimate
  estimate: Estimate | undefined;

  constructor(estimateOrEstimateId: string | Estimate, typeId: string, id: string) {
    super(typeId, id);

    const isString = typeof estimateOrEstimateId === 'string';

    if (isString) {
      this.estimateId = estimateOrEstimateId as string;
    } else {
      this.estimate = estimateOrEstimateId as Estimate;
      if (this.estimate) {
        this.estimateId = this.estimate.id;
      }
    }
  }

  get isPending(): boolean {
    return this.id.length > 0 && this.id[0] === '@';
  }
}
