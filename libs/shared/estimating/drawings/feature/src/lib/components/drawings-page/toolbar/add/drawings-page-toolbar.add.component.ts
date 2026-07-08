import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AddDrawingsMode, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoPipe } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { AddDrawingsWithoutConnectComponent } from '../../../add-drawings-without-connect/add-drawings-without-connect.component';
import { AddDrawingsComponent } from '../../../add-drawings/add-drawings.component';
import { DrawingsConvertedProgressComponent } from '../../../drawings-converted-progress/drawings-converted-progress.component';
import { RequestConnectAccessComponent } from '../../../request-connect-access/request-connect-access.component';

@Component({
  selector: 'mep-drawings-page-toolbar-add',
  imports: [
    AddDrawingsComponent,
    AddDrawingsWithoutConnectComponent,
    DrawingsConvertedProgressComponent,
    DxPopupModule,
    RequestConnectAccessComponent,
    TranslocoPipe,
  ],
  template: `
    <section>
      <mep-drawings-converted-progress />

      <!-- file input is always present so that automated tests can upload directly -->
      <input
        #fileInput
        data-test-id="upload-drawing-input"
        type="file"
        accept=".pdf,.png,.tif,.tiff,.jpeg,.jpg"
        multiple
        style="display: none"
        (change)="uploadDrawings($event.target.files!)"
      />

      @if (addDrawingsMode() === AddDrawingsMode.UploadDrawings) {
        <button class="theme-button-primary btn-primary" (click)="fileInput.click()">
          {{ 'drawingsFeature.newDrawingList.uploadDrawing' | transloco }}
        </button>
      } @else {
        <button
          data-test-id="add-drawings-button"
          class="theme-button-primary btn-primary"
          (click)="isAddDrawingsOpen.set(true)"
        >
          {{ 'drawingsFeature.newDrawingList.addDrawings' | transloco }}
        </button>
      }
    </section>

    @if (isAddDrawingsOpen()) {
      @switch (addDrawingsMode()) {
        @case (AddDrawingsMode.AddDrawings) {
          <dx-popup
            id="addDrawingsModalId"
            [visible]="true"
            [width]="'800px'"
            [height]="'auto'"
            [dragEnabled]="false"
            [showCloseButton]="false"
            [hideOnOutsideClick]="false"
            [showTitle]="true"
            [title]="'drawingsFeature.newDrawingList.addDrawingsModalTitle' | transloco"
            (onHidden)="isAddDrawingsOpen.set(false)"
          >
            <mep-add-drawings (close)="isAddDrawingsOpen.set(false)" />
          </dx-popup>
        }

        @case (AddDrawingsMode.AddDrawingsWithoutConnect) {
          <dx-popup
            id="addDrawingsModalId"
            [visible]="true"
            [width]="'824px'"
            [height]="'auto'"
            [dragEnabled]="false"
            [showCloseButton]="true"
            [hideOnOutsideClick]="false"
            [showTitle]="true"
            [title]="'drawingsFeature.newDrawingList.addDrawingsModalTitle' | transloco"
            (onHidden)="isAddDrawingsOpen.set(false)"
          >
            <mep-add-drawings-without-connect (close)="isAddDrawingsOpen.set(false)" />
          </dx-popup>
        }

        @case (AddDrawingsMode.RequestProjectAccess) {
          <dx-popup
            [visible]="true"
            [height]="'auto'"
            [width]="'448px'"
            [dragEnabled]="false"
            [shading]="true"
            [hideOnOutsideClick]="false"
            [showCloseButton]="true"
            [showTitle]="true"
            [title]="'newDrawingList.requestAccess.title' | transloco"
            [wrapperAttr]="{ class: 'request-access-dialog' }"
            (onHidden)="isAddDrawingsOpen.set(false)"
          >
            <mep-request-connect-access (close)="isAddDrawingsOpen.set(false)" />
          </dx-popup>
        }
      }
    }
  `,
  styleUrl: './drawings-page-toolbar.add.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarAddComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly textSearchApiService = inject(TextSearchApiService);

  protected readonly AddDrawingsMode = AddDrawingsMode;

  readonly addDrawingsMode = this.drawingsFacade.addDrawingsMode;

  readonly isAddDrawingsOpen = signal(false);

  uploadDrawings(fileList: FileList) {
    const files = Array.from(fileList).map((file) => {
      return { blob: file, fileName: file.name, connectFileId: null };
    });
    return this.drawingsFacade.uploadDrawings(files, {
      estimateId: this.estimatesApi.selectedEstimateId(),
      autoRenameDrawings: false,
      storeFileTextData: this.textSearchApiService.isTextSearchEnabled(),
    });
  }
}
