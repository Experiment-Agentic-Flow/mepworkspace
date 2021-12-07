/* tslint:disable:no-unused-variable */

import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { of } from 'rxjs';
import { ProjectsSharedFeatureStateService } from './shared-projects-state.service';

describe('Service: ProjectsSharedStateService', () => {
  const LicenseFacadeStub = <any>{
    license$: of({
      accountId: '123456',
      sku: 'TEST_SKU',
      uuid: '111',
    }),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsSharedFeatureStateService, { provide: LicenseFacade, useFactory: () => LicenseFacadeStub }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProjectsSharedFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('licenseId$', () => {
    it('should provide the license', () => {
      const subject = TestBed.inject(ProjectsSharedFeatureStateService);
      const emits = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      });
    });
  });
  
  describe('userId$', () => {
    it('should provide the userId$', () => {
      const subject = TestBed.inject(ProjectsSharedFeatureStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('111');
    });
  });
});
