import { Component, Input, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TextInputLogic } from '../logic/text-input-logic';

@Component({
  selector: 'text-input-error',
  templateUrl: './textinput-error.component.html',
  styleUrls: ['./textinput-error.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [],
})
export class TextInputErrorComponent {
  @ViewChild('bubbleErrorTooltipElement') bubbleErrorTooltipElement: ElementRef;
  @Input() id: string;
  @Input() textInput: TextInputLogic;
  // Use these if input isn't given
  @Input() code: string;
  @Input() args: object | string[];
  @Input() isBubbleErrorToolTip = false;
  @Input() focused = false;
  @Input() hoverErrorIcon = false;
  @Input() leftPosition: string;
  @Input() topPosition: string;

  constructor(private translation: TranslocoService) {}

  get translationErrorMessage(): string {
    let code: string;
    let args: object | string[];

    if (this.textInput !== undefined) {
      code = this.textInput.errorCode;
      if (code) {
        args = this.textInput.errorArgs;
      }
    } else {
      code = this.code;
      if (code) {
        args = this.args;
      }
    }

    if (args) {
      return this.translation.translate(`errorMessages.${code}`, this.objectToJson(args));
    } else {
      return this.translation.translate(`errorMessages.${code}`);
    }
  }

  private objectToJson(args) {
    if (Array.isArray(args)) {
      let argValue = {};
      const argsArray = args as Array<string>;
      for (let ix = 0; ix < argsArray.length; ix++) {
        argValue = argsArray[ix];
      }
      return argValue;
    }
    return args;
  }

  getErrorTooltipWidth(): number {
    if (this.bubbleErrorTooltipElement && this.bubbleErrorTooltipElement.nativeElement) {
      const bubbleErrorTooltip = this.bubbleErrorTooltipElement.nativeElement as HTMLElement;

      if (bubbleErrorTooltip) {
        return Math.ceil(bubbleErrorTooltip.clientWidth / 2);
      }
    }
    return 95;
  }
}
