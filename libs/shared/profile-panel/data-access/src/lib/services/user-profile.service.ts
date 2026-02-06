import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, delay, map } from 'rxjs/operators';
import { UserProfile, UserProfileApiResponse } from 'profile-panel-model';
import { environment } from 'apps/hcui/src/environments/environment';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly httpClient = inject(HttpClient);

  private readonly userProfileApiUrl = environment.trimbleProfileApiUri;

  getUserProfile(): Observable<UserProfile> {
    return of(this.getMockedData()).pipe(delay(5000));

    return this.httpClient.get<UserProfileApiResponse>(`${this.userProfileApiUrl}/profiles/users/me`).pipe(
      map((response) => this.mapToUserProfile(response)),
      catchError((error) => {
        console.error('Failed to fetch user profile:', error);
        throw error;
      })
    );
  }

  private getMockedData(): UserProfile {
    const mockedResponse: UserProfileApiResponse = {
      firstName: 'Monika',
      lastName: 'Tutunea',
      email: 'monika_tutunea@trimble.com',
      picture: null,
    };
    return this.mapToUserProfile(mockedResponse);
  }

  private mapToUserProfile(response: UserProfileApiResponse): UserProfile {
    return {
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
      profilePictureUrl: response.picture || null,
      //seems not provided by API
      accountName: 'Trimble Inc.',
    };
  }
}
