import { TestBed } from '@angular/core/testing';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CanvasStyleMapper } from './canvas-style-mapper';
import { LinePattern } from '@hcworkspace/shared/estimating/annotations/util';

describe('CanvasStyleMapper', () => {
  let canvasStyleMapper: CanvasStyleMapper;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CanvasStyleMapper],
    });

    canvasStyleMapper = TestBed.inject(CanvasStyleMapper);
  });

  it('should map a given style to canvas style', () => {
    const style: Style = {
      id: '1',
      name: 'style1',
      pointStyle: 'arrow',
      strokeWidth: 1,
      highlighterWidth: 2,
      linePattern: LinePatternType.DashDot,
      pointSize: 3,
      lineColor: 'blue',
      highlighterColor: 'yellow',
      pointText: 'text1',
      transparency: 0.5,
      pointColor: 'green',
      fillColor: 'red',
      opacity: 1,
      symbolPointId: 'id1',
    };

    const canvasStyleProps = canvasStyleMapper.mapToCanvasProperties(style);

    expect(canvasStyleProps).toEqual({
      baseFill: 'red',
      baseStroke: 'blue',
      strokeWidth: 1,
      baseVertexStroke: 'green',
      highlighterColor: 'yellow',
      highlighterWidth: 2,
      linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3], label: "style.dashDot",  linePatternType: LinePatternType.DashDot } as LinePattern,
      styleId: '1',
      circleStyle: 'arrow',
      radius: 3,
      transparency: 0.5,
      pointText: 'text1',
      opacity: 1,
      symbolPointId: 'id1',
    });
  });
});
