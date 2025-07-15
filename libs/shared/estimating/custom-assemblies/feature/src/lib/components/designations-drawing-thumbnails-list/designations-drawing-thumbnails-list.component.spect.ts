import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DesignationsAutoCreateComponent  } from './designations-drawing-thumbnails-list.component';

describe('DesignationsAutoCreateComponent ', () => {
  let component: DesignationsAutoCreateComponent ;
  let fixture: ComponentFixture<DesignationsAutoCreateComponent>;
  

  beforeEach(() => {
    
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [DesignationsAutoCreateComponent],
      providers: [      
      ],
    }).compileComponents();

    TestBed.overrideComponent(DesignationsAutoCreateComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });
});
