import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchItemComponent } from './search-item.component';
import { DxButtonModule, DxFormModule, DxListModule, DxDataGridModule } from 'devextreme-angular';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('SearchItemComponent', () => {
  let component: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DxFormModule,
        DxButtonModule,
        DxListModule,
        DxDataGridModule
      ],
      declarations: [ SearchItemComponent ],
      providers: [
        { provide: PersistConfigService, useValue: {} }
      ]
    })
    .compileComponents();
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
