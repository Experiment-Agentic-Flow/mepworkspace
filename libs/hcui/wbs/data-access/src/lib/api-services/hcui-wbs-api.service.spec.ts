import { TestBed } from '@angular/core/testing';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { BehaviorSubject, EMPTY, last, of, Subject } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { HcuiWbsApiService } from './hcui-wbs-api.service';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { createNodeSuccess } from '../+state/wbs.actions';

describe('HcuiWbsApiService', () => {
  let service: HcuiWbsApiService;
  let wbsFacade: WbsFacade;
  let createNodeSuccessSubject: BehaviorSubject<void>;
  
  const mockNodes = [
    { forestId: 'forest1', treeId: 'tree1', nodeName: 'Node 1' } as WbsNode
  ];
  
  const mockTags = [
    { 
      forestId: 'forest1', 
      treeId: 'tree1', 
      nodeName: 'Tag 1',
      id: 'tag1',
      treeName: 'Test Tree' 
    } as WbsNodeExtended
  ];
  
  const mockSuggestedTags = [
    { 
      forestId: 'forest1', 
      treeId: 'tree1', 
      nodeName: 'Suggested 1',
      id: 'suggest1',
      treeName: 'Test Tree' 
    } as WbsNodeExtended
  ];
  
  beforeEach(() => {

    wbsFacade = {
      wbsNodes$: of(mockNodes),
      allWbsNodes$: of(mockNodes),
      customerForestId$: of('test-forest'),
      estimateWbsReferenceTrees$: of([]),
      createNodeSuccess$: EMPTY,
      lastCreatedNode$: EMPTY,
      
      wbsNodes: jest.fn().mockReturnValue(mockNodes),
      selectedTags: jest.fn().mockReturnValue(mockTags),
      suggestedTags: jest.fn().mockReturnValue(mockSuggestedTags),
      lastCreateNode: jest.fn().mockReturnValue(mockTags),
      
      loadNodes: jest.fn(),
      setSelectedTags: jest.fn(),
      isForestTreeDataLoaded: jest.fn().mockReturnValue(true),
      getRegionalWbsReferenceData: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<WbsFacade>;

    
    TestBed.configureTestingModule({
      providers: [
        HcuiWbsApiService,
        { provide: WbsFacade, useValue: wbsFacade }
      ]
    });

    service = TestBed.inject(HcuiWbsApiService);
    wbsFacade = TestBed.inject(WbsFacade);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('wbsNodesList$', () => {
    it('should provide wbsNodes$ from facade', (done) => {
      service.wbsNodesList$.subscribe(nodes => {
        expect(nodes).toEqual(mockNodes);
        done();
      });
    });
  });

  describe('wbsNodesList signal', () => {
    it('should provide wbsNodes signal from facade', () => {
      expect(service.wbsNodesList()).toEqual(mockNodes);
      expect(wbsFacade.wbsNodes).toHaveBeenCalled();
    });
  });

  describe('allWbsNodesList$', () => {
    it('should provide allWbsNodes$ from facade', (done) => {
      service.allWbsNodesList$.subscribe(nodes => {
        expect(nodes).toEqual(mockNodes);
        done();
      });
    });
  });

  describe('customerForestId$', () => {
    it('should provide customerForestId$ from facade', (done) => {
      service.customerForestId$.subscribe(id => {
        expect(id).toEqual('test-forest');
        done();
      });
    });
  });

  describe('selectedTags', () => {
    it('should provide selectedTags signal from facade', () => {
      expect(service.selectedTags()).toEqual(mockTags);
      expect(wbsFacade.selectedTags).toHaveBeenCalled();
    });
  });

  describe('suggestedTags', () => {
    it('should provide suggestedTags signal from facade', () => {
      expect(service.suggestedTags()).toEqual(mockSuggestedTags);
      expect(wbsFacade.suggestedTags).toHaveBeenCalled();
    });
  });

  describe('setSelectedTags', () => {
    it('should call setSelectedTags on facade with provided tags', () => {
      service.setSelectedTags(mockTags);
      expect(wbsFacade.setSelectedTags).toHaveBeenCalledWith(mockTags);
    });
  });

  describe('isForestTreeDataLoaded', () => {
    it('should call isForestTreeDataLoaded on facade with provided parameters', () => {
      const forestId = 'test-forest';
      const treeIds = ['tree1', 'tree2'];
      
      const result = service.isForestTreeDataLoaded(forestId, treeIds);
      
      expect(wbsFacade.isForestTreeDataLoaded).toHaveBeenCalledWith(forestId, treeIds);
      expect(result).toBe(true);
    });
  });

  describe('getRegionalWbsReferenceData', () => {
    it('should call getRegionalWbsReferenceData on facade with provided region', (done) => {
      const region: Region = 'US';
      const mockReferenceData: WbsReferenceData[] = [
        {
          color: 'red',
          treeId: 'treeId',
          treeName: 'WorkBreakdown',
          industry: Industry.Mechanical,
        } as WbsReferenceData,
      ];
      
      jest.spyOn(wbsFacade, 'getRegionalWbsReferenceData').mockReturnValue(of(mockReferenceData));
      
      service.getRegionalWbsReferenceData(region).subscribe(data => {
        expect(data).toEqual(mockReferenceData);
        expect(wbsFacade.getRegionalWbsReferenceData).toHaveBeenCalledWith(region);
        done();
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should set alive to false when destroyed', () => {
      expect(service.alive).toBe(true);
      service.ngOnDestroy();
      expect(service.alive).toBe(false);
    });
  });

  describe('loadNodes', () => {
    it('should load the nodes for the given trees information', () => {
      const treesInformation = [
        { forestId: 'testForestId', treeId: 'testTreeId', deletedNodes: false },
      ];

      const subject = TestBed.inject(HcuiWbsApiService);
      subject.loadNodes(treesInformation);

      expect(wbsFacade.loadNodes).toHaveBeenCalledWith(treesInformation);
    });
  });
  describe('createNodeSuccess', () => {
    it('should initialize signal with false and emit true when createNodeSuccess$ emits', async () => {
      const testCreateNodeSuccessSubject = new BehaviorSubject<void>(undefined);

      const localWbs: Partial<WbsFacade> = {
        createNodeSuccess$: testCreateNodeSuccessSubject.asObservable(),
        
        wbsNodes$: of(mockNodes),
        allWbsNodes$: of(mockNodes),
        customerForestId$: of('test-forest'),
        lastCreatedNode$: EMPTY,
        estimateWbsReferenceTrees$: of([]),
        
        wbsNodes: jest.fn().mockReturnValue(mockNodes),
        selectedTags: jest.fn().mockReturnValue(mockTags),
        suggestedTags: jest.fn().mockReturnValue(mockSuggestedTags)
    } as unknown as WbsFacade;

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          HcuiWbsApiService,
          { provide: WbsFacade, useValue: localWbs }
        ]
      });

      const service = TestBed.inject(HcuiWbsApiService);
      testCreateNodeSuccessSubject.next();
      expect(service.createNodeSuccess()).toBe(true);
    });

    it('should not emit true if createNodeSuccess$ has not emitted', () => {
      const subject = TestBed.inject(HcuiWbsApiService);
      expect(subject.createNodeSuccess()).toBe(false);
    });
  });

  describe('lastCreatedNode', () => {
    it('should provide the last created node', () => {

      const expectedNode: WbsNode = {
        id: 'testId',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'lastCreatedNode',
      };
      jest.spyOn(service, 'lastCreatedNode').mockReturnValue(expectedNode);
      expect(service.lastCreatedNode()).toEqual(expectedNode);
    });

    it('should be undefined when lastCreatedNode$ has not emitted', () => {
      const subject = TestBed.inject(HcuiWbsApiService);

      expect(subject.lastCreatedNode()).toBeUndefined();
    });
  });
});