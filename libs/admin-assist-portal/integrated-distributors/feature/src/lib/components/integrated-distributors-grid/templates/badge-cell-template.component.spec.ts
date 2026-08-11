import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Directive,
  Input,
  NO_ERRORS_SCHEMA,
  TemplateRef,
  ViewContainerRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { BadgeCellTemplateComponent } from './badge-cell-template.component';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

@Directive({
  selector: '[transloco]',
  standalone: false,
})
class MockTranslocoDirective {
  @Input('translocoRead') read: string;
  t = (key: string) => key;
  constructor(
    public templateRef: TemplateRef<any>,
    public vcr: ViewContainerRef
  ) {}

  ngOnInit() {
    this.vcr.createEmbeddedView(this.templateRef, { $implicit: this.t });
  }
}

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="isIntegrated" cellTemplate="badgeCellTemplate"></dxi-data-grid-column>
    <mep-badge-cell-template></mep-badge-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BadgeWrapperComponent {
  dataSource = [{ isIntegrated: true }, { isIntegrated: false }, { isIntegrated: null }];
}

describe('BadgeCellTemplate', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [BadgeWrapperComponent, BadgeCellTemplateComponent, MockTranslocoDirective],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: TranslocoService,
          useValue: { translate: (key: string) => key, selectTranslation: () => of({}) },
        },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(BadgeWrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for the badge cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(BadgeWrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const firstCell = cellTemplates[0] as HTMLDivElement;

    expect(firstCell.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(firstCell.attributes.getNamedItem('data-test-field').value).toEqual('isIntegrated');
  }));

  it('should display a success badge with check icon when value is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(BadgeWrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const successBadge = cellTemplates[0].querySelector('modus-wc-badge') as any;
    const icon = successBadge.querySelector('modus-wc-icon') as any;

    expect(successBadge.color).toEqual('success');
    expect(successBadge.getAttribute('custom-class')).toEqual('mep-green-badge');
    expect(icon.name).toEqual('check');
  }));

  it('should display a danger badge with close icon when value is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(BadgeWrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const dangerBadge = cellTemplates[1].querySelector('modus-wc-badge') as any;
    const icon = dangerBadge.querySelector('modus-wc-icon') as any;

    expect(dangerBadge.color).toEqual('danger');
    expect(dangerBadge.getAttribute('custom-class')).toEqual('mep-red-badge');
    expect(icon.name).toEqual('close');
  }));

  it('should not render a badge when value is null', fakeAsync(() => {
    const fixture = TestBed.createComponent(BadgeWrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const nullCell = cellTemplates[2];
    const badge = nullCell.querySelector('modus-wc-badge');

    expect(badge).toBeNull();
  }));
});
