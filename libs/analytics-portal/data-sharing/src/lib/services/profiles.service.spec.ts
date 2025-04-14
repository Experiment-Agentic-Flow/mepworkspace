import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ProfilesService } from './profiles.service';
import { DataSharingConfig } from '../config/data-sharing-config';
import { Relation } from '../models/relation-model';

describe('ProfilesService', () => {
  const config: DataSharingConfig = <any>{};
  let service: ProfilesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: DataSharingConfig, useFactoy: () => config }],
    });
    service = TestBed.inject(ProfilesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call get when getUserRelations is called', () => {
    const postSpy = jest.spyOn(service.http, 'post');

    service.getUserRelations('test');
    expect(postSpy).toHaveBeenCalled();
  });

  it('should call post when postUserRelation is called with accepted set to true', () => {
    const postSpy = jest.spyOn(service.http, 'post');

    service.postUserRelation('test', true);
    expect(postSpy).toHaveBeenCalled();
  });

  it('should call post when postUserRelation is called with accepted set to false', () => {
    const postSpy = jest.spyOn(service.http, 'post');

    service.postUserRelation('test', false);
    expect(postSpy).toHaveBeenCalled();
  });

  it('should call delete when deleteUserRelation is called', () => {
    const deleteSpy = jest.spyOn(service.http, 'delete');

    service.deleteUserRelation('test');
    expect(deleteSpy).toHaveBeenCalled();
  });

  it('should find the correct accepted consentRelationUuid when getConsentRelationUuid is called', () => {
    const relations = [new Relation('testUuid', 'testTrn')];
    service.dataSharingConfig.acceptedConsentTrn = 'testTrn';
    expect(service.getConsentRelationUuid(relations)).toBe('testUuid');
  });

  it('should find the correct rejected consentRelationUuid when getConsentRelationUuid is called', () => {
    const relations = [new Relation('testUuid', 'testTrn')];
    service.dataSharingConfig.rejectedConsentTrn = 'testTrn';
    expect(service.getConsentRelationUuid(relations)).toBe('testUuid');
  });

  it('should find the correct accepted value when getConsentRelationUuid is called', () => {
    const relations = [new Relation('testUuid', 'testTrn')];
    service.dataSharingConfig.acceptedConsentTrn = 'testTrn';
    expect(service.accepted(relations)).toBe(true);
  });

  it('should find the correct accepted value when getConsentRelationUuid is called', () => {
    const relations = [new Relation('testUuid', 'testTrn')];
    service.dataSharingConfig.acceptedConsentTrn = 'testTrn';
    expect(service.accepted(relations)).toBe(true);
  });

  it('should return true when accepted is called with the acceptedConsentTrn', () => {
    const relations = [new Relation('testUuid', 'testTrn')];
    service.dataSharingConfig.acceptedConsentTrn = 'testTrn';

    expect(service.accepted(relations)).toBe(true);
  });

  it('should return true when accepted is called with the acceptedConsentTrn', () => {
    const relations = [new Relation('testUuid', 'testTrn')];
    service.dataSharingConfig.rejectedConsentTrn = 'testTrn';

    expect(service.accepted(relations)).toBe(false);
  });

  it('should return null from getConsentRelationUuid if the acceptedConsentTrn and rejectedConsentTrn are not found in the relations', () => {
    expect(service.getConsentRelationUuid([])).toBeNull();
  });
});
