# Profile Panel Feature Library

Angular standalone feature library for displaying user profile panel with TID-sourced information.

## Architecture

This library follows **Pattern 1** (Containers/Components within Feature):
- **Containers** (`src/lib/containers/`): Smart components with state management
- **Components** (`src/lib/components/`): Presentational (dumb) components

## Components

### Container: ProfilePanelComponent
- Smart container managing profile panel state and feature flag logic
- Path: `containers/profile-panel/`

### Presentational Components
- **ProfileDisplayComponent**: Displays user profile information
- **ProfileAvatarComponent**: Renders user avatar with fallback
- **ProfileLoadingSkeletonComponent**: Loading state skeleton UI

## Usage

```typescript
import { ProfilePanelComponent } from '@hcworkspace/shared/profile-panel/feature';

<mep-profile-panel 
  [isOpen]="isPanelOpen()" 
  (closeOnError)="handlePanelClose()">
</mep-profile-panel>
```

## Dependencies

- `@hcworkspace/shared/profile-panel/data-access`
- `@hcworkspace/shared/profile-panel/api`


## Running unit tests

Run `nx test profile-panel-feature` to execute the unit tests.

