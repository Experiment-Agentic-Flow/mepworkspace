import { Component, effect } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { ImageService, ImageToSvgConverter } from '@hcworkspace/shared/utilities/image';

@Component({
  selector: 'mep-symbol-point-create',
  templateUrl: './symbol-point-create.component.html',
  styleUrls: ['./symbol-point-create.component.scss'],
})
export class SymbolPointCreateComponent {
  svgSymbolContent: string;
  SymbolPointContextType = SymbolPointContextType;
  symbolPointContext = this.symbolPointsFacade.activeContext;
  allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;

  symbolPointCreateForm: FormGroup;
  submitted = false;

  constructor(
    private imageService: ImageService,
    private imageToSvgConverter: ImageToSvgConverter,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    effect(async () => {
      this.svgSymbolContent = undefined;
      this.submitted = false;
      this.symbolPointCreateForm.reset();

      const context = this.symbolPointContext();
      if (context.type === SymbolPointContextType.defining) {
        const areaForCropping = {
          width: context.area.patternWidth,
          height: context.area.patternHeight,
          x: context.area.patternX,
          y: context.area.patternY,
        };

        const imageData = await this.imageService.getCroppedImageData(areaForCropping, context.sourcePngUrl, 0, 0);
        const svgImage = await this.imageToSvgConverter.imageDataToSvg(imageData);
        this.svgSymbolContent = svgImage;
      }
    });

    this.setupSymbolPointsForm();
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
