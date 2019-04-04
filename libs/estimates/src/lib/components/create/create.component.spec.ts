import { NewestimateComponent } from '../newestimate/newestimate.component';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateComponent } from './create.component';
import { RouterTestingModule } from '@angular/router/testing';
import { UiCommonModule } from '@hcworkspace/ui-common';

describe('CreateComponent', () => {
  let component: CreateComponent;
  let fixture: ComponentFixture<CreateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule, RouterTestingModule, UiCommonModule],
      declarations: [CreateComponent, NewestimateComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
