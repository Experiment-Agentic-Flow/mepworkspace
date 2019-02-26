import { JobItemsComponent } from "./job-items.component";

describe('Job Items component', ()=>{

  it ('should be created',()=>{

    const subject = new JobItemsComponent();

    expect(subject).toBeTruthy();
  });
});