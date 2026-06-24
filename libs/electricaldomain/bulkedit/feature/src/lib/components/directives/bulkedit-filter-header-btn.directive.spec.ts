import { Component, ElementRef, ViewChild, NgZone } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkEditFilterHeaderBtnDirective } from './bulkedit-filter-header-btn.directive';

@Component({
  standalone: true,
  imports: [BulkEditFilterHeaderBtnDirective],
  template: '<div #gridHost bulkeditFilterHeaderBtn></div>',
})
class TestHostComponent {
  @ViewChild(BulkEditFilterHeaderBtnDirective, { static: true })
  directive!: BulkEditFilterHeaderBtnDirective;

  @ViewChild('gridHost', { static: true })
  gridHost!: ElementRef<HTMLElement>;
}

describe('BulkEditFilterHeaderBtnDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function buildGridDom(filterRowCells: string): HTMLElement {
    const gridElement = host.gridHost.nativeElement;
    gridElement.innerHTML = `
      <table>
        <tr class="dx-header-row">
          <td aria-colindex="1"><span class="dx-header-filter"></span></td>
          <td aria-colindex="2"><span class="dx-header-filter"></span></td>
          <td aria-colindex="3"><span class="dx-header-filter"></span></td>
        </tr>
        <tr class="dx-datagrid-filter-row">
          ${filterRowCells}
        </tr>
      </table>
    `;
    return gridElement;
  }

  describe('sync() - Button Creation', () => {
    it('should create trigger buttons only for valid filter row cells', () => {
      const gridElement = buildGridDom(`
        <td aria-colindex="1"></td>
        <td class="dx-command-select" aria-colindex="2"></td>
        <td class="dx-datagrid-group-space" aria-colindex="3"></td>
      `);

      host.directive.sync(gridElement);

      expect(gridElement.querySelectorAll('.bulkedit-filter-header-btn')).toHaveLength(1);
    });

    it('should create buttons even when aria-colindex is missing', () => {
      const gridElement = buildGridDom(`
        <td></td>
        <td></td>
        <td></td>
      `);

      host.directive.sync(gridElement);

      expect(gridElement.querySelectorAll('.bulkedit-filter-header-btn')).toHaveLength(3);
    });

    it('should not create duplicate buttons on repeated sync', () => {
      const gridElement = buildGridDom('<td aria-colindex="1"></td>');

      host.directive.sync(gridElement);
      host.directive.sync(gridElement);

      expect(gridElement.querySelectorAll('.bulkedit-filter-header-btn')).toHaveLength(1);
    });
  });

  describe('sync() - Event Handling', () => {
    it('should open corresponding header filter when trigger is clicked', () => {
      const gridElement = buildGridDom('<td aria-colindex="1"></td>');
      const headerFilter = gridElement.querySelector(
        '.dx-header-row td[aria-colindex="1"] .dx-header-filter'
      ) as HTMLElement;
      const dispatchSpy = jest.spyOn(headerFilter, 'dispatchEvent');

      host.directive.sync(gridElement);

      const trigger = gridElement.querySelector('.bulkedit-filter-header-btn') as HTMLElement;
      trigger.click();

      expect(dispatchSpy).toHaveBeenCalledWith(expect.any(MouseEvent));
    });

    it('should trigger correct header filter for multi-column grid', () => {
      const gridElement = buildGridDom(`
        <td aria-colindex="1"></td>
        <td aria-colindex="2"></td>
        <td aria-colindex="3"></td>
      `);

      const headerFilter2 = gridElement.querySelector(
        '.dx-header-row td[aria-colindex="2"] .dx-header-filter'
      ) as HTMLElement;
      const dispatchSpy = jest.spyOn(headerFilter2, 'dispatchEvent');

      host.directive.sync(gridElement);

      const triggers = gridElement.querySelectorAll('.bulkedit-filter-header-btn');
      (triggers[1] as HTMLElement).click();

      expect(dispatchSpy).toHaveBeenCalled();
    });

    it('should target the matching header filter in the same table section', () => {
      const gridElement = host.gridHost.nativeElement;
      gridElement.innerHTML = `
        <table data-section="left">
          <tr class="dx-header-row">
            <td><span class="dx-header-filter" data-filter="left-1"></span></td>
          </tr>
          <tr class="dx-datagrid-filter-row">
            <td></td>
          </tr>
        </table>
        <table data-section="right">
          <tr class="dx-header-row">
            <td><span class="dx-header-filter" data-filter="right-1"></span></td>
          </tr>
          <tr class="dx-datagrid-filter-row">
            <td></td>
          </tr>
        </table>
      `;

      const leftHeaderFilter = gridElement.querySelector('[data-filter="left-1"]') as HTMLElement;
      const rightHeaderFilter = gridElement.querySelector('[data-filter="right-1"]') as HTMLElement;
      const leftDispatchSpy = jest.spyOn(leftHeaderFilter, 'dispatchEvent');
      const rightDispatchSpy = jest.spyOn(rightHeaderFilter, 'dispatchEvent');

      host.directive.sync(gridElement);

      const triggers = gridElement.querySelectorAll('.bulkedit-filter-header-btn');
      (triggers[1] as HTMLElement).click();

      expect(rightDispatchSpy).toHaveBeenCalledWith(expect.any(MouseEvent));
      expect(leftDispatchSpy).not.toHaveBeenCalled();
    });
  });

  describe('sync() - Stale Button Removal', () => {
    it('should remove buttons when filter cells are replaced', () => {
      const gridElement = buildGridDom('<td aria-colindex="1"></td>');
      host.directive.sync(gridElement);
      expect(gridElement.querySelectorAll('.bulkedit-filter-header-btn')).toHaveLength(1);

      gridElement.innerHTML = `
        <table>
          <tr class="dx-header-row">
            <td aria-colindex="1"><span class="dx-header-filter"></span></td>
          </tr>
          <tr class="dx-datagrid-filter-row"></tr>
        </table>
      `;

      host.directive.sync(gridElement);
      expect(gridElement.querySelectorAll('.bulkedit-filter-header-btn')).toHaveLength(0);
    });
  });

  describe('cleanup() - Listener Deregistration', () => {
    it('should remove event listeners when cleanup is called', () => {
      const gridElement = buildGridDom('<td aria-colindex="1"></td>');
      host.directive.sync(gridElement);

      const trigger = gridElement.querySelector('.bulkedit-filter-header-btn') as HTMLElement;
      const removeSpy = jest.spyOn(trigger, 'removeEventListener');

      host.directive.cleanup();

      expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function));
    });

    it('should remove trigger elements from DOM when cleanup is called', () => {
      const gridElement = buildGridDom('<td aria-colindex="1"></td>');
      host.directive.sync(gridElement);

      host.directive.cleanup();

      expect(gridElement.querySelectorAll('.bulkedit-filter-header-btn')).toHaveLength(0);
    });
  });

  describe('ngOnDestroy - Lifecycle Cleanup', () => {
    it('should call cleanup on component destruction', () => {
      const gridElement = buildGridDom('<td aria-colindex="1"></td>');
      host.directive.sync(gridElement);

      const cleanupSpy = jest.spyOn(host.directive, 'cleanup');

      fixture.destroy();

      expect(cleanupSpy).toHaveBeenCalled();
    });
  });

  describe('NgZone Integration', () => {
    it('should run sync outside Angular zone for performance', () => {
      const gridElement = buildGridDom('<td aria-colindex="1"></td>');
      const ngZone = TestBed.inject(NgZone);
      const runOutsideSpy = jest.spyOn(ngZone, 'runOutsideAngular');

      host.directive.sync(gridElement);

      expect(runOutsideSpy).toHaveBeenCalled();
    });
  });
});
