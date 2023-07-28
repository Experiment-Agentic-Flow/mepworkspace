import { Directive, TemplateRef } from "@angular/core";

@Directive({
  selector: '[renameDrawingMenuDropdown]'
})
export class RenameDrawingMenuDirective {
  constructor(public templateRef: TemplateRef<any>) {}
}