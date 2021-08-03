import { async, ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule } from '@angular/forms';
import { SearchBreadcrumbComponent } from './search-breadcrumb.component';
import { MockComponent } from 'ng-mocks';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/ui';

describe('SearchBreadcrumbComponent', () => {
  let component: SearchBreadcrumbComponent;
  let fixture: ComponentFixture<SearchBreadcrumbComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SearchBreadcrumbComponent, MockComponent(NavigationBreadcrumbsComponent)],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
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
    spyOn(component.itemSelected, 'emit');
    component.onItemSelected(0);
    fixture.detectChanges();
    expect(component.itemSelected.emit).toHaveBeenCalled();
  });
});
