import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { DataSharingComponent } from './data-sharing.component';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { BehaviorSubject, defer, of } from 'rxjs';
import { DataSharingConfig } from 'libs/shared/data-sharing/util/src/lib/config/data-sharing-config';
import { GetUserRelationsResponseModel } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/get-user-relations-response-model';
import { Relation } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/relation-model';
import { DeleteUserRelationResponseModel } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/delete-user-relation-response-model';
import { PostUserRelationResponseModel } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/post-user-relation-response-model';

export function asyncError<T>(errorObject: any) {
  return defer(() => Promise.reject(errorObject));
}

describe('DataSharingComponent', () => {
  const config: DataSharingConfig = <any>{};
  let component: DataSharingComponent;
  let fixture: ComponentFixture<DataSharingComponent>;
  const uri = 'http://profilesUri'  

  const getUserRelationsResponseBody = new GetUserRelationsResponseModel();
  const relation = new Relation('test', 'test');
  getUserRelationsResponseBody.relations[0] = relation

  const deleteUserRelationResponseBody = new DeleteUserRelationResponseModel();

  const postUserRelatoinResponseBody = new PostUserRelationResponseModel();

  const errorResponse = new HttpErrorResponse({
    error: '404 error',
    status: 404,
    statusText: 'Not Found'
  });

  const mockHttpClient = {
    post: () => of({}),
    get: () => of({}),
    put: () => of({}),
    delete: () => of({})
  };

  beforeEach(async () => {
    config
    await TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule, FormsModule ],
      declarations: [ DataSharingComponent ],
      providers: [{ provide: DataSharingConfig, useFactoy: () => config }]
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

    const errorEventSpy = spyOn(component.errorResponse, 'emit');
    const getSpy = spyOn(component.http, 'get').and.returnValue(asyncError(errorResponse));

    component.ngOnInit();
    tick();

    expect(getSpy).toHaveBeenCalled();
    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should emit an error event when the delete fails', fakeAsync(() => {

    component.dataSharingConfig.acceptedConsentTrn = 'test';
    component.accepted = true;

     
    const getSpy = spyOn(component.http, 'get').and.returnValue(new BehaviorSubject(getUserRelationsResponseBody));
    const deleteSpy = spyOn(component.http, 'delete').and.returnValue(asyncError(errorResponse));
    const errorEventSpy = spyOn(component.errorResponse, 'emit');

    component.ngOnInit();
    tick()
    component.submitNewUserRelation();
    tick()

    expect(getSpy).toHaveBeenCalled();
    expect(deleteSpy).toHaveBeenCalled();
    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should emit an error event when the post fails', fakeAsync(() => {
    
    component.dataSharingConfig.acceptedConsentTrn = 'test'

    const getSpy = spyOn(component.http, 'get').and.returnValue(new BehaviorSubject(getUserRelationsResponseBody));
    const deleteSpy = spyOn(component.http, 'delete').and.returnValue(new BehaviorSubject(deleteUserRelationResponseBody));
    const postSpy = spyOn(component.http, 'post').and.returnValue(asyncError(errorResponse));
    const errorEventSpy = spyOn(component.errorResponse, 'emit');

    component.ngOnInit();
    tick();
    component.submitNewUserRelation();
    tick();

    expect(getSpy).toHaveBeenCalled();
    expect(deleteSpy).toHaveBeenCalled();
    expect(postSpy).toHaveBeenCalled();
    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should emit an accepted event when the post succeeds with accepted set to true', fakeAsync(() => {
    
    component.dataSharingConfig.acceptedConsentTrn = 'test'

    const getSpy = spyOn(component.http, 'get').and.returnValue(new BehaviorSubject(getUserRelationsResponseBody));
    const deleteSpy = spyOn(component.http, 'delete').and.returnValue(new BehaviorSubject(deleteUserRelationResponseBody));
    const postSpy = spyOn(component.http, 'post').and.returnValue(new BehaviorSubject(postUserRelatoinResponseBody));
    const acceptedEventSpy = spyOn(component.acceptedResponse, 'emit');

    component.ngOnInit();
    tick();
    component.submitNewUserRelation();
    tick()

    expect(getSpy).toHaveBeenCalled();
    expect(deleteSpy).toHaveBeenCalled();
    expect(postSpy).toHaveBeenCalled();
    expect(acceptedEventSpy).toHaveBeenCalled();
  }))

  it('should emit an rejected event when the post succeeds with', fakeAsync(() => {

    component.dataSharingConfig.rejectedConsentTrn = 'test'

    component.accepted = false;
    const getSpy = spyOn(component.http, 'get').and.returnValue(new BehaviorSubject(getUserRelationsResponseBody));
    const deleteSpy = spyOn(component.http, 'delete').and.returnValue(new BehaviorSubject(deleteUserRelationResponseBody));
    const postSpy = spyOn(component.http, 'post').and.returnValue(new BehaviorSubject(postUserRelatoinResponseBody));
    const rejectedEventSpy = spyOn(component.rejectedResponse, 'emit');

    component.ngOnInit();
    tick();
    component.submitNewUserRelation();
    tick()

    expect(getSpy).toHaveBeenCalled();
    expect(deleteSpy).toHaveBeenCalled();
    expect(postSpy).toHaveBeenCalled();
    expect(rejectedEventSpy).toHaveBeenCalled();
  }))

  it('should emit an close event when the close button is pressed', fakeAsync(() => {

    component.dataSharingConfig.rejectedConsentTrn = 'test'
    component.closeButton = true;

    component.accepted = false;
    const closeSpy = spyOn(component.closeEvent, 'emit');

    component.close();

    expect(closeSpy).toHaveBeenCalled();
  }))
});
