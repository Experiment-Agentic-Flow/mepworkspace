import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchItemComponent } from './search-item.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TicksheetService } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Component } from '@angular/core';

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

  @Component({ selector: 'mep-search', template: '' })
  class SearchStubComponent {}

  @Component({ selector: 'mep-search-buttons', template: '' })
  class SearchButtonsStubComponent {}

  @Component({ selector: 'mep-data-grid', template: '' })
  class DataGridStubComponent {}

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
      declarations: [SearchItemComponent, SearchStubComponent, SearchButtonsStubComponent, DataGridStubComponent],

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
