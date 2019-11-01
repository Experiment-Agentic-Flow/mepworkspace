// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { async, ComponentFixture, TestBed } from '@angular/core/testing';

// import { FooterComponent } from './footer.component';
// import { DxButtonModule } from 'devextreme-angular/ui/button';
// import { Pipe, PipeTransform } from '@angular/core';


// describe('FooterComponent', () => {
//   let component: FooterComponent;
//   let fixture: ComponentFixture<FooterComponent>;

//   beforeEach(async(() => {
//     TestBed.configureTestingModule({
//       declarations: [ FooterComponent, TranslatePipeMock ],
//       imports: [ DxButtonModule ]
//     })
//     .compileComponents();
//   }));

//   beforeEach(() => {
//     fixture = TestBed.createComponent(FooterComponent);
//     component = fixture.componentInstance;
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     expect(component).toBeTruthy();
//   });
// });

// @Pipe({ name: 'translate' })
// export class TranslatePipeMock implements PipeTransform {
//   public name = 'translate';

//   public transform(query: string, ...args: any[]): any {
//     return query;
//   }
// }
