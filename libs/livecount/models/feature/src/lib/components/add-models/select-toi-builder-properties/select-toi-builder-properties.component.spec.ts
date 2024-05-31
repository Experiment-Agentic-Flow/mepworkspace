import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { event } from 'jquery';

describe('SelectGroupPropertiesComponent', () => {
  let component: SelectToiBuilderPropertiesComponent;
  let fixture: ComponentFixture<SelectToiBuilderPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectToiBuilderPropertiesComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SelectToiBuilderPropertiesComponent);
    component = fixture.componentInstance;
    component.selectedProperties = ['Class,Tekla Common', 'Weight,Tekla Quantity'];
    spyOn(component.close, 'emit');
    spyOn(component.continue, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit close event', () => {
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event', () => {
    component.continueToAddModel();
    expect(component.continue.emit).toHaveBeenCalled();
  });
  
});
