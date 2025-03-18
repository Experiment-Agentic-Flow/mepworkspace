import { CommonModule } from '@angular/common';
import { Component, effect } from '@angular/core';
import { AutocountFacade, SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { TranslocoDirective } from '@ngneat/transloco';
import { AutocountImageService } from '../../application-services/autocount-image.service';

@Component({
  selector: 'mep-ai-symbol-request',
  standalone: true,
  imports: [CommonModule, TranslocoDirective, SharedAutocountDataAccessModule],
  templateUrl: './ai-symbol-request.component.html',
  styleUrl: './ai-symbol-request.component.scss',
})
export class AiSymbolRequestComponent {
  imgDataURL: string;

  constructor(
    private autocountFacade: AutocountFacade,
    private autocountImageService: AutocountImageService,
    private drawingsApi: DrawingsApi
  ) {
    effect(async () => {
      const context = this.autocountFacade.activeContext();

      if (context?.type === AutocountContextType.DefiningAISymbolRequest) {
        const drawing = this.drawingsApi.selectedDrawing();
        const imageDataUrls = await this.autocountImageService.getCroppedImageDataURLs(
          [context.area],
          drawing.pngPath,
          0,
          drawing.rotation
        );
        this.imgDataURL = imageDataUrls[0];
      }
    });
  }

  cancel() {
    this.reset();
  }

  submit() {
    this.reset();
  }

  private reset() {
    this.imgDataURL = undefined;
    this.autocountFacade.closeContext();
  }
}
