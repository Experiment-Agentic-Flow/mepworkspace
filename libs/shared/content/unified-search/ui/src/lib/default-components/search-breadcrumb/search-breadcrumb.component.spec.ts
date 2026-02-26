import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormsModule } from '@angular/forms';
import { SearchBreadcrumbComponent } from './search-breadcrumb.component';
import { MockComponent } from 'ng-mocks';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

describe('SearchBreadcrumbComponent', () => {
  let component: SearchBreadcrumbComponent;
  let fixture: ComponentFixture<SearchBreadcrumbComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      declarations: [SearchBreadcrumbComponent, MockComponent(MepBreadcrumbComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, FormsModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchBreadcrumbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selected breadcrumb', () => {
    jest.spyOn(component.itemSelected, 'emit');
    component.onItemSelected(0);
    fixture.detectChanges();
    expect(component.itemSelected.emit).toHaveBeenCalled();
  });
});
