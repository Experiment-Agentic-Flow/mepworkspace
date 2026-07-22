import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataSharingComponent } from './data-sharing.component';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, defer, of } from 'rxjs';
import { DataSharingConfig } from '../../config/data-sharing-config';
import { ProfilesService } from '../../services/profiles.service';
import { MockProfilesService } from '../../mocks/mock-profiles-service';
import { GetUserRelationsResponseModel } from '../../models/get-user-relations-response-model';
import { DeleteUserRelationResponseModel } from '../../models/delete-user-relation-response-model';
import { PostUserRelationResponseModel } from '../../models/post-user-relation-response-model';
import { Relation } from '../../models/relation-model';

export function asyncError<T>(errorObject: any) {
  return defer(() => Promise.reject(errorObject));
}

describe('DataSharingComponent', () => {
  const config: DataSharingConfig = <any>{};
  let component: DataSharingComponent;
  let fixture: ComponentFixture<DataSharingComponent>;
  const uri = 'http://profilesUri';

  const getUserRelationsResponseBody = new GetUserRelationsResponseModel();
  const relation = new Relation('test', 'test');
  getUserRelationsResponseBody.data[0] = relation;

  const deleteUserRelationResponseBody = new DeleteUserRelationResponseModel();

  const postUserRelatoinResponseBody = new PostUserRelationResponseModel();

  const errorResponse = new HttpErrorResponse({
    error: '404 error',
    status: 404,
    statusText: 'Not Found',
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [DataSharingComponent],
      providers: [
        { provide: DataSharingConfig, useFactory: () => config },
        { provide: ProfilesService, useClass: MockProfilesService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataSharingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should emit an error event when getUserRelations is true and the get fails', fakeAsync(() => {
  //   const errorEventSpy = jest.spyOn(component.errorResponse, 'emit');
  //   const getSpy = jest.spyOn(component.profilesService, 'getUserRelations').mockReturnValue(asyncError(errorResponse));

  //   component.getUserRelations = true;
  //   component.ngOnInit();
  //   tick();

  //   expect(getSpy).toHaveBeenCalled();
  //   expect(errorEventSpy).toHaveBeenCalled();
  // }));

  // it('should set accepted and consentRelationUuid when getUserRelations is true and the get succeeds', fakeAsync(() => {
  //   component.dataSharingConfig.acceptedConsentTrn = 'test';

  //   const getUserRelationsResponseBody = new GetUserRelationsResponseModel();
  //   const relation = new Relation('testUuid', 'test');
  //   getUserRelationsResponseBody.data[0] = relation;

  //   const getSpy = jest.spyOn(component.profilesService, 'getUserRelations').mockReturnValue(
  //     of(getUserRelationsResponseBody)
  //   );
  //   jest.spyOn(component.profilesService, 'getConsentRelationUuid').mockReturnValue('testUuid');
  //   const acceptedSpy = jest.spyOn(component.profilesService, 'accepted').mockReturnValue(true);

  //   component.getUserRelations = true;
  //   component.ngOnInit();
  //   tick();

  //   expect(getSpy).toHaveBeenCalled();
  //   expect(acceptedSpy).toHaveBeenCalled();
  //   expect(component.consentRelationUuid).toBe('testUuid');
  //   expect(component.accepted).toBe(true);
  // }));

  it('should emit an error event when the delete fails', fakeAsync(() => {
    component.dataSharingConfig.acceptedConsentTrn = 'test';
    component.accepted = true;
    component.consentRelationUuid = 'test';

    const deleteSpy = jest
      .spyOn(component.profilesService, 'deleteUserRelation')
      .mockReturnValue(asyncError(errorResponse));
    const errorEventSpy = jest.spyOn(component.errorResponse, 'emit');

    component.submitNewUserRelation();
    tick();

    expect(errorEventSpy).toHaveBeenCalled();
  }));

  it('should emit an error event when the post fails and accepted is not null', fakeAsync(() => {
    component.dataSharingConfig.acceptedConsentTrn = 'test';

    const postSpy = jest
      .spyOn(component.profilesService, 'postUserRelation')
      .mockReturnValue(asyncError(errorResponse));
    const errorEventSpy = jest.spyOn(component.errorResponse, 'emit');

    component.accepted = true;
    tick();
    component.submitNewUserRelation();
    tick();

    expect(postSpy).toHaveBeenCalled();
    expect(errorEventSpy).toHaveBeenCalled();
  }));

  it('should close if originalAccepted equals new accepted', fakeAsync(() => {
    component.originalAccepted = true;
    component.accepted = true;

    const closeSpy = jest.spyOn(component, 'close');

    tick();
    component.submitNewUserRelation();
    tick();

    expect(closeSpy).toHaveBeenCalled();
  }));

  it('should emit an accepted event when the post succeeds with accepted set to true', fakeAsync(() => {
    component.dataSharingConfig.acceptedConsentTrn = 'different';
    component.consentRelationUuid = 'test';

    const getSpy = jest
      .spyOn(component.profilesService, 'getUserRelations')
      .mockReturnValue(new BehaviorSubject(getUserRelationsResponseBody));
    const deleteSpy = jest
      .spyOn(component.profilesService, 'deleteUserRelation')
      .mockReturnValue(new BehaviorSubject(deleteUserRelationResponseBody));
    const postSpy = jest
      .spyOn(component.profilesService, 'postUserRelation')
      .mockReturnValue(new BehaviorSubject(postUserRelatoinResponseBody));
    const acceptedEventSpy = jest.spyOn(component.acceptSubmitted, 'emit');

    component.ngOnInit();
    component.accepted = true;
    tick();
    component.submitNewUserRelation();
    tick();

    expect(deleteSpy).toHaveBeenCalled();
    expect(postSpy).toHaveBeenCalled();
    expect(acceptedEventSpy).toHaveBeenCalled();
  }));

  it('should emit an rejected event when the post succeeds with accepted set to false', fakeAsync(() => {
    component.dataSharingConfig.rejectedConsentTrn = 'test';
    component.consentRelationUuid = 'test';

    component.accepted = false;
    const deleteSpy = jest
      .spyOn(component.profilesService, 'deleteUserRelation')
      .mockReturnValue(new BehaviorSubject(deleteUserRelationResponseBody));
    const postSpy = jest
      .spyOn(component.profilesService, 'postUserRelation')
      .mockReturnValue(new BehaviorSubject(postUserRelatoinResponseBody));
    const rejectedEventSpy = jest.spyOn(component.rejectSubmitted, 'emit');

    component.ngOnInit();
    tick();
    component.submitNewUserRelation();
    tick();

    expect(deleteSpy).toHaveBeenCalled();
    expect(postSpy).toHaveBeenCalled();
    expect(rejectedEventSpy).toHaveBeenCalled();
  }));

  it('should emit an close event when the close button is pressed', fakeAsync(() => {
    component.dataSharingConfig.rejectedConsentTrn = 'test';
    component.closeButton = true;

    component.accepted = false;
    const closeSpy = jest.spyOn(component.closeEvent, 'emit');

    component.close();

    expect(closeSpy).toHaveBeenCalled();
  }));
});
