import { QuotedItemsComponent } from "./quoted-items.component";

describe('Quoted Items component', ()=>{

  it ('should be created',()=>{

    const subject = new QuotedItemsComponent();

    expect(subject).toBeTruthy();
  });
});