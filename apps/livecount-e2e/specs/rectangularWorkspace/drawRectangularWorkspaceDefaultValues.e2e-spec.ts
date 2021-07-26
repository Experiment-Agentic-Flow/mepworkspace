import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Rectangular Workspace annotation and verify annotation properties', () => {
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord500];
  const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord500];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewEstimateSetActiveDrawingScaleCanvas(drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray);
    await new WorkspaceHelper().DefineWorkspaceOnCreation('default');
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  it('should verify annotation Area property for placed Rectangular Workspace annotation with default name and scale', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('area', 0, 0)).toBe(17129.68);
  });

  it('should verify annotation Length property for placed Rectangular Workspace annotation with default name and scale', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 0)).toBe(523.52);
  });

  it('should verify annotation Type property for placed Rectangular Workspace annotation with default name and scale', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('rectangleWorkspace');
  });

  it('should verify annotation Group Type property for placed Rectangular Workspace annotation with default name and scale', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('rectangleWorkspace');
  });

  it('should verify annotation GLabel property for placed Rectangular Workspace annotation with default name and scale', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('label', 0, 0)).toBe('Workspace 1');
  });

  it('should verify annotation Drawing Id property for placed Rectangular Workspace annotation with default name and scale', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
  });
});
