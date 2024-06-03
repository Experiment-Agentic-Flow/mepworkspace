import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockModule } from 'ng-mocks';
import { AIDetectionCellTemplateComponent } from './ai-detection-cell-template.component';

describe('AIDetectionCellTemplateComponent', () => {
  let component: AIDetectionCellTemplateComponent;
  let fixture: ComponentFixture<AIDetectionCellTemplateComponent>;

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

        MockModule(AngularSvgIconModule.forRoot()),
      ],

      declarations: [AIDetectionCellTemplateComponent, DxTemplateTestDoubleDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(AIDetectionCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
