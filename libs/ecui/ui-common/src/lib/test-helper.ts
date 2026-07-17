import { DebugElement, DebugNode } from '@angular/core';

export class TestHelper {
  constructor(private readonly debugElement: DebugElement) {}

  static findElement(debugElement: DebugElement, func: (nl: HTMLElement) => boolean): any {
    for (let i = 0; i < debugElement.childNodes.length; i++) {
      const node = debugElement.childNodes[i] as DebugNode;
      const nl = node.nativeNode as HTMLElement;

      //console.log(`node ${i} native: id=${node.nativeNode.id}, name=${node.nativeNode.name}, css=${nl.className}`);
      if (func(nl)) {
        return nl;
      }

      if (node.constructor === DebugElement) {
        const de = node as DebugElement;
        const ret = TestHelper.findElement(de, func);
        if (ret) {
          return ret as HTMLElement;
        }
      }
    }
    return null;
  }

  // E.g. hex=#E2E2E7
  static hexToRgb(hex: string) {
    const match = hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
    if (!match) {
      throw new Error(`Invalid hex color: ${hex}`);
    }
    // match=['#E2E2E7', 'E2', 'E2', 'E7']
    return `rgb(${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)})`;
  }

  // return an array of ids that DON'T exist, so you expect(testhelper.mustHaveIds(idsarray)).toEqual([])) and you'll get good error message from jest/jasmine
  mustHaveIds(ids: string[]): string[] {
    const result: string[] = [];
    ids.forEach((id) => {
      const res = TestHelper.findElement(this.debugElement, (nl) => nl.id === id) as HTMLElement;
      if (!res || res.hidden) {
        result.push(id);
      }
    });

    return result;
  }

  // return an array of ids that DO exist, so you expect(testhelper.cantHaveIds(idsarray)).toEqual([])) and you'll get good error message from jest/jasmine
  cantHaveIds(ids: string[]): string[] {
    const result: string[] = [];
    ids.forEach((id) => {
      const res = TestHelper.findElement(this.debugElement, (nl) => nl.id === id) as HTMLElement;
      if (res) {
        result.push(id);
      }
    });

    return result;
  }

  getElementById(id: string) {
    return TestHelper.findElement(this.debugElement, (nl) => nl.id === id) as HTMLElement;
  }

  getById<T extends HTMLElement>(id: string) {
    return TestHelper.findElement(this.debugElement, (nl) => nl.id === id) as T;
  }

  getByClassName<T extends HTMLElement>(clsName: string) {
    // Angular may put in extra in class name
    return TestHelper.findElement(this.debugElement, (nl) =>
      nl.className ? nl.className.indexOf(clsName) > -1 : false
    ) as T;
  }
}

export function createKeyboardEvent(
  key: string,
  ctrlKey: boolean = false,
  shiftKey: boolean = false,
  altKey: boolean = false
) {
  return {
    key: key,
    ctrlKey: ctrlKey,
    shiftKey: shiftKey,
    altKey: altKey,
    preventDefault: () => {},
    stopPropagation: () => {},
  } as KeyboardEvent;
}
