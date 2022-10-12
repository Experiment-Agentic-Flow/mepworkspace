import { CanvasTool } from '@hcworkspace/shared/canvas-framework/model';
import { CIRCLE_STYLES } from '@hcworkspace/shared/estimating/annotation-styles/model';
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

    it('should set strokeWidth if given', () => {
      ActiveTool.properties.strokeWidth = 10;

      ActiveTool.changeProperties({ strokeWidth: 5 });

      expect(ActiveTool.properties.strokeWidth).toBe(5);
    });

    it('should NOT set strokeWidth if NOT given', () => {
      ActiveTool.properties.strokeWidth = 10;

      ActiveTool.changeProperties({});

      expect(ActiveTool.properties.strokeWidth).toBe(10);
    });

    it('should set highlighterWidth if given', () => {
      ActiveTool.properties.highlighterWidth = 10;

      ActiveTool.changeProperties({ highlighterWidth: 5 });

      expect(ActiveTool.properties.highlighterWidth).toBe(5);
    });

    it('should NOT set highlighterWidth if NOT given', () => {
      ActiveTool.properties.highlighterWidth = 10;

      ActiveTool.changeProperties({});

      expect(ActiveTool.properties.highlighterWidth).toBe(10);
    });

    it('should set highlighterStroke if given', () => {
      ActiveTool.properties.highlighterStroke = 'existingBase';
      ActiveTool.changeProperties({ highlighterColor: 'given' });
      expect(ActiveTool.properties.highlighterStroke).toBe('given');
    });

    it('should NOT set highlighterStroke if NOT given', () => {
      ActiveTool.properties.highlighterStroke = 'existingBase';
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.highlighterStroke).toBe('existingBase');
    });

    it('should set styleId if given', () => {
      ActiveTool.properties.styleId = 'default';
      ActiveTool.changeProperties({ styleId: 'given' });
      expect(ActiveTool.properties.styleId).toBe('given');
    });

    it('should NOT set styleId if NOT given', () => {
      ActiveTool.properties.styleId = 'default';
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.styleId).toBe('default');
    });

    it('should set circleStyle if given', () => {
      ActiveTool.properties.circleStyle = CIRCLE_STYLES.circle;
      ActiveTool.changeProperties({ circleStyle: CIRCLE_STYLES.triangle });
      expect(ActiveTool.properties.circleStyle).toBe(CIRCLE_STYLES.triangle);
    });

    it('should NOT set circleStyle if NOT given', () => {
      ActiveTool.properties.circleStyle = CIRCLE_STYLES.circle;
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.circleStyle).toBe(CIRCLE_STYLES.circle);
    });

    it('should set radius if given', () => {
      ActiveTool.properties.radius = 3;
      ActiveTool.changeProperties({ radius: 5 });
      expect(ActiveTool.properties.radius).toBe(5);
    });

    it('should NOT set radius if NOT given', () => {
      ActiveTool.properties.radius = 3;
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.radius).toBe(3);
    });

    it('should set layerId if given', () => {
      ActiveTool.properties.layerId = 'default';
      ActiveTool.changeProperties({ layerId: 'given' });
      expect(ActiveTool.properties.layerId).toBe('given');
    });

    it('should NOT set layerId if NOT given', () => {
      ActiveTool.properties.layerId = 'default';
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.layerId).toBe('default');
    });

    it('should set opacity if given', () => {
      ActiveTool.properties.opacity = 0;
      ActiveTool.changeProperties({ opacity: 10 });
      expect(ActiveTool.properties.opacity).toBe(10);
    });

    it('should NOT set opacity if NOT given', () => {
      ActiveTool.properties.opacity = 0;
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.opacity).toBe(0);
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

    it('should set linePattern if given', () => {
      ActiveTool.properties.linePattern = { name: 'Solid', strokeDashArray: [1, 0] };
      ActiveTool.changeProperties({ linePattern: { name: 'Some', strokeDashArray: [0, 1] } });
      expect(ActiveTool.properties.linePattern).toEqual({ name: 'Some', strokeDashArray: [0, 1] });
    });

    it('should NOT set linePattern if NOT given', () => {
      ActiveTool.properties.linePattern = { name: 'Solid', strokeDashArray: null };
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.linePattern).toEqual({ name: 'Solid', strokeDashArray: null });
    });

    it('should set symbolPointId if given', () => {
      ActiveTool.properties.symbolPointId = undefined;
      ActiveTool.changeProperties({ symbolPointId: 'test' });
      expect(ActiveTool.properties.symbolPointId).toEqual('test');
    });

    it('should NOT set symbolPointId if NOT given', () => {
      ActiveTool.properties.symbolPointId = 'old-id';
      ActiveTool.changeProperties({});
      expect(ActiveTool.properties.symbolPointId).toEqual('old-id');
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
