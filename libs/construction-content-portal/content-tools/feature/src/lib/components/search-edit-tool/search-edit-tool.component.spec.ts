import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SearchEditToolComponent } from './search-edit-tool.component';
import { ContentToolsFacade } from '@hcworkspace/construction-content-portal/content-tools/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { SearchEditComponent } from '../search-edit/search-edit.component';

describe('SearchEditToolComponent', () => {
  let component: SearchEditToolComponent;
  let fixture: ComponentFixture<SearchEditToolComponent>;

  beforeEach(waitForAsync(() => {
    const contentToolsFacadeStub = MockService(ContentToolsFacade, {
      rowClicked:()=> {},
      isRowClicked$: of({
        flag: false,
        productName: ""
      })
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [SearchEditToolComponent, MockComponent(ContentSearchComponent), MockComponent(SearchEditComponent)],
      providers: [
        { provide: ContentToolsFacade, useFactory: () => contentToolsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(SearchEditToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should get the class name', () => {
    const status: any = [
      {
        flag: false,
        expected: "dispaly-block"
      },
      {
        flag: true,
        expected: "dispaly-none"
      }
    ]
    status.forEach((data) => {
      it('should get the class name grid', () => {
        component.displayEdit = data.flag;
        spyOn(component, 'getDisplayClass').and.callThrough();
        const result = component.getDisplayClass();
        expect(result).toEqual(data.expected);
      });
    });
  });

  describe('should get the class name', () => {
    const status: any = [
      {
        flag: true,
        expected: "dispaly-block"
      },
      {
        flag: false,
        expected: "dispaly-none"
      }
    ]
    status.forEach((data) => {
      it('should get the class name edit', () => {
        component.displayEdit = data.flag;
        spyOn(component, 'getDisplayEditClass').and.callThrough();
        const result = component.getDisplayEditClass();
        expect(result).toEqual(data.expected);
      });
    });
  });
});
