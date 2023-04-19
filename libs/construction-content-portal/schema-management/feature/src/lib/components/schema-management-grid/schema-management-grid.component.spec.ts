import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { SchemaManagementGridComponent } from './schema-management-grid.component';

describe('SchemaManagementGridComponent', () => {
  let component: SchemaManagementGridComponent;
  let fixture: ComponentFixture<SchemaManagementGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [ SchemaManagementGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchemaManagementGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
