import { PatternSearchArea } from './search-area.model';
import { SecondarySearchArea } from './secondary-search-area.model';

/**
 * See https://miro.com/app/board/uXjVN55XH98=/ for documentation on the different AutoCount contexts and possible
 * transitions between them.
 */
export enum AutocountContextType {
  None = 'None',

  ListingResults = 'Listing Results',
  NotifyingAutomatedFound = 'Notifying Automated Found',

  DrawingPrimarySearch = 'Drawing Primary Search',
  DefiningPrimarySearch = 'Defining Primary Search',

  DrawingSecondarySearch = 'Drawing Secondary Search',
  DefiningSecondarySearch = 'Defining Secondary Search',

  DefiningRepeatSearch = 'Defining Repeat Search',

  EditingSearch = 'Editing Search',

  ReviewingOnDrawing = 'Reviewing On Drawing',
  ReviewingInGrid = 'Reviewing In Grid',
  AddingMissedSymbols = 'Adding Missed Symbols',

  DrawingAISymbolRequest = 'Drawing AI Symbol Request',
  DefiningAISymbolRequest = 'Defining AI Symbol Request',
}

export type AutocountContext =
  | {
      type: AutocountContextType.None;
    }
  | {
      type: AutocountContextType.ListingResults;
    }
  | {
      type: AutocountContextType.NotifyingAutomatedFound;
    }
  | {
      type: AutocountContextType.DrawingPrimarySearch;
    }
  | {
      type: AutocountContextType.DefiningPrimarySearch;
      area: PatternSearchArea;
    }
  | {
      type: AutocountContextType.DrawingSecondarySearch;
      secondarySearchArea: SecondarySearchArea;
    }
  | {
      type: AutocountContextType.DefiningSecondarySearch;
      area: PatternSearchArea;
    }
  | {
      type: AutocountContextType.DefiningRepeatSearch;
    }
  | {
      type: AutocountContextType.EditingSearch;
    }
  | {
      type: AutocountContextType.ReviewingOnDrawing;
    }
  | {
      type: AutocountContextType.ReviewingInGrid;
    }
  | {
      type: AutocountContextType.AddingMissedSymbols;
      radius: number;
    }
  | {
      type: AutocountContextType.DrawingAISymbolRequest;
    }
  | {
      type: AutocountContextType.DefiningAISymbolRequest;
      area: PatternSearchArea;
    };
