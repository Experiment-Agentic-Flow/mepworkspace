import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

export enum SymbolPointContextType {
  none = 'NONE',
  defining = 'DEFINING',
  drawing = 'DRAWING',
}

export type SymbolPointContext =
  | {
      type: SymbolPointContextType.none;
    }
  | {
      type: SymbolPointContextType.defining;
      area: PatternSearchArea;
      sourcePngUrl: string;
      sourcePdfUrl?: string;
    }
  | {
      type: SymbolPointContextType.drawing;
    };
