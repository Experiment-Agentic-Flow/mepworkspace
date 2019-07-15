export interface IAlert {
    type: string;
    message: string;
    title:string;
    link:string;
    linkMessage:string;
  }
 
 export  const ALERTS: { [id: string]: IAlert; }  = 
  {
   "No internet": {type: 'error',
    title: ' No internet',
    message: 'There seems to be an internet connection problem.',
    link:'https://www.w3schools.com/html/',
    linkMessage:'Try again'},
  
    "Log in needed": {type: 'error',
    title: 'Log in needed',
    message: 'here seems to be an authorization problem.',
    link:'',
    linkMessage:'Please log in'}
  ,
   "Server error":{type: 'error',
    title : ' Server error',
    message: 'There seems to be a problem connecting to the server.',
    link:'',
    linkMessage:'Try again'
  }, 

    "Web address not found":{ type: 'warning',
    title: ' Web address not found',
    message: 'The content you’re trying to access is no longer available.',
    link: null,
    linkMessage:null
  },
    "General error":{  type: 'error',
    title: ' General error',
    message: 'An unknown error has occurred.',
    link:'',
    linkMessage:'Try again'
  }, 

    "No data":{type: 'warning',
    title: ' No data',
    message: 'The selected content isn’t available. Please try a different selection.',
    link:null,
    linkMessage: null
  }
};
  