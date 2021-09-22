import { MockService } from 'ng-mocks';
import ActiveTool, { CanvasTool } from './active-tool';
import { ActiveCanvasService } from './active.canvas.service';

describe('ActiveTool', () => {
  let activeCanvasService: ActiveCanvasService;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);
  });

  afterEach(() => {
    ActiveTool.properties.fill = '#084a91';
    ActiveTool.properties.baseFill = '#084a91';
    ActiveTool.properties.baseStroke = '#084a91';
    ActiveTool.properties.baseVertexStroke = '#084a91';
    ActiveTool.properties.stroke = '#084a91';
    ActiveTool.properties.vertexStroke = '#084a91';
    ActiveTool.properties.label = 'My Workspace';
  });

  describe('changeProperties()', () => {
    it('should set fill if given', () => {
      ActiveTool.properties.baseFill = 'existingBase';
      ActiveTool.properties.fill = 'existing';

      ActiveTool.changeProperties({ fill: 'given' });

      expect(ActiveTool.properties.baseFill).toBe('given');
      expect(ActiveTool.properties.fill).toBe('given');
    });

    it('should NOT set fill if NOT given', () => {
      ActiveTool.properties.baseFill = 'existingBase';
      ActiveTool.properties.fill = 'existing';

      ActiveTool.changeProperties({});

      expect(ActiveTool.properties.baseFill).toBe('existingBase');
      expect(ActiveTool.properties.fill).toBe('existing');
    });

    it('should set stroke if given', () => {
      ActiveTool.properties.baseStroke = 'existingBase';
      ActiveTool.properties.stroke = 'existing';

      ActiveTool.changeProperties({ stroke: 'given' });

      expect(ActiveTool.properties.baseStroke).toBe('given');
      expect(ActiveTool.properties.stroke).toBe('given');
    });

    it('should NOT set stroke if NOT given', () => {
      ActiveTool.properties.baseStroke = 'existingBase';
      ActiveTool.properties.stroke = 'existing';

      ActiveTool.changeProperties({});

      expect(ActiveTool.properties.baseStroke).toBe('existingBase');
      expect(ActiveTool.properties.stroke).toBe('existing');
    });

    it('should set vertexStroke if given', () => {
      ActiveTool.properties.baseVertexStroke = 'existingBase';
      ActiveTool.properties.vertexStroke = 'existing';

      ActiveTool.changeProperties({ vertexStroke: 'given' });

      expect(ActiveTool.properties.baseVertexStroke).toBe('given');
      expect(ActiveTool.properties.vertexStroke).toBe('given');
    });

    it('should NOT set vertexStroke if NOT given', () => {
      ActiveTool.properties.baseVertexStroke = 'existingBase';
      ActiveTool.properties.vertexStroke = 'existing';

      ActiveTool.changeProperties({});

      expect(ActiveTool.properties.baseVertexStroke).toBe('existingBase');
      expect(ActiveTool.properties.vertexStroke).toBe('existing');
    });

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
  });

  describe('setTool()', () => {
    it('should set active tool and call the tool callback when it is defined', () => {
      const tool: CanvasTool = {
        name: 'tool',
        selectMode: false,
        groupMode: true,
        groupId: 'gid1',
        takeoffId: 'tid1',
        takeoffItem: null,
      };
      ActiveTool.setToolCallback = (tool: CanvasTool) => activeCanvasService.setActiveTool(tool.name);
      ActiveTool.setTool(tool);

      expect(ActiveTool.tool).toEqual(tool);
      expect(activeCanvasService.setActiveTool).toHaveBeenCalledWith(tool.name);
    });
  });
});
