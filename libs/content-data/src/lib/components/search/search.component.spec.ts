import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { SearchComponent } from './search.component';
import { TicksheetService } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;

  const ticksheetService: TicksheetService = <any>{
    get onItemToSearch() {
      return of();
    },
    searchBuildingData() {
      return of();
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
      declarations: [SearchComponent],
      providers: [{ provide: TicksheetService, useFactory: () => ticksheetService }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set showSearchResults', () => {
    component.onSearch();
    expect(component.showSearchResults).toBe(true);
  });

  it('should reset form', () => {
    component.searchForm = <any>{
      instance: {
        resetValues() {},
        validate() {
          return { isValid: true };
        }
      }
    };
    const spy = spyOn(component.searchForm.instance, 'resetValues');
    component.resetForm();
    expect(spy).toHaveBeenCalled();
  });
});
