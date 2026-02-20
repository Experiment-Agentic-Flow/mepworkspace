# User Profile Feature Library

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
import { ProfilePanelComponent } from '@hcworkspace/shared/user-profile/feature';

<mep-profile-panel 
  [isOpen]="isPanelOpen()" 
</mep-profile-panel>
```

## Dependencies

- `@hcworkspace/shared/user-profile/data-access`
- `@hcworkspace/shared/user-profile/api`


## Running unit tests

Run `nx test shared-user-profile-feature` to execute the unit tests.

