import { Distributor } from './distributor.model';
export interface SearchedDistributor extends Distributor{
    distance: number;
    industry: string[];
}
