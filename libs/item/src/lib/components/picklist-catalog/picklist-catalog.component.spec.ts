import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklistCatalogComponent } from './picklist-catalog.component';

describe('PicklistCatalogComponent', () => {
  let component: PicklistCatalogComponent;
  let fixture: ComponentFixture<PicklistCatalogComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PicklistCatalogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
