import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route, Routes } from '@angular/router';
import { CreateComponent } from './create/create.component';
import { DevExtremeModule } from 'devextreme-angular';
// @NgModule({
//   imports: [
//     CommonModule,

//     RouterModule.forChild([
//       /* {path: '', pathMatch: 'full', component: InsertYourComponentHere} */
//     ])
//   ],
  
// })
// export class EstimateModule {}
/*export const estimateRoutes: Route[] = [
  {
    path: '',
    component: CreateComponent,
     children: [
       { path: 'create', component: CreateComponent },
    //   { path: 'exams', component: ExamsComponent },
    //   { path: 'quiz', component: QuizComponent },
    //   { path: 'students', component: StudentsComponent }
    ]
  }
];*/

export const estimateRoutes: Routes = [
  {
    path: '',
    component: CreateComponent
  }
];

@NgModule({
  imports: [CommonModule, RouterModule, DevExtremeModule],
  declarations: [CreateComponent]
})
export class EstimateModule {}
