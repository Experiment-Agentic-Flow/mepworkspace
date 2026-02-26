import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SvgIconComponent } from 'angular-svg-icon';
import { MockComponent } from 'ng-mocks';
import { AIDetectionsCellTemplateComponent } from './ai-detections-cell-template.component';

describe('AIDetectionsCellTemplateComponent', () => {
  let component: AIDetectionsCellTemplateComponent;
  let fixture: ComponentFixture<AIDetectionsCellTemplateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],

      declarations: [AIDetectionsCellTemplateComponent, DxTemplateTestDoubleDirective, MockComponent(SvgIconComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AIDetectionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
