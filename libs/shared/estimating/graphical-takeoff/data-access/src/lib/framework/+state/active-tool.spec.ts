import { CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import ActiveTool from './active-tool';
import { ActiveCanvasService } from './active.canvas.service';

describe('ActiveTool', () => {
  let activeCanvasService: ActiveCanvasService;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);
  });

  afterEach(() => {
    ActiveTool.properties.label = 'My Workspace';
  });

  describe('changeProperties()', () => {
    it('should set label if given', () => {
      ActiveTool.properties.label = 'existing';

      ActiveTool.changeProperties({ label: 'given' });

      expect(ActiveTool.properties.label).toBe('given');
    });

    it('should NOT set label if NOT given', () => {
      ActiveTool.properties.label = 'existing';

      ActiveTool.changeProperties({});

      expect(ActiveTool.properties.label).toBe('existing');
    });

    it('should set pointText if given', () => {
      ActiveTool.properties.pointText = 'existing text';
      ActiveTool.changeProperties({ pointText: 'given text' });
      expect(ActiveTool.properties.pointText).toBe('given text');
    });

    it('should NOT set pointText if NOT given', () => {
      ActiveTool.properties.pointText = 'existing text';
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.pointText).toBe('existing text');
    });
  });

  describe('setTool()', () => {
    it('should set active tool and call the tool callback when it is defined', () => {
      const tool: CanvasTool = {
        name: 'tool',
        selectMode: false,
        groupMode: true,
        groupId: 'gid1',
        takeoffId: 'tid1',
      };
      ActiveTool.setToolCallback = (tool: CanvasTool) => activeCanvasService.setActiveTool(tool);
      ActiveTool.setTool(tool);

      expect(ActiveTool.tool).toEqual(tool);
      expect(activeCanvasService.setActiveTool).toHaveBeenCalledWith(tool);
    });
  });

  describe('setDefaultTool()', () => {
    it('should reset item description', () => {
      ActiveTool.tool.itemDescription = 'test';
      ActiveTool.setDefaultTool();
      expect(ActiveTool.tool.itemDescription).toBeUndefined();
    });
  });
});
