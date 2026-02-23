import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { UserProfile, UserProfileApiResponse } from '@hcworkspace/shared/profile-panel/model';
import { PROFILE_API_URL } from '../tokens/profile-api.tokens';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly httpClient = inject(HttpClient);
  private readonly userProfileApiUrl = inject(PROFILE_API_URL);

  getUserProfile(): Observable<UserProfile> {
    const params = new HttpParams().set('pictureSize', 'thumbnail');

    return this.httpClient.get<UserProfileApiResponse>(`${this.userProfileApiUrl}/users/me`, { params }).pipe(
      map((response) => this.mapToUserProfile(response)),
      catchError((error) => {
        console.error('Failed to fetch user profile:', error);
        throw error;
      })
    );
  }

  getAccountName(accountId: string): Observable<string> {
    return this.httpClient.get<{ name: string }>(`${this.userProfileApiUrl}/accounts/${accountId}`).pipe(
      map((response) => response.name),
      catchError((error) => {
        console.error('Failed to fetch account name:', error);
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
      accountId: response._relation.accountId,
    };
  }
}
