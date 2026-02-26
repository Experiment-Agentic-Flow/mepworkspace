import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as AutomaticFittingsActions from './automatic-fittings.actions';

describe('AutomaticFittings Actions', () => {
  it('should return addConnector action', () => {
    expect(
      AutomaticFittingsActions.addConnector({
        connector: <LengthTakeoffCircleAnnotation>{},
        lineSegment: <LengthTakeoffLineAnnotation>{},
        groupInformation: { id: 'id', description: 'desc' },
      }).type
    ).toBe('[Automatic Fittings] Add Connector');
  });

  it('should return removeLastConnector action', () => {
    expect(AutomaticFittingsActions.removeLastConnector({ hasBend: false }).type).toBe(
      '[Automatic Fittings] Remove Last Connector'
    );
  });

  it('should return setNextConnector action', () => {
    expect(
      AutomaticFittingsActions.setNextConnector({
        nextConnector: <LengthTakeoffCircleAnnotation>{},
      }).type
    ).toBe('[Automatic Fittings] Set Next Connector');
  });

  it('should return clearSolutions action', () => {
    expect(AutomaticFittingsActions.clearSolutions().type).toBe('[Automatic Fittings] Clear Solutions');
  });

  it('should return getFittingSolution action', () => {
    expect(
      AutomaticFittingsActions.getFittingSolution({
        connector: <LengthTakeoffCircleAnnotation>{},
        groupInformation: { id: 'id', description: 'desc' },
      }).type
    ).toBe('[Automatic Fittings] Get Fitting Solution');
  });

  it('should return generateCustomSolution action', () => {
    expect(
      AutomaticFittingsActions.generateCustomSolution({
        lineSegments: {
          firstLine: <LengthTakeoffLineAnnotation>{ id: '2' },
          secondLine: <LengthTakeoffLineAnnotation>{ id: '3' },
        },
        groupInformation: { id: 'id', description: 'desc' },
        connectorId: '1',
        drawingId: 'drawing1',
      }).type
    ).toBe('[Automatic Fittings] Generate Custom Solution');
  });

  it('should return generateCustomSolutionSuccess action', () => {
    expect(
      AutomaticFittingsActions.generateCustomSolutionSuccess({
        partialLineItemFittingSolution: <EstimateLineItem>{ id: '4' },
      }).type
    ).toBe('[Automatic Fittings] Generate Custom Solution Success');
  });

  it('should return skipZeroDegreesBendSolution action', () => {
    expect(AutomaticFittingsActions.skipZeroDegreesBendSolution().type).toBe(
      '[Automatic Fittings] Skip Zero Degrees Bend Solution'
    );
  });

  it('should return noSolutionForUncountedElements action', () => {
    expect(AutomaticFittingsActions.noSolutionForUncountedElements().type).toBe(
      '[Automatic Fittings] No Solution For Uncounted Elements'
    );
  });
});
