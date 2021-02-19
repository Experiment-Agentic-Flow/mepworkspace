import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { StateService } from '../application-services/state.service';
import { EstimateTakeoffResolverService } from './estimate-takeoff-resolver.service';

describe('EstimateTakeoffResolverService', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const stateServiceStub: StateService = <any>{
      loadNodes() {},
      get featureWBS$() {
        return;
      },
      get regionIndustryReferenceTreeId$() {
        return;
      },
      get customerForest$() {
        return;
      },
      get nodesLoaded$() {
        return;
      },
    };

    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffResolverService,
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateTakeoffResolverService);

    expect(subject).toBeTruthy();
  });

  it('should load nodes when featureWBS$ is true and regionIndustryReferenceTreeId$ and customerForest$ are defined', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'regionIndustryReferenceTreeId$').and.returnValue(of('1244tree'));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    const subject: EstimateTakeoffResolverService = TestBed.inject(EstimateTakeoffResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should not load nodes when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(false));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'regionIndustryReferenceTreeId$').and.returnValue(of('1244tree'));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    const subject: EstimateTakeoffResolverService = TestBed.inject(EstimateTakeoffResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(spyOnLoadNodes).toHaveBeenCalledTimes(0);
  });

  it('should emit true when the nodes are loaded successfuly', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'regionIndustryReferenceTreeId$').and.returnValue(of('1244tree'));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(true));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes').and.callFake(() => {});

    actions$ = hot('-a', { a: WbsActions.loadNodesSuccess });

    const subject: EstimateTakeoffResolverService = TestBed.inject(EstimateTakeoffResolverService);
    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should emit true when wbsFeatureFlagNotRequired$ emits value', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(hot('-a', { a: false }));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'regionIndustryReferenceTreeId$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(undefined));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    actions$ = hot('c', { c: WbsActions.loadNodesSuccess });

    const subject: EstimateTakeoffResolverService = TestBed.inject(EstimateTakeoffResolverService);
    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).not.toHaveBeenCalled();
  });

  it('should emit an error if there is an error when loading the nodes', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'regionIndustryReferenceTreeId$').and.returnValue(of('1244tree'));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(true));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes').and.callFake(() => {});

    actions$ = hot('a', { a: WbsActions.loadNodesError });

    const subject: EstimateTakeoffResolverService = TestBed.inject(EstimateTakeoffResolverService);
    const expected$ = hot('#', null, WbsActions.loadNodesError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });
});
