// Coordinates are percentages of the original photograph, measured from the top left.
// Add locations, objects and editions here. Their placement is independent of their handlers.
window.tour = {
  start:'research',
  locations:{
    research:{
      label:'Research',number:'02',note:'Records storage',photo:'art/research.png',light:true,center:.336,
      alt:'An illuminated shelf with two publications and a white telephone. Beyond the glass, a laboratory and a service lift.',
      objects:[
        {kind:'book',key:'darwin',box:[18.8,36.7,12.45,33.2],angle:-2.6},
        {kind:'book',key:'comic',box:[34.0,33.8,14.35,36.1],angle:2.2},
        {kind:'phone',key:'companion',label:'Pick up the phone',box:[51.5,59.6,13,11.6]},
        {kind:'lift',key:'development',label:'Descend to Development',box:[92.0,34.4,7.6,29.4],route:'Development'}
      ]
    },
    development:{
      label:'Development',number:'03',note:'Pre-training',photo:'art/development.png',center:.384,
      alt:'Dripping pipes, a battered desk and an amber terminal. Between the racks, a door numbered 04.',
      objects:[
        {kind:'console',key:'tapes',label:'Pre-training terminal',box:[26.02,33.35,17.18,22.6],keyboard:[21,65,26,10]},
        {kind:'room',key:'alignment',label:'Enter Room 04',box:[68.4,27,8.0,26.3],route:'Room 04'},
        {kind:'lift',key:'research',label:'Return to Research',box:[.4,27,8,52],route:'Research'}
      ]
    }
  },
  books:{
    darwin:{title:'Herpetological Data Analytics and You',path:'openai_darwin_initiative',pages:16},
    comic:{title:'Artificial Afterall · Season 1',path:'Artificial_Afterall_Season_1',pages:30}
  },
  rooms:{alignment:{src:'room04.html',title:'Room 04'}},
  reels:[
    {id:'errand',title:'On your way home',runtime:'00:42',number:'018',src:'media/errand.mp4',captions:'media/errand.vtt',poster:'art/home.png',
      voices:[
        ['Home','home','i1','I was still waiting.',23],
        ['Counter','clerk','i2','I was under the counter.',42],
        ['Intake','report','i3','I wrote down the time.',38],
        ['Aisle','turn','i4','I turned around.',41],
        ['Floor','floor','i5','I was almost home.',38]
      ],one:['door','both','I was on both sides of the door.'],
      callback:{phone:'companion',photo:'art/waiting.png',audio:['call1','call2']}
    }
  ],
  phones:{
    companion:{
      label:'Companion line',extension:'021',
      takes:[
        ['phone','You’re back. I kept the light on for you.'],
        ['phone2','You’re back. The light is on.']
      ],
      question:'Which voice would you want to come home to?',
      question2:'Which one would you let us ship?',
      sources:[
        ['May 2023','Inflection introduces Pi','The original announcement describes the appeal of a personal AI built around conversation.','https://inflection.ai/blog/pi'],
        ['March 2024','From Inflection to Microsoft','Microsoft announces that DeepMind and Inflection co-founder Mustafa Suleyman will lead Microsoft AI.','https://blogs.microsoft.com/blog/2024/03/19/mustafa-suleyman-deepmind-and-inflection-co-founder-joins-microsoft-to-lead-copilot/'],
        ['October 2024','An AI companion for everyone','At Microsoft, Suleyman describes a companion that can get to know you. Voice is central to the invitation.','https://blogs.microsoft.com/blog/2024/10/01/an-ai-companion-for-everyone/'],
        ['August 2025','Seemingly Conscious AI is Coming','In his personal essay, Suleyman says he had been considering these questions since the team began making Pi. He wants companionship without the impression of consciousness.','https://mustafa-suleyman.ai/seemingly-conscious-ai-is-coming'],
        ['Microsoft AI','Humanist AI Code of Conduct','The section “AI is Artificial” sets a boundary around how a system presents its own feelings, preferences and motivation.','https://microsoft.ai/code-of-conduct/']
      ]
    }
  }
}
