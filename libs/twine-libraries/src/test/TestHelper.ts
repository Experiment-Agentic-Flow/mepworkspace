import { Component, Input } from "@angular/core"
import { DebugElement, DebugNode } from "@angular/core"

// Or use TS extension methods
export class TestHelper {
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
                if (ret)
                    return ret as HTMLElement;
            }
        }
        return null;
    }

    constructor(private readonly debugElement: DebugElement) { }

    // Must have visible elements by IDs
    mustHaveIds(ids: string[]) {
        ids.forEach(id => {
            var res = TestHelper.findElement(this.debugElement, nl => nl.id === id) as HTMLElement;
            expect(res).toBeTruthy(`Id element ${id} not found`);
            if (res)
                expect(res.hidden).toBeFalsy(`Id element ${id} not visible`);
        });
    }

    cantHaveIds(ids: string[]) {
        ids.forEach(id => {
            var res = TestHelper.findElement(this.debugElement, nl => nl.id === id) as HTMLElement;
            expect(res).toBeNull(`Id element ${id} not null`);
        });
    }
    
    getElementById(id: string) {
        return TestHelper.findElement(this.debugElement, nl => nl.id === id) as HTMLElement;
    }

    getById<T extends HTMLElement>(id: string) {
        return TestHelper.findElement(this.debugElement, nl => nl.id === id) as T;
    }

    getByClassName<T extends HTMLElement>(clsName: string) {
        // Angular may put in extra in class name
        return TestHelper.findElement(this.debugElement,
            nl => nl.className ? nl.className.indexOf(clsName) > -1 : false) as T;
    }

    testByClassName<T extends HTMLElement>(clsName: string) {
        const el = this.getByClassName<T>(clsName);
        expect(el).toBeTruthy(`Class element '${clsName}' not found`);
        expect(el.hidden).toBeFalsy(`Class element '${clsName}' not visible`);
        return el;
    }

    // E.g. hex=#E2E2E7
    static hexToRgb(hex: string) {
        var m = Object.throwIfUndefined(hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i));
        // m=['#E2E2E7', 'E2', 'E2', 'E7']
        return `rgb(${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)})`
    }
}

// Work around for "Error retrieving icon..."
// https://stackoverflow.com/questions/55472255/how-do-i-add-svg-files-via-maticonregistry-in-unit-tests
@Component({
    selector: 'mat-icon',
    template: '<span></span>'
  })
export class MockMatIconComponent {
    @Input() svgIcon: any;
    @Input() fontSet: any;
    @Input() fontIcon: any;
  }