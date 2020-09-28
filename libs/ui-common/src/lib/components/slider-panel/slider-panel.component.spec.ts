import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {TranslocoService} from '@ngneat/transloco';
import {of} from 'rxjs';

import { SliderPanelComponent } from './slider-panel.component';

const translocoServiceStub: TranslocoService = <any>{
  translate() { },
  config: {
    availableLangs: ['en-GB', 'en-US'],
    defaultLang: 'en-US',
    reRenderOnLangChange: false
  },
  langChanges$: of()
};

describe('SliderPanelComponent', () => {
  let component: SliderPanelComponent;
  let fixture: ComponentFixture<SliderPanelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SliderPanelComponent ],
      providers:[
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SliderPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
