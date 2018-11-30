import { FittingDetail } from './fittingDetail-model';
import { Fitting } from '@hcworkspace/persist';
export interface PartsBin {
    id: string;
    binName: string;
    parts: BinPart[];
}

export interface BinPart {
    fittingMetaData: Fitting;
    fittingDetail: FittingDetail;
}