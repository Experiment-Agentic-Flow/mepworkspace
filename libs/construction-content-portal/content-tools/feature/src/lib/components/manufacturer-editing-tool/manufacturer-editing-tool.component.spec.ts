import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ManufacturerEditingToolComponent } from './manufacturer-editing-tool.component';

describe('ManufacturerEditingToolComponent', () => {
  let component: ManufacturerEditingToolComponent;
  let fixture: ComponentFixture<ManufacturerEditingToolComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ManufacturerEditingToolComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManufacturerEditingToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
