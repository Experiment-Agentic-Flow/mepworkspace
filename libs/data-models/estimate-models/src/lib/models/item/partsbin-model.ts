import { FittingDetail } from './fittingDetail-model';
import { Fitting } from './scheduleFittings-model';

export interface PartsBin {
    id: string;
    binName: string;
    parts: BinPart[];
}

export interface BinPart {
    fittingMetaData: Fitting;
    fittingDetail: FittingDetail;
}