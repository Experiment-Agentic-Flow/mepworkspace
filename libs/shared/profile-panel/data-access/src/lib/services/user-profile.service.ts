import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, delay, map } from 'rxjs/operators';
import { UserProfile, UserProfileApiResponse } from 'profile-panel-model';
import { PROFILE_API_URL } from '../tokens/profile-api.tokens';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly httpClient = inject(HttpClient);
  private readonly userProfileApiUrl = inject(PROFILE_API_URL);

  getUserProfile(): Observable<UserProfile> {

    return this.httpClient.get<UserProfileApiResponse>(`${this.userProfileApiUrl}/users/me`).pipe(
      map((response) => this.mapToUserProfile(response)),
      catchError((error) => {
        console.error('Failed to fetch user profile:', error);
        throw error;
      })
    );
  }

  private mapToUserProfile(response: UserProfileApiResponse): UserProfile {
    return {
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
      profilePictureUrl: response.picture || null,
      //ToDo seems not provided by API
      accountName: 'Trimble Inc.',
    };
  }
}
