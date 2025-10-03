import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';
import { MOCK_PARENT_NODE, TreeNode } from '@hcworkspace/vendorweb3d/search/model';
import { SearchService } from './search.service';

describe('SearchService', () => {
  let service: SearchService;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(() => {
    const searchFacadeStub = {
      loadTreeData: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SearchService,
        { provide: Vendorweb3dSearchFacade, useFactory: () => MockService(Vendorweb3dSearchFacade, searchFacadeStub) },
      ],
    });

    service = TestBed.inject(SearchService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set resetTreeView to true', (done) => {
    service.resetTreeView.subscribe((value) => {
      if (value) {
        expect(value).toBe(true);
        done();
      }
    });
    service.setResetTreeView();
  });

  describe('loadTreeData', () => {
    it('should call loadTreeData on searchFacade', () => {
      service.loadTreeData(false);
      expect(searchFacade.loadTreeData).toHaveBeenCalled();
    });
  });

  describe('transformNodes', () => {
    it('should transform nodes correctly with empty folders', () => {
      const nodes: TreeNode[] = [{ name: 'Node 1', path: '/path/to/schedule' }];

      const result = service.transformNodes(nodes, null);

      expect(result).toEqual([
        {
          parentId: null,
          id: '0',
          text: 'Node 1',
          hasItems: false,
          schedulePath: '/path/to/schedule',
        },
      ]);
    });

    it('should transform nodes correctly with nested folders', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [{ name: 'Child Node', folders: [] }],
        },
      ];

      const result = service.transformNodes(nodes, 'parentId');

      expect(result).toEqual([
        {
          parentId: 'parentId',
          id: 'parentId/0',
          text: 'Node 1',
          hasItems: true,
          schedulePath: null,
        },
      ]);
    });

    it('should correctly set schedulePath for leaf nodes', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Leaf Node',
          path: '/path/to/schedule',
        },
      ];

      const result = service.transformNodes(nodes, 'parentId');

      expect(result).toEqual([
        {
          parentId: 'parentId',
          id: 'parentId/0',
          text: 'Leaf Node',
          hasItems: false,
          schedulePath: '/path/to/schedule',
        },
      ]);
    });
  });

  describe('getChildren', () => {
    it('should return transformed nodes if parentNode is null', () => {
      const nodes: TreeNode[] = [{ name: 'Node 1', folders: [] }];

      const result = service.getChildren(nodes, null);

      expect(result).toEqual(service.transformNodes(nodes, null));
    });

    it('should create ids array with a single element if id does not include a slash', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [{ name: 'Child Node 1', folders: [] }],
        },
      ];

      const result = service.getChildren(nodes, MOCK_PARENT_NODE);

      expect(result).toEqual(service.transformNodes(nodes[0].folders, '0'));
    });

    it('should create ids array with multiple elements if id includes slashes', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [
            {
              name: 'Child Node 1',
              folders: [
                {
                  name: 'Child Node 2',
                  folders: [],
                },
              ],
            },
          ],
        },
      ];

      const parentNode = {
        itemData: {
          id: '0/0',
          parentId: null,
          text: 'Node 1',
          hasItems: false,
          schedulePath: '/path/to/schedule',
        },
      };

      const result = service.getChildren(nodes, parentNode);

      const expectedChildren = service.transformNodes(nodes[0].folders[0].folders, '0/0');

      expect(result).toEqual(expectedChildren);
    });

    it('should return children of the target node when parentNode is provided', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [{ name: 'Child Node 1', folders: [] }],
        },
      ];

      const result = service.getChildren(nodes, MOCK_PARENT_NODE);

      expect(result).toEqual(service.transformNodes(nodes[0].folders, '0'));
    });

    it('should return empty array when target node has no children', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [],
        },
      ];

      const result = service.getChildren(nodes, MOCK_PARENT_NODE);

      expect(result).toEqual([]);
    });

    it('should return transformed nodes of the target node when found', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [
            { name: 'Child Node 1', folders: [] },
            { name: 'Child Node 2', folders: [] },
          ],
        },
      ];

      const result = service.getChildren(nodes, MOCK_PARENT_NODE);

      expect(result).toEqual(service.transformNodes(nodes[0].folders, '0'));
    });

    it('should return undefined if the target node does not exist', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [{ name: 'Child Node 1', folders: [] }],
        },
      ];

      const parentNode = {
        itemData: {
          id: '1',
          parentId: null,
          text: 'Node 1',
          hasItems: false,
          schedulePath: '/path/to/schedule',
        },
      };
      const result = service.getChildren(nodes, parentNode);

      expect(result).toBeUndefined();
    });
  });

  describe('findTargetNode', () => {
    it('should find the correct node based on IDs', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [{ name: 'Child Node 1', folders: [] }],
        },
      ];

      const ids = ['0'];
      const result = service['findTargetNode'](nodes, ids);

      expect(result).toEqual(nodes[0]);
    });

    it('should return null if the node does not exist', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [{ name: 'Child Node 1', folders: [] }],
        },
      ];

      const ids = ['1']; // Non-existent ID
      const result = service['findTargetNode'](nodes, ids);

      expect(result).toBeNull();
    });

    it('should handle deeper hierarchies correctly', () => {
      const nodes: TreeNode[] = [
        {
          name: 'Node 1',
          folders: [
            {
              name: 'Child Node 1',
              folders: [{ name: 'Grandchild Node 1', folders: [] }],
            },
          ],
        },
      ];

      const ids = ['0', '0']; // Path to Grandchild Node
      const result = service['findTargetNode'](nodes, ids);

      expect(result).toEqual(nodes[0].folders[0]);
    });
  });
});
