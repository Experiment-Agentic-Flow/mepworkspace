import { Component, OnInit } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';

@Component({
  selector: 'mep-models-container',
  templateUrl: './models-container.component.html',
  styleUrls: ['./models-container.component.scss'],
  standalone: false,
})
export class ModelsContainerComponent implements OnInit {
  constructor(private modelsFacade: ModelsFacade) {}

  ngOnInit(): void {
    this.modelsFacade.createDeleteModelsSignalRConnection();
  }

  ngOnDestroy(): void {
    this.modelsFacade.disconnectDeleteModelsSignalR();
  }
}
