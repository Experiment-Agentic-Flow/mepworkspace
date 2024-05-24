import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties.component';

describe('SelectGroupPropertiesComponent', () => {
  let component: SelectToiBuilderPropertiesComponent;
  let fixture: ComponentFixture<SelectToiBuilderPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectToiBuilderPropertiesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SelectToiBuilderPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
