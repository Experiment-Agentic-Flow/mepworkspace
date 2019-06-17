import { Observable } from "rxjs";

export abstract class StateService 
{
  areUploadedDrawings$: Observable<boolean>
}