import { TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { Subject } from 'rxjs';
import ArrayStore from 'devextreme/data/array_store';
import { WbsColumnFilterService } from './wbs-column-filter.service';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsNodeExtended, WbsNode } from '@hcworkspace/hcui/wbs/model';
import { MockService } from 'ng-mocks';
import { featureScopeName } from '../transloco.scope';

describe('WbsColumnFilterService', () => {
  let subject: WbsColumnFilterService;
  let mockHcuiWbsApi: Partial<HcuiWbsApi>;
  let mockTranslocoService: Partial<TranslocoService>;
  let createNodeSuccessSubject: Subject<void>;

  const mockWbsNodes: WbsNodeExtended[] = [
    {
      id: 'node1',
      nodeName: 'Node 1',
      treeId: 'tree1',
      forestId: 'forest1',
      parentId: null,
      path: '/Node 1',
      level: 0,
      hasChildren: false,
      treeName: 'Tree 1',
      color: '#000000',
      isSelected: false,
    } as WbsNodeExtended,
    {
      id: 'node2',
      nodeName: 'Node 2',
      treeId: 'tree1',
      forestId: 'forest1',
      parentId: null,
      path: '/Node 2',
      level: 0,
      hasChildren: false,
      treeName: 'Tree 1',
      color: '#000000',
      isSelected: false,
    } as WbsNodeExtended,
    {
      id: 'node3',
      nodeName: 'Node 3',
      treeId: 'tree2',
      forestId: 'forest1',
      parentId: null,
      path: '/Node 3',
      level: 0,
      hasChildren: false,
      treeName: 'Tree 2',
      color: '#000000',
      isSelected: false,
    } as WbsNodeExtended,
  ];

  beforeEach(() => {
    createNodeSuccessSubject = new Subject<void>();

    // Create signal-based mocks
    const wbsNodesListSignal: WritableSignal<WbsNode[]> = signal(mockWbsNodes);
    const lastCreatedNodeSignal: WritableSignal<WbsNode | null> = signal(null);

    mockHcuiWbsApi = MockService(HcuiWbsApi, {
      createNodeSuccess$: createNodeSuccessSubject.asObservable(),
      wbsNodesList: wbsNodesListSignal,
      lastCreatedNode: lastCreatedNodeSignal,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        WbsColumnFilterService,
        { provide: HcuiWbsApi, useValue: mockHcuiWbsApi },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName
          },
          multi: true
        },
      ],
    });

    mockTranslocoService = TestBed.inject(TranslocoService);
    jest.spyOn(mockTranslocoService, 'translate');

    subject = TestBed.inject(WbsColumnFilterService);
  });

  afterEach(() => {
    createNodeSuccessSubject.complete();
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(subject).toBeTruthy();
    });
  });

  describe('getWbsNodeLookup', () => {
    it('should return lookup configuration with correct structure', () => {
      const config = subject.getWbsNodeLookup('tree1');

      expect(config).toBeDefined();
      expect(config.dataSource).toBeInstanceOf(ArrayStore);
      expect(config.valueExpr).toBe('nodeKey');
      expect(config.displayExpr).toBe('nodeValue');
    });

    it('should return the same store instance for repeated calls with same treeId', () => {
      const config1 = subject.getWbsNodeLookup('tree1');
      const config2 = subject.getWbsNodeLookup('tree1');

      expect(config1.dataSource).toBe(config2.dataSource);
    });

    it('should return different store instances for different treeIds', () => {
      const config1 = subject.getWbsNodeLookup('tree1');
      const config2 = subject.getWbsNodeLookup('tree2');

      expect(config1.dataSource).not.toBe(config2.dataSource);
    });

    it('should include blank node in the data', (done) => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('(Blank)');
      const config = subject.getWbsNodeLookup('tree1');

      config.dataSource.load().then((data) => {
        const blankNode = data.find((item: any) => item.nodeKey === -1);
        expect(blankNode).toBeDefined();
        expect(blankNode.nodeValue).toBe('(Blank)');
        done();
      });
    });

    it('should filter nodes by treeId', (done) => {
      const config = subject.getWbsNodeLookup('tree1');

      config.dataSource.load().then((data) => {
        const nodeNames = data.filter((item: any) => item.nodeKey !== -1).map((item: any) => item.nodeValue);

        expect(nodeNames).toEqual(['Node 1', 'Node 2']);
        expect(nodeNames).not.toContain('Node 3');
        done();
      });
    });

    it('should translate blank node label', () => {
      const spy = jest.spyOn(mockTranslocoService, 'translate');
      subject.getWbsNodeLookup('tree1');

      expect(spy).toHaveBeenCalledWith('filter.blank', {}, featureScopeName);
    });
  });

  describe('createNodeSuccess$', () => {
    it('should refresh store when new node is created', (done) => {
      const initialConfig = subject.getWbsNodeLookup('tree1');
      const initialStore = initialConfig.dataSource;

      // Spy on store methods
      jest.spyOn(initialStore, 'clear');
      jest.spyOn(initialStore, 'insert');

      // Update mock to return a new node
      const newNode: WbsNodeExtended = {
        id: 'node4',
        nodeName: 'Node 4',
        treeId: 'tree1',
        forestId: 'forest1',
        parentId: null,
        path: '/Node 4',
        level: 0,
        hasChildren: false,
        treeName: 'Tree 1',
        color: '#000000',
        isSelected: false,
      } as WbsNodeExtended;

      (mockHcuiWbsApi.lastCreatedNode as WritableSignal<WbsNode | null>).set(newNode);
      (mockHcuiWbsApi.wbsNodesList as WritableSignal<WbsNode[]>).set([...mockWbsNodes, newNode]);

      // Trigger the event
      createNodeSuccessSubject.next();

      // Allow async operations to complete
      //setTimeout(() => {
        expect(initialStore.clear).toHaveBeenCalled();
        expect(initialStore.insert).toHaveBeenCalled();

        // Verify new node is in the store
        initialStore.load().then((data) => {
          const nodeNames = data.filter((item: any) => item.nodeKey !== -1).map((item: any) => item.nodeValue);

          expect(nodeNames).toContain('Node 4');
          done();
        });
      //}, 100);
    });

    it('should not refresh store when lastCreatedNode returns null', () => {
      const initialConfig = subject.getWbsNodeLookup('tree1');
      const initialStore = initialConfig.dataSource;

      jest.spyOn(initialStore, 'clear');

      (mockHcuiWbsApi.lastCreatedNode as WritableSignal<WbsNode | null>).set(null);

      // Trigger the event
      createNodeSuccessSubject.next();

      // Should not update the store
      expect(initialStore.clear).not.toHaveBeenCalled();
    });

    it('should only refresh the store for the affected treeId', (done) => {
      const config1 = subject.getWbsNodeLookup('tree1');
      const config2 = subject.getWbsNodeLookup('tree2');

      const store1 = config1.dataSource;
      const store2 = config2.dataSource;

      jest.spyOn(store1, 'clear');
      jest.spyOn(store2, 'clear');

      // Create a new node for tree1
      const newNode: WbsNodeExtended = {
        id: 'node5',
        nodeName: 'Node 5',
        treeId: 'tree1',
        forestId: 'forest1',
        parentId: null,
        path: '/Node 5',
        level: 0,
        hasChildren: false,
        treeName: 'Tree 1',
        color: '#000000',
        isSelected: false,
      } as WbsNodeExtended;

      (mockHcuiWbsApi.lastCreatedNode as WritableSignal<WbsNode | null>).set(newNode);

      // Trigger the event
      createNodeSuccessSubject.next();
      expect(store1.clear).toHaveBeenCalled();
      expect(store2.clear).not.toHaveBeenCalled();
      done();
    });
  });

  describe('store data structure', () => {
    it('should create nodes with correct nodeKey and nodeValue', (done) => {
      const config = subject.getWbsNodeLookup('tree1');

      config.dataSource.load().then((data) => {
        const regularNodes = data.filter((item: any) => item.nodeKey !== -1);

        regularNodes.forEach((node: any) => {
          expect(node.nodeKey).toBeDefined();
          expect(node.nodeValue).toBeDefined();
          expect(typeof node.nodeKey).toBe('string');
          expect(typeof node.nodeValue).toBe('string');
        });

        done();
      });
    });

    it('should use nodeName for both nodeKey and nodeValue', (done) => {
      const config = subject.getWbsNodeLookup('tree1');

      config.dataSource.load().then((data) => {
        const regularNodes = data.filter((item: any) => item.nodeKey !== -1);

        regularNodes.forEach((node: any, index: number) => {
          const originalNode = mockWbsNodes.filter((n) => n.treeId === 'tree1')[index];
          expect(node.nodeKey).toBe(originalNode.nodeName);
          expect(node.nodeValue).toBe(originalNode.nodeName);
        });

        done();
      });
    });

    it('should have blank node as first item', (done) => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('(Blank)');
      const config = subject.getWbsNodeLookup('tree1');

      config.dataSource.load().then((data) => {
        expect(data[0].nodeKey).toBe(-1);
        expect(data[0].nodeValue).toBe('(Blank)');
        done();
      });
    });
  });
});
