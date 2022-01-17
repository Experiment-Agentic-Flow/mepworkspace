import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Polygon annotation and verify annotation properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [
    CoordinatesResources.XCoord100,
    CoordinatesResources.XCoord200,
    CoordinatesResources.XCoord250,
    CoordinatesResources.XCoord200,
    CoordinatesResources.XCoord100,
  ];
  const yArray = [
    CoordinatesResources.YCoord100,
    CoordinatesResources.YCoord100,
    CoordinatesResources.YCoord150,
    CoordinatesResources.YCoord200,
    CoordinatesResources.YCoord200,
  ];

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
    await _annotationHelper.moveMouseToXYCoordLeftClick(300, 100);
    await _annotationHelper.moveMouseToXYCoordLeftClick(150, 150);
    await browser.sleep(500);
    await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  it('should verify Annotation Side Panel Properties for Line Highlighter draw with Default Style and Layer', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
    expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon');
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('86.81 ft');
    expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('36.79 ft');
  });
});
