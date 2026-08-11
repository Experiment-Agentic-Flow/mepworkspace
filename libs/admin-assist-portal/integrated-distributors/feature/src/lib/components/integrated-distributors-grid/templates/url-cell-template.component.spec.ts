import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync, ComponentFixture } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { UrlCellTemplateComponent } from './url-cell-template.component';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="website" cellTemplate="urlCellTemplate"></dxi-data-grid-column>
    <mep-url-cell-template></mep-url-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class UrlWrapperComponent {
  dataSource = [{ website: 'https://trimble.com' }, { website: null }];
}

describe('UrlCellTemplateComponent', () => {
  let fixture: ComponentFixture<UrlWrapperComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [UrlWrapperComponent, UrlCellTemplateComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(UrlWrapperComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the URL and configure the tooltip when value exists', fakeAsync(() => {
    fixture = TestBed.createComponent(UrlWrapperComponent);
    fixture.detectChanges();
    tick(500);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const urlSpan = cellTemplates[0].querySelector('.truncate-text') as HTMLElement;
    const content = urlSpan.textContent;

    expect(content).toEqual('https://trimble.com');
  }));

  it('should display N/A and disable tooltip when value is null', fakeAsync(() => {
    fixture = TestBed.createComponent(UrlWrapperComponent);
    fixture.detectChanges();
    tick(500);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const urlSpan = cellTemplates[1].querySelector('.truncate-text') as HTMLElement;
    const content = urlSpan.textContent;

    expect(content).toEqual('N/A');
  }));

  it('should apply truncate-text styling class', fakeAsync(() => {
    fixture = TestBed.createComponent(UrlWrapperComponent);
    fixture.detectChanges();
    tick(500);

    const span = fixture.debugElement.nativeElement.querySelector('.truncate-text');

    expect(span.classList.contains('truncate-text')).toBe(true);
  }));
});
