# shared-user-profile-api

API abstraction layer for user profile data access.

## Purpose

This library defines the abstract API contract for user profile operations. It provides a clean interface that exposes user profile state through signals.

## Usage

```typescript
import { UserProfileApi } from '@hcworkspace/shared/user-profile/api';
import { Component, inject } from '@angular/core';

@Component({
  // ...
})
export class MyComponent {
  private readonly userProfileApi = inject(UserProfileApi);

  // Access the profile signal
  readonly profile = this.userProfileApi.profile;

  // Use in template or compute values
  readonly displayName = computed(() => {
    const profile = this.profile();
    return profile ? `${profile.firstName} ${profile.lastName}` : 'Unknown';
  });
}
```

In templates:

```html
@if (userProfileApi.profile(); as profile) {
<div>{{ profile.firstName }} {{ profile.lastName }}</div>
<img [src]="profile.profilePictureUrl" alt="Profile" />
}
```

## API Properties

### `readonly profile: Signal<UserProfile | null>`

A signal containing the current user's profile information.

**Type:** `Signal<UserProfile | null>`  
**Returns:** Signal that emits the user profile containing firstName, lastName, email, profilePictureUrl, accountId, and accountName. Returns null if profile is not loaded.

## Dependencies

- `@hcworkspace/shared/user-profile/model` - UserProfile interface

## Library Type

**Type:** `api`  
**Scope:** `shared`

This is an API abstraction layer that defines contracts for accessing user profile state.
