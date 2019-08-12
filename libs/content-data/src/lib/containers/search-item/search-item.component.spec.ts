import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchItemComponent } from './search-item.component';
import { SearchComponent } from '../../components/search/search.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TicksheetService } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { DataGridComponent } from '../../components/data-grid/data-grid.component';
import { SearchButtonsComponent } from '../../components/search-buttons/search-buttons.component';

describe('SearchItemComponent', () => {
  let component: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;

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
      declarations: [SearchItemComponent, SearchComponent, DataGridComponent, SearchButtonsComponent],

      providers: [{ provide: TicksheetService, useFactory: () => ticksheetService }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
