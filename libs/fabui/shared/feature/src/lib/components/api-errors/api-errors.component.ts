import { CommonModule } from '@angular/common';
import { Component, computed, effect, ElementRef, ViewChild } from '@angular/core';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { NewRelicService } from '@hcworkspace/fabui/shared/util';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
//import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'fabui-api-errors',
  templateUrl: './api-errors.component.html',
  styleUrl: './api-errors.component.scss',
  imports: [CommonModule, TranslocoDirective],
  // providers: [
  //     {
  //         provide: TRANSLOCO_SCOPE,
  //         useFactory: featureScopeFactory,
  //         multi: true,
  //     },
  // ]
})
export class ApiErrorsComponent {
  @ViewChild('dialog', { static: true }) dialogElementRef: ElementRef<HTMLDialogElement> | undefined;

  title = '';
  message = computed<string>(() => {
    const apiErrors = this.sharedDataAccessFacade.apiErrors();
    this.title = apiErrors?.title;
    const errorData = apiErrors?.errors;
    if (errorData) {
      let userMsg = '';

      // Note that FAB-151 is incomplete, and once the API is returning Transloco keys (see FAB-150),
      // we will need to translate them here
      for (const [key, value] of Object.entries(errorData)) {
        const messages = value as string[];
        if (messages.length > 0) {
          const msgDescs = messages.join('<br><br>');
          userMsg += msgDescs;
        }
      }
      const message = this.title + '<br><br>' + userMsg;

      // Try to log to New Relic
      if (
        !NewRelicService.logEvent(
          this.sharedDataAccessFacade.sessionToken,
          'error',
          'ErrorHandlingInterceptorService',
          'intercept',
          message
        )
      ) {
        // Fallback to default logging
        this.logger.error(message);
      }

      return userMsg;
    }
    return null;
  });

  constructor(
    private sharedDataAccessFacade: DataAccessFacade,
    private translocoService: TranslocoService,
    private logger: Logger
  ) {
    effect(() => {
      if (this.message()) {
        this.dialogElementRef?.nativeElement.showModal();
      } else {
        this.dialogElementRef?.nativeElement.close();
      }
    });
  }

  onDialogClick(event: MouseEvent): void {
    // Close dialog when clicking on the backdrop (outside the content)
    const dialogElement = this.dialogElementRef?.nativeElement;
    if (dialogElement && event.target === dialogElement) {
      this.closeDialog();
    }
  }

  closeDialog(): void {
    this.dialogElementRef?.nativeElement.close();

    // Clear API errors to prevent the dialog from reopening immediately
    this.sharedDataAccessFacade.clearApiErrors();
  }
}
