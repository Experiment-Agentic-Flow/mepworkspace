import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { DataSharingComponent } from './data-sharing.component';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { BehaviorSubject, defer, of } from 'rxjs';
import { DataSharingConfig } from 'libs/shared/analytics/data-sharing/src/lib/config/data-sharing-config';
import { GetProfileResponseModel } from 'libs/shared/analytics/data-sharing/src/lib/data-sharing/models/get-profile-response-model';
import { PostDataSharingPreferenceResponseModel } from 'libs/shared/analytics/data-sharing/src/lib/data-sharing/models/post-data-sharing-preference-response-model';

export function asyncError<T>(errorObject: any) {
  return defer(() => Promise.reject(errorObject));
}

describe('DataSharingComponent', () => {
  const config: DataSharingConfig = <any>{};
  let component: DataSharingComponent;
  let fixture: ComponentFixture<DataSharingComponent>;
  const uri = 'http://profilesUri'

  const getProfileSuccessResponse = new HttpResponse<GetProfileResponseModel>({
    status: 200,
    body: new GetProfileResponseModel('test')
  });

  const postDataSharingPreferenceSuccessResponse = new HttpResponse<PostDataSharingPreferenceResponseModel>({
    status: 200,
    body: new PostDataSharingPreferenceResponseModel()
  });

  const errorResponse = new HttpErrorResponse({
    error: '404 error',
    status: 404,
    statusText: 'Not Found'
  });

  const mockHttpClient = {
    post: () => of({}),
    get: () => of({}),
    put: () => of({})
  };

  beforeEach(async () => {
    config.profilesBaseUrl = '';
    await TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule, FormsModule ],
      declarations: [ DataSharingComponent ],
      providers: [{ provide: DataSharingConfig, useFactory: () => config }]
    })
    .compileComponents();

    TestBed.overrideProvider(HttpClient, { useValue: mockHttpClient });

  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataSharingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an error event when the first get fails', fakeAsync(() => {

    const getSpy = spyOn(component.http, 'get').and.returnValue(asyncError(errorResponse));
    const errorEventSpy = spyOn(component.errorResponse, 'emit');

    component.submitDataSharingPreference();
    tick()

    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should emit an error event when the post fails', fakeAsync(() => {
     
    const getSpy = spyOn(component.http, 'get').and.returnValue(new BehaviorSubject(getProfileSuccessResponse));
    const postSpy = spyOn(component.http, 'post').and.returnValue(asyncError(errorResponse));
    const errorEventSpy = spyOn(component.errorResponse, 'emit');

    component.submitDataSharingPreference();
    tick()

    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should emit an accepted event when the post succeeds with accepted set to true', fakeAsync(() => {
     
    component.accepted = true;
    const getSpy = spyOn(component.http, 'get').and.returnValue(new BehaviorSubject(getProfileSuccessResponse));
    const postSpy = spyOn(component.http, 'post').and.returnValue(new BehaviorSubject(postDataSharingPreferenceSuccessResponse));
    const acceptedEventSpy = spyOn(component.acceptedResponse, 'emit');

    component.submitDataSharingPreference();
    tick()

    expect(acceptedEventSpy).toHaveBeenCalled();
  }))

  it('should emit an rejected event when the post succeeds with accepted set to true', fakeAsync(() => {
     
    component.accepted = false;
    const getSpy = spyOn(component.http, 'get').and.returnValue(new BehaviorSubject(getProfileSuccessResponse));
    const postSpy = spyOn(component.http, 'post').and.returnValue(new BehaviorSubject(postDataSharingPreferenceSuccessResponse));
    const rejectedEventSpy = spyOn(component.rejectedResponse, 'emit');

    component.submitDataSharingPreference();
    tick()

    expect(rejectedEventSpy).toHaveBeenCalled();
  }))
});
