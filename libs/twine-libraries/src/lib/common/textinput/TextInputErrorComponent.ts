import { Component, Input, ViewChild, ElementRef } from "@angular/core"
import { TextInputLogic } from "./TextInputLogic"
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent"
import { TranslocoService } from "@ngneat/transloco";

@Component({
  selector: "text-input-error",
  templateUrl: "./TextInputErrorComponent.html",
  styleUrls: [
    "./TextInputErrorComponent.css"
  ]
})
export class TextInputErrorComponent {
  @ViewChild(ErrorMessagesComponent, { static: true }) errorMessagesComponent: ErrorMessagesComponent;
  @ViewChild('bubbleErrorTooltipElement', { static: false }) bubbleErrorTooltipElement: ElementRef;
  @Input() id: string;
  @Input() textInput: TextInputLogic;
  // Use these if input isn't given
  @Input() code: string;
  @Input() args: object | string[];
  @Input() isBubbleErrorToolTip: boolean = false;
  @Input() focused: boolean = false;
  @Input() hoverErrorIcon: boolean = false;

  constructor(private translation: TranslocoService) { }

  get errorMessage(): string {
    let message = "default";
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

    if (this.errorMessageGetter)
      message = this.errorMessageGetter(code, args);
    else // fallback
      message = code + (args ? " " + args.toString() : "");

    return message;
  }

  errorMessageGetter = (code: string, args: object | string[] = []) => {
    let message = this.errorMessagesComponent.get(code, args);
    return message;
  };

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
    }
    else {
      return this.translation.translate(`errorMessages.${code}`);
    }
  }

  private objectToJson(args) {
    if (Array.isArray(args)) {
      let argValue = {};
      let argsArray = args as Array<string>;
      for (let ix = 0; ix < argsArray.length; ix++) {
        argValue = argsArray[ix];
      }
      return argValue;
    }
    return args;
  }

  getErrorTooltipWidth(): number {
    if (this.bubbleErrorTooltipElement && this.bubbleErrorTooltipElement.nativeElement) {
      const bubbleErrorTooltip = (this.bubbleErrorTooltipElement.nativeElement as HTMLElement);

      if (bubbleErrorTooltip) {
        return Math.ceil(bubbleErrorTooltip.clientWidth) / 2;
      }
    }
    return 95;
  }

}
