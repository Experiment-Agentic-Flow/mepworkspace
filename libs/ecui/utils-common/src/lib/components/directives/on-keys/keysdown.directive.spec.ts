import { ElementRef } from '@angular/core';
import { KeysDownDirective } from './keysdown.directive';

describe('KeysDownDirective', () => {
  it('should create an instance', () => {
    const eleRef: ElementRef = { nativeElement: { click: () => { } } as HTMLElement };
    const subject = new KeysDownDirective(eleRef);

    subject.keys = "Enter";
    const event = new KeyboardEvent("keydown", { key: "Enter", ctrlKey: false, altKey: false, shiftKey: false});
    subject.onKeyDown(event);

    const event1 = new KeyboardEvent("keydown", { key: "Shift", ctrlKey: false, altKey: false, shiftKey: false});
    subject.onKeyDown(event1);
    expect(subject).toBeTruthy();
  });
});
