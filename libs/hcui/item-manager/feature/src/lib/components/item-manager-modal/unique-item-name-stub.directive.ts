import {Directive, forwardRef, Input} from '@angular/core';
import {NG_ASYNC_VALIDATORS} from '@angular/forms';

@Directive({
  selector: '[mepUniqueItemName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueItemNameStubDirective),
      multi: true
    }
  ]
})

export class UniqueItemNameStubDirective {
  @Input('mepUniqueItemName') originalName;
  @Input('sourceListToCompare') sourceList$;
}
