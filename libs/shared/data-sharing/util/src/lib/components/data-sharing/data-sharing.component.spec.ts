import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DataSharingComponent } from './data-sharing.component';
import { HttpErrorResponse } from '@angular/common/http';
import {  BehaviorSubject, defer, of } from 'rxjs';
import { DataSharingConfig } from 'libs/shared/data-sharing/util/src/lib/config/data-sharing-config';
import { GetUserRelationsResponseModel } from 'libs/shared/data-sharing/util/src/lib/models/get-user-relations-response-model';
import { Relation } from 'libs/shared/data-sharing/util/src/lib/models/relation-model';
import { DeleteUserRelationResponseModel } from 'libs/shared/data-sharing/util/src/lib/models/delete-user-relation-response-model';
import { PostUserRelationResponseModel } from 'libs/shared/data-sharing/util/src/lib/models/post-user-relation-response-model';
import { MockProfilesService } from 'libs/shared/data-sharing/util/src/lib/mocks/mock-profiles-service';
import { ProfilesService } from 'libs/shared/data-sharing/util/src/lib/services/profiles.service';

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
  getUserRelationsResponseBody.data[0] = relation

  const deleteUserRelationResponseBody = new DeleteUserRelationResponseModel();

  const postUserRelatoinResponseBody = new PostUserRelationResponseModel();

  const errorResponse = new HttpErrorResponse({
    error: '404 error',
    status: 404,
    statusText: 'Not Found'
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ FormsModule ],
      declarations: [ DataSharingComponent ],
      providers: [
        { provide: DataSharingConfig, useFactory: () => config }, 
        { provide: ProfilesService, useClass: MockProfilesService}
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataSharingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an error event when getUserRelations is true and the get fails', fakeAsync(() => {

    const errorEventSpy = spyOn(component.errorResponse, 'emit');
    const getSpy = spyOn(component.profilesService, 'getUserRelations').and.returnValue(asyncError(errorResponse));

    component.getUserRelations = true;
    component.ngOnInit();
    tick();

    expect(getSpy).toHaveBeenCalled();
    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should set accepted and consentRelationUuid when getUserRelations is true and the get succeeds', fakeAsync(() => {
    component.dataSharingConfig.acceptedConsentTrn = 'test';
    
    const getUserRelationsResponseBody = new GetUserRelationsResponseModel();
    const relation = new Relation('testUuid', 'test');
    getUserRelationsResponseBody.data[0] = relation

    const getSpy = spyOn(component.profilesService, 'getUserRelations').and.returnValue(of(getUserRelationsResponseBody));
    spyOn(component.profilesService, 'getConsentRelationUuid').and.returnValue('testUuid')
    const acceptedSpy = spyOn(component.profilesService, 'accepted').and.returnValue(true);

    component.getUserRelations = true;
    component.ngOnInit();
    tick();

    expect(getSpy).toHaveBeenCalled();
    expect(acceptedSpy).toHaveBeenCalled();
    expect(component.consentRelationUuid).toBe('testUuid');
    expect(component.accepted).toBe(true);
  }))

  it('should emit an error event when the delete fails', fakeAsync(() => {

    component.dataSharingConfig.acceptedConsentTrn = 'test';
    component.accepted = true;
    component.consentRelationUuid = 'test';

    const deleteSpy = spyOn(component.profilesService, 'deleteUserRelation').and.returnValue(asyncError(errorResponse));
    const errorEventSpy = spyOn(component.errorResponse, 'emit');

    component.submitNewUserRelation();
    tick()

    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should emit an error event when the post fails and accepted is not null', fakeAsync(() => {
    
    component.dataSharingConfig.acceptedConsentTrn = 'test'

    const postSpy = spyOn(component.profilesService, 'postUserRelation').and.returnValue(asyncError(errorResponse));
    const errorEventSpy = spyOn(component.errorResponse, 'emit');

    component.accepted = true;
    tick();
    component.submitNewUserRelation();
    tick();

    expect(postSpy).toHaveBeenCalled();
    expect(errorEventSpy).toHaveBeenCalled();
  }))

  it('should close if originalAccepted equals new accepted', fakeAsync(() => {
    
    component.originalAccepted = true;
    component.accepted = true;

    const closeSpy = spyOn(component, 'close');

    tick();
    component.submitNewUserRelation();
    tick();

    expect(closeSpy).toHaveBeenCalled();
  }))

  it('should emit an accepted event when the post succeeds with accepted set to true', fakeAsync(() => {
    
    component.dataSharingConfig.acceptedConsentTrn = 'different'
    component.consentRelationUuid = 'test';
    
    const getSpy = spyOn(component.profilesService, 'getUserRelations').and.returnValue(new BehaviorSubject(getUserRelationsResponseBody));
    const deleteSpy = spyOn(component.profilesService, 'deleteUserRelation').and.returnValue(new BehaviorSubject(deleteUserRelationResponseBody));
    const postSpy = spyOn(component.profilesService, 'postUserRelation').and.returnValue(new BehaviorSubject(postUserRelatoinResponseBody));
    const acceptedEventSpy = spyOn(component.acceptSubmitted, 'emit');

    component.ngOnInit();
    component.accepted = true;
    tick();
    component.submitNewUserRelation();
    tick()

    expect(deleteSpy).toHaveBeenCalled();
    expect(postSpy).toHaveBeenCalled();
    expect(acceptedEventSpy).toHaveBeenCalled();
  }))

  it('should emit an rejected event when the post succeeds with accepted set to false', fakeAsync(() => {

    component.dataSharingConfig.rejectedConsentTrn = 'test'
    component.consentRelationUuid = 'test';

    component.accepted = false;
    const deleteSpy = spyOn(component.profilesService, 'deleteUserRelation').and.returnValue(new BehaviorSubject(deleteUserRelationResponseBody));
    const postSpy = spyOn(component.profilesService, 'postUserRelation').and.returnValue(new BehaviorSubject(postUserRelatoinResponseBody));
    const rejectedEventSpy = spyOn(component.rejectSubmitted, 'emit');

    component.ngOnInit();
    tick();
    component.submitNewUserRelation();
    tick()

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
