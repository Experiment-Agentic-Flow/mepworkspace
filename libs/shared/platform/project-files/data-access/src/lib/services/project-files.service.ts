import { Inject, Injectable } from '@angular/core';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';

@Injectable({
  providedIn: 'root',
})
export class ProjectFilesService {
  constructor(@Inject(TRIMBLE_CONNECT_API_URI) private connectUri) {}
}
