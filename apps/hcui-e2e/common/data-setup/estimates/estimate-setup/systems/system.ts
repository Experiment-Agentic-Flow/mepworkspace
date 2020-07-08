export class System {
  constructor(system?: System) {
    if (system != null) {
      this.Name = system.Name;
    }
  }

  Name: string;
}
