import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { SearchService } from './search.service';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';

describe('SearchService', () => {
  let service: SearchService;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(() => {
    const searchFacadeStub = {
      loadTreeData: jest.fn(),
      loadMaterialSchedule: jest.fn(),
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

  describe('loadTreeData', () => {
    it('should call loadTreeData on searchFacade', () => {
      service.loadTreeData();
      expect(searchFacade.loadTreeData).toHaveBeenCalled();
    });
  });

  describe('loadSchedule', () => {
    it('should call loadMaterialSchedule on searchFacade', () => {
      const id = 'id';
      service.loadSchedule(id);
      expect(searchFacade.loadMaterialSchedule).toHaveBeenCalledWith(id);
    });
  });

  describe('transformNodes', () => {
    it('should transform nodes correctly', () => {
      const nodes = [
        {
          id: '1',
          name: 'Node 1',
          folders: [],
          schedules: [],
        },
        {
          id: '2',
          name: 'Node 2',
          folders: [
            {
              id: '3',
              name: 'Child Node 1',
              folders: [],
              schedules: [],
            },
          ],
          schedules: [],
        },
      ];

      const result = service.transformNodes(nodes, 'parentId');

      expect(result).toEqual([
        {
          schedules: [],
          parentId: 'parentId',
          id: 'parentId/0',
          text: 'Node 1',
          scheduleId: null,
          hasItems: false,
        },
        {
          schedules: [],
          parentId: 'parentId',
          id: 'parentId/1',
          text: 'Node 2',
          scheduleId: null,
          hasItems: true,
        },
      ]);
    });

    it('should handle nodes with schedules but no folders', () => {
      const nodes = [
        {
          id: '1',
          name: 'Node 1',
          folders: [],
          schedules: [{ id: 'sched1', path: '' }],
        },
      ];

      const result = service.transformNodes(nodes, 'parentId');

      expect(result).toEqual([
        {
          schedules: [{ id: 'sched1', path: '' }],
          parentId: 'parentId',
          id: 'parentId/0',
          text: 'Node 1',
          scheduleId: null,
          hasItems: true, // Node has schedules, so `hasItems` is true
        },
      ]);
    });
  });

  describe('transformSchedules', () => {
    it('should correctly transform schedules', () => {
      const schedules = [
        { id: 'sched1', name: 'Schedule 1', path: '' },
        { id: 'sched2', name: 'Schedule 2', path: '' },
      ];

      const result = service['transformSchedules'](schedules, 'parentId');

      expect(result).toEqual([
        {
          id: 'parentId/0',
          text: 'Schedule 1',
          parentId: 'parentId',
          hasItems: false,
          schedules: [],
          scheduleId: 'sched1',
        },
        {
          id: 'parentId/1',
          text: 'Schedule 2',
          parentId: 'parentId',
          hasItems: false,
          schedules: [],
          scheduleId: 'sched2',
        },
      ]);
    });
  });

  describe('getChildren', () => {
    it('should return transformed nodes if parentNode is null', () => {
      const nodes = [
        {
          id: '1',
          name: 'Node 1',
          folders: [],
          schedules: [],
        },
      ];

      const result = service.getChildren(nodes, null);

      expect(result).toEqual(service.transformNodes(nodes, null));
    });

    it('should return schedules if target node contains schedules', () => {
      const nodes = [
        {
          id: '1',
          name: 'Node 1',
          folders: [],
          schedules: [{ id: 'sched1', name: 'Schedule 1', path: '' }],
        },
      ];

      const parentNode = { itemData: { id: '0' } };

      const result = service.getChildren(nodes, parentNode);

      expect(result).toEqual([
        {
          id: '0/0',
          text: 'Schedule 1',
          parentId: '0',
          hasItems: false,
          schedules: [],
          scheduleId: 'sched1',
        },
      ]);
    });

    it('should handle hierarchical IDs correctly', () => {
      const nodes = [
        {
          id: '1',
          name: 'Node 1',
          folders: [
            {
              id: '2',
              name: 'Child Node 1',
              folders: [],
              schedules: [],
            },
          ],
          schedules: [],
        },
      ];

      const parentNode = { itemData: { id: '0' } };

      const result = service.getChildren(nodes, parentNode);

      expect(result).toEqual(service.transformNodes(nodes[0].folders, '0'));
    });

    it('should handle deep hierarchical IDs correctly', () => {
      const nodes = [
        {
          id: '1',
          name: 'Node 1',
          folders: [
            {
              id: '2',
              name: 'Child Node 1',
              folders: [
                {
                  id: '3',
                  name: 'Grandchild Node 1',
                  folders: [],
                  schedules: [],
                },
              ],
              schedules: [],
            },
          ],
          schedules: [],
        },
      ];

      const parentNode = { itemData: { id: '0/0' } };

      const result = service.getChildren(nodes, parentNode);

      expect(result).toEqual(service.transformNodes(nodes[0].folders[0].folders, '0/0'));
    });
  });

  describe('findTargetNode', () => {
    it('should find the target node based on IDs', () => {
      const nodes = [
        {
          id: '1',
          name: 'Node 1',
          folders: [
            {
              id: '2',
              name: 'Child Node 1',
              folders: [],
              schedules: [],
            },
          ],
          schedules: [],
        },
      ];

      const ids = ['0'];
      const result = service['findTargetNode'](nodes, ids);

      expect(result).toEqual(nodes[0]);
    });
  });
});
