import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';
import { GainsightConfigService } from './GainsightConfigService';
import { GainsightUser, GainsightAccount } from '../models/gainsight-models';

describe('GlobalObjectService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: GainsightConfigService, useValue: {} }]
    })
  );

  it('should be created', () => {
    const service: AptrinsicService = TestBed.get(AptrinsicService);
    expect(service).toBeTruthy();
  });

  it('should call window track', () => {
    const aptrinsicService: AptrinsicService = TestBed.get(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});

    aptrinsicService.aptrinsicTrack(<any> {}, <any> {});

    expect(aptrinsicSpy).toHaveBeenCalledWith('track', <any> {}, <any> {});
  });

  it('should call window identify', () => {
    const aptrinsicService: AptrinsicService = TestBed.get(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});
    const userFields = new GainsightUser();
    const accountFields = new GainsightAccount();

    aptrinsicService.aptrinsicIdentify(userFields, accountFields);

    expect(aptrinsicSpy).toHaveBeenCalledWith('identify', userFields, accountFields);
  });
});
