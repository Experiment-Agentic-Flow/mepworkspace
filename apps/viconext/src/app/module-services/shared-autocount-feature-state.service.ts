import { Injectable } from '@angular/core';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation } from '@hcworkspace/shared/estimating/annotations/model';
import { StateService } from '@hcworkspace/shared/estimating/autocount/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedAutocountFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  activeDrawing$: Observable<Drawing>;
  allDrawings$: Observable<Drawing[]>;
  allWorkspacesByEstimateId$: Observable<Annotation[]>;
  isIndustrySelectionEnabled$: Observable<boolean>;

  constructor(
    drawingsFacade: DrawingsFacade,
    estimatesFacade: EstimatesFacade,
    private annotationsService: AnnotationsService,
    private licenseFacade: LicenseFacade,
  ) {
    super();

    this.activeDrawing$ = of(this.loadDrawing());
    this.allDrawings$ = of(this.loadDrawings());
    this.selectedEstimateId$ = of("676f2833-434f-49f4-81d9-3537c34a69e5");
    this.isIndustrySelectionEnabled$ = of(false);
  }

  getWorkspacesByEstimateId(estimateId: string) {
    return this.annotationsService.getWorkspacesByEstimateId(estimateId);
  }
  private loadDrawing(): Drawing{
    let drawing:Drawing =  {
      "id": "5802c243-ecc3-4706-a0a0-74c26289364d",
      "userId": "3dbf7b6e-d412-4741-9bf3-a19c55d48ac9",
      "name": "AutoCountDrawingPage1",
      "originalFileName": "AutoCountDrawingPage1",
      "imagePath": null,
      "pngPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022.png",
      "pdfPath": null,
      "thumbnailPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
      "estimateId": "676f2833-434f-49f4-81d9-3537c34a69e5",
      "scaleId": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
      "scale": {
        "id": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
        "identifier": null,
        "name": "1\"=1'",
        "screenLength": 1,
        "screenUnitType": "Imperial_Inches",
        "screenUoM": {
          "id": "5786b056abcf3357ba547080",
          "name": "Inches",
          "abbreviation": "In",
          "isMetric": false
        },
        "drawingLength": 1,
        "drawingUnitType": "Imperial_Feet",
        "drawingUoM": {
          "id": "57868145abcf3357ba547073",
          "name": "Feet",
          "abbreviation": "ft",
          "isMetric": false
        },
        "scaleType": 1,
        // "order": 12,
        "createdOn": new Date(),
        "createdBy": null
      },
      "rotation": 0,
      "pageNumber": 0,
      "order": 0,
      "status": 0,
      "createdDate": "2023-05-24T11:01:13.573Z",
      "transformMatrix": null,
      "legend": {
        "position": null,
        "active": false,
        "sortItem": null
      },
      // "isMigratedContent": false,
      "isDigitalDrawing": true,
      drawingStatus: '',
      isConverting: false,
      isNoDrawing: false,
      hasAnnotations: false
    }
      return drawing;
    }
    private loadDrawings(): Drawing[]{
      let drawing:Drawing[] = [ {
        "id": "5802c243-ecc3-4706-a0a0-74c26289364d",
        "userId": "3dbf7b6e-d412-4741-9bf3-a19c55d48ac9",
        "name": "AutoCountDrawingPage1",
        "originalFileName": "AutoCountDrawingPage1",
        "imagePath": null,
        "pngPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022.png",
        "pdfPath": null,
        "thumbnailPath": "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
        "estimateId": "676f2833-434f-49f4-81d9-3537c34a69e5",
        "scaleId": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
        "scale": {
          "id": "73e57842-8fb9-47a1-ae76-4b201d462d7f",
          "identifier": null,
          "name": "1\"=1'",
          "screenLength": 1,
          "screenUnitType": "Imperial_Inches",
          "screenUoM": {
            "id": "5786b056abcf3357ba547080",
            "name": "Inches",
            "abbreviation": "In",
            "isMetric": false
          },
          "drawingLength": 1,
          "drawingUnitType": "Imperial_Feet",
          "drawingUoM": {
            "id": "57868145abcf3357ba547073",
            "name": "Feet",
            "abbreviation": "ft",
            "isMetric": false
          },
          "scaleType": 1,
          // "order": 12,
          "createdOn": new Date(),
          "createdBy": null
        },
        "rotation": 0,
        "pageNumber": 0,
        "order": 0,
        "status": 0,
        "createdDate": "2023-05-24T11:01:13.573Z",
        "transformMatrix": null,
        "legend": {
          "position": null,
          "active": false,
          "sortItem": null
        },
        // "isMigratedContent": false,
        "isDigitalDrawing": true,
        drawingStatus: '',
        isConverting: false,
        isNoDrawing: false,
        hasAnnotations: false
      }
    ]
        return drawing;
      }
}
