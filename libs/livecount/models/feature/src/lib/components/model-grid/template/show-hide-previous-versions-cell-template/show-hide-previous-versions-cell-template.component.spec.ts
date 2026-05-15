import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { ShowHidePreviousVersionsCellTemplateComponent } from './show-hide-previous-versions-cell-template.component';

describe('ShowHidePreviousVersionsCellTemplateComponent', () => {
  let component: ShowHidePreviousVersionsCellTemplateComponent;
  let fixture: ComponentFixture<ShowHidePreviousVersionsCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({cls
      imports: [
        ShowHidePreviousVersionsCellTemplateComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    })
      .overrideComponent(ShowHidePreviousVersionsCellTemplateComponent, {
        set: { imports: [MockModule(DxTemplateModule), TranslocoModule] },
      })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShowHidePreviousVersionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
