import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { UserProfile, UserProfileApiResponse } from 'profile-panel-model';
import { environment } from 'apps/hcui/src/environments/environment';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly httpClient = inject(HttpClient);

  private readonly userProfileApiUrl = environment.trimbleProfileApiUri;

  getUserProfile(): Observable<UserProfile> {
    //return of(this.getMockedData()).pipe(delay(5000));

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
      timezone: 'pst8pdt',
      language: 'en-US',
      email: 'monika_tutunea@trimble.com',
      picture:
        'https://profiles-image-prod.s3-accelerate.amazonaws.com/profileimages/users/3fbde310-f713-4290-b546-6b7db3cda6b4_picture?X-Amz-Security-Token=IQoJb3JpZ2luX2VjEDMaCXVzLXdlc3QtMiJHMEUCICKz1LpIWWxnNBs6Ka%2F0gt2tg4hHnSK1rGNRQ1r5ZaCcAiEA7lho4DuQ%2FRmajhV49Xi23nu0cO%2FOIVSnSihUq6ADftMqggQI%2FP%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FARADGgw4MjQ3NDkwNzc1NDgiDG6UGykgRA7ih8Lx%2FSrWA8v2bc01%2Bpim8eUp%2FsuuLtAbsKRAa47H8Dn2DZAsWk%2BFjoPueI2LpNuuCl5L5RnZFQnNN1tkUaFA9MIGvHB2K8NqRRZkXxTXDAqyfVxcrqfytL0RfGDkauBPi9gqwlV%2FQ6zRnNzmRJM6YfKWU2LC2JLdEUXygtF6zTuoetT4sIwxetUmPhWKEG8rI6HA8kKjBy%2FfnQrwfTFzsfBJnEfMrejY7qy5iRQ3YqcmQnw5Z64LHIH%2Bg9G1%2B6RFMo32IDsNq19On9ablIe4wSjWdsebGEfH7Hb%2FwDixM5w52Xw0WMQuD%2BPOu18v5O0oJQi5v1ZRGNm8GYoXrtNMy2Hq6H1jUPoj3kRyVgVbD8qZQuJGfIaTkHXXErdE5Bd9uiyfId1TpugCqVzmJbsW5TDdkqaZsZLVzyB6baSwPJK6zAnUivANr5%2F2QPeRtwaHE0OuaWS00nPM0lBf5T21%2FD%2FYYrLhXtCXC9kd564o79mU4cAY8EuzDoJtvt9lAOlfiwZnuqEhuBM7Rvfeh%2B6%2BLD%2BIXvv3hjt7Zhozpuhao2GfP21%2BPESPPYpo08MKvqUqOljWZ1AGMWxmj4Or2PRLbwCDF6ApJSWIyOE%2FmmwEEpc0%2BJLXmIHdG1mvNBkFMJexh8wGOqUBd961gZNazm6AWLHibYcHc6PVaxLvk73LUooNLh0SIN4MXYK3UDrPt90Y9QVlDzzCJPGBtEMsh8ZeeDkfi%2F6e%2FhzjKTU4PCL2Ob4V8Q7GMgohgX5nslhG3iKCCjmQrqNuct2lG%2FCwL5cDRWGUOhrMbJGigATV2tYUYPo7bz1PsjBSUvnXMd7ag7eBHw3c0rXh%2FYv59gaIPC%2Bwl1uOFmSpsyeMihTe&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20260203T135614Z&X-Amz-SignedHeaders=host&X-Amz-Credential=ASIA4ABXAGQWPCRQAWIZ%2F20260203%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Expires=172800&X-Amz-Signature=e863dc6322f3cce9ef0bc7580029b2264f8fd1ab377f92a41936ce09aab82a1b',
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
      language: response.language || 'en-US',
      timezone: response.timezone || 'UTC',
      country: response.country || 'US',
    };
  }
}
