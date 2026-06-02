import { Pass } from 'libs/ecui/shared/estimates/feature/src/lib/data/pass';

// Need to find a better home for this
export class PassesChange {
  constructor (
    public estimateItemId: string,
    public passesByNumber: { [passNumberAsString: string]: Pass }) {
  }
}
