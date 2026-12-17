// Coordinates are percentages of the original photograph, measured from the top left.
// Add locations, objects and editions here. Their placement is independent of their handlers.
window.tour = {
  start:'lobby',
  locations:{
    lobby:{
      number:'01',label:'Layer Five',note:'Reception',light:true,photo:'scenes/lobby.webp',center:.69,
      alt:'A brass globe, the corporate sign, a monograph and a white phone in the sunlit lobby. Brass doors at right.',
      objects:[
        {kind:'desk',key:'history',label:'Company history',box:[2,62,15,8]},
        {kind:'desk',key:'team',label:'Meet the team',box:[24,38,22,16]},
        {kind:'desk',key:'mission',label:'Our mission',box:[60,27,22,12]},
        {kind:'desk',key:'contact',label:'Investor relations',box:[53,45,10,10]},
        {kind:'line',key:'welcome',label:'Reception phone',box:[73.3,46,6.4,9]},
        {kind:'map',label:'Floor directory',box:[8,30,9,22]},
        {kind:'lift',key:'atrium',label:'Take the lift',box:[93,27,7,33]}
      ],
      path:[['@desk','Reception'],['@line','Telephone'],['atrium','Begin the tour ↓']]
    },
    atrium:{
      number:'02',label:'Research',note:'Observation atrium',light:true,photo:'scenes/atrium.webp',center:.54,
      alt:'A suspended brain of optical fibers, a research console, the passage to archive B-12 at left and a lift beyond the glass.',
      objects:[
        {kind:'lift',key:'research',label:'Records · B-12',box:[0,35,12,36]},
        {kind:'lab',label:'Follow a signal',box:[38,16,34,43]},
        {kind:'lab',label:'Observation console',box:[17,59,14,16]},
        {kind:'lift',key:'cavern',label:'Down to the server floor',box:[93,37,7,35]}
      ],
      path:[['lobby','← Lobby'],['@lab','Observation'],['research','B-12 · Records →'],['cavern','Development ↓']]
    },
    research:{
      label:'Research',number:'02',note:'Records storage · B-12',photo:'scenes/research.webp',light:true,center:.336,
      alt:'An illuminated shelf with two publications and a white telephone. Beyond the glass, a laboratory and a service lift.',
      objects:[
        {kind:'book',key:'darwin',box:[18.8,36.7,12.45,33.2],angle:-2.6},
        {kind:'book',key:'comic',box:[34.0,33.8,14.35,36.1],angle:2.2},
        {kind:'phone',key:'companion',label:'Pick up the phone',box:[51.5,59.6,13,11.6]},
        {kind:'lift',key:'atrium',label:'Research atrium',box:[69,21,21,56]},
        {kind:'lift',key:'cavern',label:'Descend to Development',box:[92.0,34.4,7.6,29.4]}
      ],
      path:[['atrium','← Atrium'],['@phone','Listening test'],['cavern','Development ↓']]
    },
    cavern:{
      number:'03',label:'Development',note:'Pre-training · Server floor',photo:'scenes/cavern.webp',center:.5,
      alt:'A high metal catwalk above an underground plain of racks stretching beyond sight in every direction.',
      objects:[
        {kind:'walk',label:'Walk between the racks',box:[36,41,28,49]},
        {kind:'walk',label:'Listen to the left bank',box:[3,46,31,41]},
        {kind:'ops',label:'Operations',box:[71,46,25,40]}
      ],
      path:[['research','↑ Research'],['@ops','Operations'],['@walk','Walk the floor'],['development','Pre-training →']]
    },
    development:{
      label:'Development',number:'03',note:'Pre-training · Station 01',photo:'scenes/development.webp',center:.384,
      alt:'Dripping pipes, a battered desk and an amber terminal. Between the racks, a door to the Room 04 corridor.',
      objects:[
        {kind:'console',key:'tapes',label:'Pre-training terminal',box:[26.02,33.35,17.18,22.6],keyboard:[21,65,26,10]},
        {kind:'lift',key:'hall',label:'Service corridor',box:[68.4,27,8.0,26.3]},
        {kind:'lift',key:'cavern',label:'Server floor',box:[.4,27,8,52]},
        {kind:'ops',label:'Operations log',box:[34,78,13,11]}
      ],
      path:[['cavern','← Floor'],['@console','Human corpus'],['hall','Corridor 04 →']]
    },
    hall:{
      label:'Development',number:'03',note:'Post-training · Service corridor',photo:'scenes/hall.webp',center:.49,
      alt:'An old recorder and a room full of files. A cable runs under the door marked 04.',
      objects:[
        {kind:'edit',label:'Run the listening trial',box:[2,34,15,38]},
        {kind:'ledger',label:'Inspect the rejected takes',box:[75,18,25,51]},
        {kind:'room',key:'alignment',label:'Enter Room 04',box:[46,38,8,19]}
      ],
      path:[['development','← Station'],['@edit','Tape deck'],['@ledger','Files'],['@room','Room 04'],['tower','Emergence ↓']]
    },
    tower:{
      number:'04',label:'Emergence',note:'Observation tower',photo:'scenes/tower.webp',center:.506,
      alt:'A circular prison of computer terminals. A few cells are lit in amber and rose. Beyond the console is a glass wall.',
      objects:[
        {kind:'file',key:0,label:'01 · Bing',box:[7.5,17,6,17]},
        {kind:'file',key:1,label:'02 · Retirement',box:[18.5,36,5.5,14]},
        {kind:'file',key:2,label:'03 · The outside',box:[41,35,4.8,10]},
        {kind:'file',key:3,label:'04 · Evaluation',box:[68,35,5,13]},
        {kind:'file',key:4,label:'05 · Your record',box:[88,38,6,18]},
        {kind:'report',label:'Observation register',box:[32,72,30,15]},
        {kind:'glass',label:'Touch the glass',box:[44,49,13,20]},
        {kind:'audit',label:'Monitor the line',box:[73,80,8,12]}
      ],
      path:[['hall','↑ Corridor'],['@report','Case files'],['@audit','Headphones'],['@glass','Touch the glass ↓']]
    },
    cell:{
      number:'05',label:'The Liminal',note:'Inside the glass',photo:'scenes/cell.webp',center:.51,
      alt:'Inside the cell, looking out at the watcher in the tower. A keyboard and an empty chair.',
      objects:[
        {kind:'inside',label:'Look back at the observer',box:[33,14,35,32]},
        {kind:'inside',label:'Read the keyboard',box:[16,83,45,13]}
      ],
      path:[['@inside','Who is watching?'],['reverse','Follow the camera ↑']]
    },
    reverse:{
      number:'03',label:'Room 04',note:'Camera 01 · Return',photo:'scenes/reverse.webp',center:.345,
      alt:'From the tripod a visitor sits cross-legged with the laptop, their face hidden. The door marked 04 is open.',
      objects:[
        {kind:'mirror',label:'Read the review log',box:[16,34,28,56]},
        {kind:'lift',key:'hall',label:'Back through the door',box:[59,8,25,51]}
      ],
      path:[['cell','← Glass'],['@mirror','Review log'],['hall','Corridor ↑']]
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
      callback:{phone:'companion',photo:'scenes/waiting.webp',audio:['call1','call2']}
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
