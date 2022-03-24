import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { UserInformationModel } from '../models/user-information-model';
import { UserInformationWrapper } from '../models/user-information-wrapper';
import { UserViewModel } from '../models/user-view-model';
import { UserService } from './user.service';

@Injectable()
class MockHttpClient {
  post(): Observable<any> {
    return of({});
  }
  get(): Observable<any> {
    return of({});
  }
  put(): Observable<any> {
    return of({});
  }
}

describe('UserService', () => {
  let service: UserService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService, { provide: HttpClient, useClass: MockHttpClient }],
    });

    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call an http post when calling postUserViewModel', async () => {
    const payload = new UserViewModel();
    const spy = spyOn(service['http'], 'post').and.returnValue(of(payload));
    service.postUserViewModel(payload).subscribe(() => {
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should call an http put when calling putUserViewModel', async () => {
    const payload = new UserViewModel();
    const spy = spyOn(service['http'], 'put').and.returnValue(of(payload));
    service.putUserViewModel(payload).subscribe(() => {
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should call an http get when calling getUserBookmark', async () => {
    const bookmark = 'abcdefg';
    const spy = spyOn(service['http'], 'get').and.returnValue(of(bookmark));
    service.getUserBookmark('appId', 'userId').subscribe((result) => {
      expect(spy).toHaveBeenCalled();
      expect(result).toEqual(bookmark);
    });
  });

  it('should call an http get when calling getUserProfile', async () => {
    const payload = new UserViewModel();
    const spy = spyOn(service['http'], 'get').and.returnValue(of(payload));
    service.getUserProfile('appId', 'userId').subscribe(() => {
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should call an http put when calling putUserBookmark', async () => {
    const payload = 1;
    const spy = spyOn(service['http'], 'put').and.returnValue(of(payload));
    service.putUserBookmark('appId', 'userId', 'bookmarkId').subscribe(() => {
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should call an http post when calling updateUserInformation', async () => {
    const payload = 1;
    const body = new UserInformationWrapper();
    body.data = [];
    body.data.push(new UserInformationModel('', ''));
    const spy = spyOn(service['http'], 'post').and.returnValue(of());
    service.updateUserInformation(body).subscribe(() => {
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should call an http put when calling postUpdateLoginCount', async () => {
    const payload = '';
    const spy = spyOn(service['http'], 'post').and.returnValue(of(payload));
    service.postUpdateLoginCount('appId').subscribe(() => {
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should call an http put when calling postUpdateTerms', async () => {
    const payload = '';
    const spy = spyOn(service['http'], 'post').and.returnValue(of(payload));
    service.postUpdateTerms('appId', true, '123').subscribe(() => {
      expect(spy).toHaveBeenCalled();
    });
  });
});
