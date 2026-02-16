# bid-breakdowns-data-access

NgRx state management for Bid Breakdown functionality.

## Overview

This library provides centralized state management for bid breakdown data using NgRx patterns (Actions, Reducers, Selectors, Effects, and Facade).

## Structure

```
data-access/
├── +state/
│   ├── bid-breakdown.actions.ts      # Action definitions
│   ├── bid-breakdown.reducer.ts      # State shape and reducers
│   ├── bid-breakdown.selectors.ts    # State selectors
│   ├── bid-breakdown.effects.ts      # Side effects
│   ├── bid-breakdown.facade.ts       # Simple API for components
│   └── *.spec.ts                     # Unit tests
└── services/
    └── bid-breakdown.service.ts      # HTTP/data service
```

## Usage

### In Module Setup

```typescript
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { 
  bidBreakdownReducer, 
  BID_BREAKDOWN_FEATURE_KEY,
  BidBreakdownEffects 
} from '@hcworkspace/hcui/bid-breakdowns/data-access';

export const appConfig: ApplicationConfig = {
  providers: [
    provideState(BID_BREAKDOWN_FEATURE_KEY, bidBreakdownReducer),
    provideEffects(BidBreakdownEffects),
  ],
};
```

### In Components

```typescript
import { Component, inject, OnInit } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';

@Component({
  selector: 'app-bid-breakdowns',
  template: `
    <div>
      @if (facade.loaded()) {
        <ul>
          @for (item of facade.bidBreakdowns(); track item.name) {
            <li>{{ item.name }} - {{ item.unallocatedCost | currency }}</li>
          }
        </ul>
      } @else {
        <p>Loading...</p>
      }
    </div>
  `,
})
export class BidBreakdownsComponent implements OnInit {
  facade = inject(BidBreakdownFacade);

  ngOnInit() {
    this.facade.loadBidBreakdowns();
  }
}
```

## Facade API

### Properties (Signals)

- `loaded: Signal<boolean>` - Loading state
- `bidBreakdowns: Signal<BidBreakdownItem[]>` - Bid breakdown data
- `error: Signal<any>` - Error state
- `isBusy$: Observable<boolean>` - Busy state (for spinners)

### Methods

- `loadBidBreakdowns(): void` - Loads bid breakdown data

## Actions

- `loadBidBreakdowns` - Initiates data load
- `bidBreakdownsLoaded` - Success action with payload
- `bidBreakdownsLoadError` - Error action with error payload

## State Shape

```typescript
interface BidBreakdownState {
  bidBreakdowns: BidBreakdownItem[];
  loaded: boolean;
  error: any | null;
  isBusy: boolean;
}
```

## Migration from Closeout State

This functionality was extracted from `@hcworkspace/hcui/closeout/data-access`. Use the new facade instead:

**Before:**
```typescript
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
// ...
closeoutFacade.loadBidBreakdowns();
closeoutFacade.bidBreakdowns();
```

**After:**
```typescript
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
// ...
bidBreakdownFacade.loadBidBreakdowns();
bidBreakdownFacade.bidBreakdowns();
```

## Testing

All state management files include comprehensive unit tests. Run tests with:

```bash
npx nx test hcui-bid-breakdowns-data-access
```

## Future Enhancements

- Connect to real backend API (replace mock data in service)
- Add CRUD operations (create, update, delete bid breakdowns)
- Add filtering and sorting capabilities
- Add caching strategies
