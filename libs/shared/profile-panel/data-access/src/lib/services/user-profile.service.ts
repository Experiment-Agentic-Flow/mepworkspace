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
    //  return of(this.getMockedData());

    const uri = 'https://cloud.stage.api.trimblecloud.com/platform/iam/1.0';
    // const params = new HttpParams()
    //   .set('scope', 'openid livecount iam');
    //   //.set('resource', 'https://cloud.stage.api.trimblecloud.com');

    return this.httpClient.get<UserProfileApiResponse>(`${uri}/users/m`).pipe(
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
