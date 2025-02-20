import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TemplateOptionsComponent } from "./template-options.component";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { MockModule } from "ng-mocks";
import { DxMenuModule } from "devextreme-angular";

describe(TemplateOptionsComponent.name, () => {
  let component: TemplateOptionsComponent;
  let fixture: ComponentFixture<TemplateOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TemplateOptionsComponent
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxMenuModule),
      ],
      providers: [ ],
      schemas: [],
    }).compileComponents();

    fixture = TestBed.createComponent(TemplateOptionsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
