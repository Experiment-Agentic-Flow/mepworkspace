import { Component, effect, signal, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { PATTERN_IMAGE_DPI, PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { ImageService, ImageToSvgConverter } from '@hcworkspace/shared/utilities/image';
import { PdfLoader, PdfRenderer } from '@hcworkspace/shared/utilities/pdf';

@Component({
  selector: 'mep-symbol-point-create',
  templateUrl: './symbol-point-create.component.html',
  styleUrls: ['./symbol-point-create.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SymbolPointCreateComponent {
  svgSymbolContent: string;
  SymbolPointContextType = SymbolPointContextType;
  symbolPointContext = this.symbolPointsFacade.activeContext;
  allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;

  symbolPointCreateForm: FormGroup;
  submitted = false;

  isLoading = signal(true);

  constructor(
    private imageService: ImageService,
    private imageToSvgConverter: ImageToSvgConverter,
    private pdfLoader: PdfLoader,
    private pdfRenderer: PdfRenderer,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    effect(async () => {
      this.svgSymbolContent = undefined;
      this.submitted = false;
      this.symbolPointCreateForm.reset();
      this.isLoading.set(true);

      const context = this.symbolPointContext();
      if (context.type === SymbolPointContextType.defining) {
        const imageData =
          context.sourcePdfUrl && this.pdfLoader.isSupported
            ? await this.getImageDataFromPdf(context.sourcePdfUrl, context.area)
            : await this.getImageDataFromPng(context.sourcePngUrl, context.area);
        const svgImage = await this.imageToSvgConverter.imageDataToSvg(imageData);
        this.svgSymbolContent = svgImage;
        this.isLoading.set(false);
      }
    });

    this.setupSymbolPointsForm();
  }

  private async getImageDataFromPdf(pdfUrl: string, area: PatternSearchArea): Promise<ImageData> {
    const size = Math.max(area.patternWidth, area.patternHeight);
    const scale = 300 / size; // target scale to look good at 300x300
    const canvas = await this.pdfRenderer.renderPdfToCanvas(pdfUrl, PATTERN_IMAGE_DPI, {
      scale,
      left: (area.patternX - area.patternWidth / 2) * scale,
      top: (area.patternY + area.patternHeight / 2) * scale,
      width: area.patternWidth * scale,
      height: area.patternHeight * scale,
      origin: 'bottom-left',
      xOrientation: 'left-to-right',
      yOrientation: 'bottom-to-top',
    });

    const imageData = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    return imageData;
  }

  private async getImageDataFromPng(pngUrl: string, area: PatternSearchArea): Promise<ImageData> {
    const imageData = await this.imageService.getCroppedImageData(
      {
        width: area.patternWidth,
        height: area.patternHeight,
        x: area.patternX,
        y: area.patternY,
      },
      pngUrl
    );
    return imageData;
  }

  setupSymbolPointsForm() {
    this.symbolPointCreateForm = new FormGroup({
      symbolName: new FormControl('', Validators.required),
    });
  }

  onCreateSymbolPoint() {
    this.submitted = true;

    if (this.symbolPointCreateForm.invalid || !this.svgSymbolContent) {
      return;
    }

    this.symbolPointsFacade.createCompanySymbolPoint(
      this.symbolPointCreateForm.value.symbolName,
      this.svgSymbolContent
    );
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.none });
  }

  cancel() {
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.none });
  }

  editSelection() {
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.drawing });
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.symbolPointCreateForm.controls;
  }
}
