/* The Gallery: every word and list in the game (exhibits, photos, the tour, conversations, tips, songs).
   Change text here. The engine in gallery.html does not need to be touched. */
window.GalleryData=function(ELEV,masonAdvice){
'use strict';
const EX=[
 {id:'securedrop',title:'SecureDrop',kind:'wall',x:22.5,w:44,img:'assets/slides/slide-01.webp',meta:'Cybersecurity · Python · Fall 2025',featured:true,
  feat:'The centerpiece. This is the project that made me sure about cybersecurity.',
  what:'A secure file-sharing app in Python, built in five milestones: registration, login, contacts, online detection, and encrypted file transfer.',
  learned:'Thinking like an attacker: salted scrypt hashing so a leaked database does not leak passwords, a fresh encryption key for every file, and sequence numbers that block replay attacks.',
  hard:'Mismatched ports refused connections, background threads froze the prompt, and online status needed its own script until I moved it into the main program with threads.',
  tags:['Python','TCP / UDP sockets','Fernet encryption','scrypt hashing','Replay protection','Multithreading'],
  links:[['View the code','https://github.com/AZALAH/SecureDrop'],['Narrated slide walkthrough','index.html#projects']]},
 {id:'portfolio',title:'This Portfolio',kind:'wall',x:18.5,w:30,img:'assets/gallery/portfolio.webp',meta:'HTML · CSS · JavaScript · Fall 2026',
  what:'You are standing in it. A game-style portfolio built from scratch with HTML, CSS, and JavaScript and hosted on GitHub Pages, including this gallery: a walkable 2D world drawn on a canvas.',
  learned:'Deploying with Git and GitHub Pages, optimizing video and audio for the web, and building a small game engine with collision, a camera, and a dialogue system.',
  hard:'Fitting HD video, music, and narration into a page that still loads fast, and making the gallery work with both a keyboard and a touchscreen.',
  tags:['HTML','CSS','JavaScript','Canvas','Git','GitHub Pages'],
  links:[['Title screen','index.html'],['View the code','https://github.com/AZALAH/AZALAH.github.io']]},
 {id:'tokenizer',title:'Assembly Tokenizer & Symbol Table',kind:'wall',x:26.5,w:30,img:'assets/gallery/tokenizer.png',meta:'MIPS Assembly · Spring 2026',
  what:'The first pass of an assembler, written entirely in MIPS assembly. A finite state machine splits each line into typed tokens, then a symbol table records every label and its address.',
  learned:'Managing stack frames, pointers, and function pointers by hand, and what assemblers actually do under the hood.',
  hard:'After submitting, I found a register that was not saved across a function call, so symbols showed up four times. I tracked it down and fixed it.',
  tags:['MIPS assembly','Finite state machine','Stack frames','Function pointers'],
  links:[['View the code','https://github.com/AZALAH/Assembly-Tokenizer']]},
 {id:'ps7',title:'Kronos Log Parser',kind:'easel',x:37,y:5.6,img:'assets/gallery/ps7.png',meta:'C++ · Computing IV · Spring 2026',featured:true,
  feat:'Why this one matters to me: digging through logs to reconstruct what happened, and when, is everyday work for a SOC analyst.',
  what:'Reads a Kronos InTouch device log and builds a boot report: every boot start and finish, how long each took in milliseconds, and any boot that never completed.',
  learned:'std::regex with raw string literals, escaping special characters, and timestamp math with Boost. It all runs in one pass without loading the whole file into memory.',
  hard:'Getting the patterns exact. Once the parentheses and dots were escaped correctly, the start and finish pairing just worked.',
  tags:['C++','std::regex','Boost.Date_Time','Log analysis','State machine']},
 {id:'ps0',title:'Hello SFML',kind:'easel',x:5,y:16,img:'assets/gallery/ps0.png',meta:'C++ · SFML · Computing IV',
  what:'My first graphics program: an SFML window with a sprite you can move with the arrow keys, reset with Space, and recolor with C, B, Y, and W.',
  learned:'How SFML separates textures (the pixel data) from sprites (what gets drawn), and why every frame has to clear, draw, and display in that order.',
  hard:'The window opened but nothing rendered. The fix was configuring XLaunch so graphics from Linux on WSL could reach Windows.',
  tags:['C++','SFML','Game loop','Keyboard input']},
 {id:'ps1',title:'SpriteSheet & SpriteBuilder',kind:'easel',x:12,y:16,img:'assets/gallery/ps1.png',meta:'C++ · SFML · Computing IV',
  what:'A sprite sheet system that treats one big texture as a grid of tiles without copying pixels, plus a builder that stacks layers into random characters. The same seed always rebuilds the same character.',
  learned:'My first real use of std::shared_ptr, so every tile shares one texture, plus seeded randomness with std::mt19937 and unit tests with Boost.Test.',
  hard:'Cropping with SFML 3 rectangles and bounds checks, and making sure each layer used its own tile count when randomizing.',
  tags:['C++','Smart pointers','Random generation','Boost.Test']},
 {id:'ps2',title:'Pythagoras Tree',kind:'easel',x:5,y:24,img:'assets/gallery/ps2.png',meta:'C++ · SFML · Computing IV',
  what:'A recursive fractal: every square grows two smaller rotated squares on top of it until it reaches the chosen depth. For extra credit, the trunk is brown and the top fades into pink blossoms.',
  learned:'Recursion really clicked here, since one small placement error at the base spreads through every level of the tree.',
  hard:'The tree first came out tilted, then the right branches attached to the wrong corner. Reworking the attachment math made it symmetric.',
  tags:['C++','Recursion','Trigonometry','Inheritance']},
 {id:'ps3',title:'Sokoban',kind:'easel',x:12,y:24,img:'assets/gallery/ps3.png',meta:'C++ · SFML · Computing IV',
  what:'A playable Sokoban puzzle game. It loads levels from files, lets you push boxes with WASD or the arrow keys, detects the win, and resets with R.',
  learned:'Designing a class that owns all the game state so main.cpp stays tiny, and checking the win in a single line with std::none_of and a lambda.',
  hard:'A leftover newline after reading the board size shifted every row by one. One call to in.ignore() fixed it.',
  tags:['C++','Game logic','File parsing','STL algorithms']},
 {id:'ps4',title:'AniPlayer',kind:'easel',x:33,y:16,img:'assets/gallery/ps4.png',meta:'C++ · SFML · Computing IV',
  what:'An animation player that loads a scene from JSON, builds it as a tree of shapes, images, and text, and animates it between keyframes with pause, resume, and restart.',
  learned:'Scene graphs, linear interpolation for smooth tweening, and std::unique_ptr for clear ownership.',
  hard:'Rectangles crashed the loader because the JSON called them "rect" instead of "rectangle". Keeping every child in sync while tweening took careful debugging too.',
  tags:['C++','JSON','Scene graph','Interpolation']},
 {id:'ps5',title:'DNA Sequence Alignment',kind:'easel',x:40,y:16,img:'assets/gallery/ps5.png',meta:'C++ · Computing IV',
  what:'Finds the cheapest way to line up two DNA strands with the Needleman-Wunsch dynamic programming algorithm, then traces back the actual alignment.',
  learned:'What dynamic programming really means, and how to measure growth: memory use matched the 4N² formula within about 1%.',
  hard:'The traceback, which means deciding which of three moves explains each cell. The largest test files were too big for my laptop, exactly as the O(N²) math predicted.',
  tags:['C++','Dynamic programming','Complexity analysis']},
 {id:'ps6',title:'RandWriter',kind:'easel',x:33,y:24,img:'assets/gallery/ps6.png',meta:'C++ · Computing IV',
  what:'A Markov text generator. It learns which characters tend to follow each sequence of k characters in a text, then writes new text that sounds statistically similar.',
  learned:'How the order k trades creativity for coherence, and when two maps are cleaner than one nested map.',
  hard:'Mostly lint cleanup. Treating the text as circular avoided special cases at the end of the file.',
  tags:['C++','Markov models','std::map','Randomness']},
 {id:'soon',title:'Under Construction',kind:'easel',x:40,y:24,soon:true,meta:'Coming soon',
  what:'New exhibits are on the way: a Discord soundboard bot, and a Linux handheld turned into a game-streaming client.',
  tags:['Coming soon']},
 {id:'why',title:'Why a Gallery?',kind:'sign',x:18.6,y:27.6,meta:'A note at the entrance',
  what:'Growing up, I watched DanTDM build huge worlds in Minecraft, block by block. Those videos are a big reason I got into computers, and eventually computer science.',
  learned:'I never became a YouTuber, but I did become someone who builds things. This hall is my version of those builds: every exhibit is a project I made.',
  hard:'Mason at the café knows every exhibit and is happy to give you the tour.',
  heads:['The story','What this place is','Where to start']}
];
const LINES={
 greet:'Welcome to the Gallery! I\'m Mason. Grab a coffee anytime, or come ask me for a tour.',
 menu:'What can I get for you?',
 tour:'Right this way. Follow the arrow and I\'ll start you at the big one: SecureDrop, front and center in the Hall of Fame.',
 tour_next:'Nice. On to the next one, just follow the arrow.',
 tour_done:'That\'s the whole tour. Thanks for walking it with me.',
 recommend:'Short on time? Hit SecureDrop in the Hall of Fame, then the log parser in the lounge next door. That\'s the security work he\'s proudest of.',
 story:'The guy who built this place grew up watching DanTDM build giant worlds in Minecraft, block by block. That\'s what got him into computers. He never became a YouTuber, but he did become a builder. This hall is his version of those builds.',
 coffee:'One cold brew, coming up. Salted, like his passwords. That\'ll put a little pep in your step.',
 coffee_again:'Easy there, you\'re still buzzing from the last one.',
 bye:'Enjoy the exhibits. I\'ll be right here.',
 all:'You\'ve seen every exhibit! Honestly, you should probably hire him.'
};
const ABOUT=[
 {id:'intro',icon:'intro',cx:290,cy:84,mw:112,mh:84,short:"Hey, I'm Ahmed",title:"Hey, I'm Ahmed",meta:'Who I am',heads:['Who I am',"Where I'm headed",'This floor'],
  what:"I'm a Computer Science student at UMass Lowell in the Cybersecurity concentration. I started out aiming for software engineering, but my first cybersecurity course changed my direction.",
  learned:"I'm working toward becoming a SOC analyst: the person who watches the alerts, digs through the logs, and figures out what actually happened.",
  hard:"This floor is about me outside of code: what I do for fun, the people I lead, and some of the places I've been."},
 {id:'esports',icon:'esports',cx:450,cy:82,mw:96,mh:68,short:'Varsity Esports',title:'Varsity Esports & Coaching',meta:'UML Valorant Varsity · Academy team coach',heads:['What I do','What it taught me'],
  what:"I play on the UMass Lowell Valorant Varsity team and coach the Academy team.",
  learned:"Coaching taught me to explain things clearly, review what went wrong without blaming anyone, and keep a team calm under pressure. That turns out to be a lot like incident response."},
 {id:'building',icon:'building',cx:570,cy:82,mw:96,mh:68,short:'Building Worlds',title:'Building Worlds',meta:'Where it started',heads:['The spark','Why it stuck'],
  what:"Minecraft is a big part of why I got into computers. Watching DanTDM build huge worlds block by block made me want to build things too.",
  learned:"This whole building is my version of that: something I designed and built one piece at a time, in code."},
 {id:'tinkering',icon:'tinkering',cx:690,cy:82,mw:96,mh:68,short:'Tinkering',title:'Tinkering & Homelab',meta:'Hardware, streaming, and handhelds',heads:['What I mess with','Why I like it'],
  what:"I stream games from my dorm PC to my laptop and phone over Tailscale and Moonlight, and I'm setting up a Linux handheld (an R36S) as a retro gaming and streaming device. As a kid, I took apart old desktops just to see what was inside.",
  learned:"Getting hardware and networks to cooperate teaches you how systems actually work, and how they break."},
 {id:'photography',icon:'camera',cx:810,cy:82,mw:96,mh:68,short:'Photography',title:'Photography',meta:'Skies, buildings, and street cats',heads:['What I shoot','Where to see it'],
  what:"I take photos wherever I go: mostly skies, architecture, and the occasional street cat.",
  learned:"The whole collection is on the third floor. Take the elevator up."},
 {id:'leadership',icon:'leader',cx:930,cy:82,mw:96,mh:68,short:'Leading a Team',title:'Leading a Team',meta:'Shift Supervisor, CVS Health',heads:['What I do','What it taught me'],
  what:"I'm a Shift Supervisor at CVS, leading a team of 7. I was promoted within a month of starting as an associate.",
  learned:"Setting clear priorities, training people patiently, and keeping things running when it gets busy. The same skills a SOC team needs during an incident."}
].map(e=>Object.assign(e,{floor:1,frame:'wood'}));
const PH=(id,cx,title,meta,what,learned,o)=>Object.assign({id,cx,cy:94,mw:96,mh:78,img:'assets/photos/'+id+'.webp',title,short:title,meta,what,learned,heads:['The shot','What caught my eye']},o||{});
const PLACES=[
 PH('welcome_dubai',1270,'Welcome to Dubai','Dubai International Airport','The arrivals hall at Dubai International, right after landing.','The sign, the blue pillars, and that long, empty floor. After a long flight, everything felt calm.'),
 PH('dubai_terminal',1385,'Terminal Lights','Dubai International Airport','The terminal hall, with light sculptures hanging down the middle.','The hanging lights pull your eye straight down the hall to the far end.'),
 PH('dominos',1500,'Late-Night Pizza Run','A night out','A late-night stop, with the sign glowing in English and Arabic.','The bilingual sign and the warm light on the stone columns.'),
 PH('bosaso',1615,'Bosaso Airport','Bosaso, Somalia','The terminal entrance at Bosaso International Airport, with the sign in Somali and English.','The geometric screens on the building, shot at an angle against a clear sky.'),
 PH('tarmac',1730,'Boarding on the Tarmac','Between flights','Walking out across the tarmac to board.','The huge clouds and the long walk to the plane. It felt like the start of something.'),
 PH('garowe',1845,'Garowe Airport','Garowe, Somalia','The small terminal at Garowe, with dry grass in front and a deep blue sky.','The colors: gold grass, yellow walls, blue sky.'),
 PH('martisoor',1960,'Martisoor Hotel','On the road','The road up to the Martisoor Hotel, with power lines leading into the frame.','The power lines pull your eye toward the hotel sign.'),
 PH('palace',2075,'Highway Views','India','A white palace-style building, caught from a moving car around sunset.','The motion blur on the road against the still building.')
].map(e=>Object.assign(e,{floor:1,frame:'wood'}));
const PHOTOS=[
 PH('minaret',340,'Minaret and Mackerel Sky','Skies series','A minaret against a sky full of small, rippled clouds.','The clouds look like a pattern, and the minaret anchors the corner of the frame.'),
 PH('clouds',450,'Golden Hour Clouds','Skies series','Evening clouds lit gold from below, over rooftops and power lines.','The soft gold light breaking through the darker clouds.'),
 PH('mosque',560,'Silhouette at Sunset','Skies series','A dome and minaret in silhouette against a purple and pink sunset.','The sky did all the work. I just had to frame the shapes.'),
 PH('plaza',775,'After the Rain','After Dark series','A plaza at night after rain, with the lights reflecting off the wet pavement.','The reflections in the red and white stones, and how much empty sky there is.'),
 PH('town',940,'Rooftops and Ridges','Hilltop series','A town of colorful rooftops with flat ridges on the horizon.','All the different roof colors packed together.',{mw:104,mh:76}),
 PH('escalator',1120,'Lines and Light','Architecture series','Looking up from an escalator inside a mall.','The diagonal lines, the steel ceiling, and the plants hanging off the balconies.'),
 PH('cat1',1450,'The Watcher','Courtyard Cats','A courtyard cat on a stone wall, staring right into the lens.','The eye contact. It held still just long enough.'),
 PH('cat2',1560,'Grooming Session','Courtyard Cats','The same cat, done posing and back to grooming.','The tail curling over the edge of the wall.'),
 PH('cat3',1670,'Lounging','Courtyard Cats','The cat stretched out along the wall, still keeping an eye on me.','The lattice wall behind it frames the whole shot.')
].map(e=>Object.assign(e,{floor:3,frame:'black'}));
const TOUR=[
 {f:0,x:122,t:"Welcome in! This whole place started with a kid watching DanTDM build worlds, block by block. Now he builds his own."},
 {f:0,x:ELEV[0]-34,elev:1,t:"The exhibits are upstairs. Elevator's this way, follow me."},
 {f:1,x:290,t:"Floor one is all about Ahmed. Computer Science at UMass Lowell, cybersecurity concentration, future SOC analyst."},
 {f:1,x:450,t:"He plays Varsity Valorant and coaches the Academy team. Staying calm under pressure is kind of his thing."},
 {f:1,x:930,t:"He's also a Shift Supervisor at CVS. Promoted within a month. Not a coincidence."},
 {f:1,x:1270,t:"And these are places he's been. Dubai, Bosaso, Garowe, India. The man has seen a lot of airports."},
 {f:1,x:ELEV[1]+34,elev:2,t:"Projects are on two. Back to the elevator!"},
 {f:2,x:478,t:"The centerpiece: SecureDrop. Salted password hashing, encrypted file transfer, and replay protection, built from scratch in Python."},
 {f:2,x:636,t:"A tokenizer and symbol table written entirely in MIPS assembly. He even found and fixed his own bug after turning it in."},
 {f:2,x:978,t:"The Kronos log parser. Rebuilding what happened from raw logs is everyday work for a SOC analyst."},
 {f:2,x:1650,t:"The Computing IV wing. And yes, the Sokoban game actually works."},
 {f:2,x:ELEV[2]+34,elev:3,t:"Last stop is the top floor. Race you to the elevator."},
 {f:3,x:450,t:"The photography floor. Every photo up here is his. He has a real thing for skies."},
 {f:3,x:1560,end:1,t:"And the courtyard cats. Byte, our resident cat, has his own little library at the end of the hall. Go say hi. That's the tour! I've got lattes to make, so I'll head back down. Take your time."}
];
const MASON_BARKS=["Order up!","Who's next?","Fresh cold brew, just made!","Tours are free, by the way!","Behind you! Hot coffee!"];
const ORDERS=[['Oat latte','One oat latte, please!'],['Cold brew','Cold brew, please!'],['Cortado','A cortado, please.'],['Chai latte','Chai latte!'],['Mocha','Can I get a mocha?'],['Matcha latte','Matcha latte, please!'],['Americano','Americano, black.'],['Hot chocolate','Hot chocolate, extra whipped cream!']];
const CUST_NAMES=['Sam','Alex','Jordan','Maya','Chris','Nia','Leo','Ava','Zoe','Eli','Ines','Ravi','Grace','Malik','Hana','Tess'];
const THEO_REPLIES=['Coming right up!','Name for the order?','Great choice.','You got it.'];
const NAMED={
 priya:{name:'Priya',role:'Barista',lines:["Welcome in! Mason does the talking, I do the latte art.","Every floor's worth seeing, but the projects floor is my favorite.","If Mason's off giving a tour, that's why the line's a little longer. Worth it, though."]},
 theo:{name:'Theo',role:'Cashier',lines:["Hey! Want anything? Cold brew, oat lattes, the usual.","Mason's been giving that tour all day. He never gets tired of it.","Elevator's in the back. Third floor has the cats. Just saying."]},
 ruth:{name:'Ruth',role:'Retired teacher',floor:1,ex:{welcome_dubai:"Dubai, Bosaso, Garowe... this young man has seen more airports than I have.",garowe:"Look at the gold in that grass. Lovely colors.",leadership:"Supervisor within a month. That's not luck, that's character."},
  gen:["I taught for thirty years. You can always tell when someone teaches others. He coaches, you know.","I'd hang that tarmac photo in my living room."]},
 kai:{name:'Kai',role:'Gamer',floor:1,ex:{esports:"Varsity player AND Academy coach? That's two full-time jobs.",building:"DanTDM got a lot of us into this stuff. Respect.",tinkering:"Streaming games to a handheld over his own network? He's one of us."},
  gen:["Okay, but does he play duelist or support? I need to know.","I'd still beat him in a 1v1. Probably. Maybe."]},
 dana:{name:'Dana',role:'SOC manager',floor:2,ex:{securedrop:"Replay protection in a student project? Most people forget that attack even exists.",ps7:"Log parsing with real timestamps. That's literally my team's morning."},
  gen:["I hire SOC analysts. Honestly, this portfolio checks a lot of boxes.","I'd like to see more blue team work someday, but the fundamentals here are solid.","He wrote down what went wrong on every project. That's exactly what I look for."]},
 marcus:{name:'Marcus',role:'Software engineer',floor:2,ex:{tokenizer:"A tokenizer in MIPS? I'd have reached for Python. Respect.",ps4:"Scene graphs and tweening from a JSON file. That's real engine work.",portfolio:"No framework, just HTML, CSS, and JavaScript. Brave or stubborn. Either way, it works."},
  gen:["The code's clean. I'd still nitpick his variable names, but I nitpick everyone's.","He fixed his own bug after he'd already turned it in. Good sign."]},
 lena:{name:'Lena',role:'CS student',floor:2,ex:{ps5:"This is the one that finally made dynamic programming click for me.",ps2:"Recursion trees always break my brain. His actually looks like a tree.",ps3:"Wait, the Sokoban one is actually playable? That's so cool."},
  gen:["I'm taking Computing IV next semester. This is terrifying and motivating at the same time.","I'm stealing this portfolio idea. Kidding. Mostly."]},
 sofia:{name:'Sofia',role:'Photographer',floor:3,ex:{mosque:"Shooting a silhouette straight into a sunset like that takes patience.",cat1:"Getting a street cat to hold eye contact? That's luck and timing.",plaza:"The reflections on those wet stones. I'd have cropped tighter, but it works."},
  gen:["He has a good eye for skies. Every series up here has one.","Not bad for a cybersecurity guy. Not bad at all."]},
 omar:{name:'Omar',role:'Sky watcher',floor:3,ex:{minaret:"Those little rippled clouds are called a mackerel sky. He caught a perfect one.",clouds:"Golden hour never misses."},
  gen:["I come up here for the sky photos. The cats are a bonus.","If he ever quit security he could do this full time. He shouldn't, but he could."]},
 reyes:{name:'Officer Reyes',role:'Security guard',floor:2,ex:{securedrop:"I've guarded a lot of exhibits. This is the first one that guards itself."},
  gen:["Salted hashes, encrypted transfers, replay protection. Honestly, I could use him on my team.","No touching the paintings. Looking is free, though.","Quiet shift tonight. Everyone's busy staring at SecureDrop."]},
 jun:{name:'Jun',role:'Art student',floor:3,ex:{town:"I'm drawing a house from his Somalia photos. Those turquoise trims are so good."},
  gen:["I come here to practice sketching. The skies up here are perfect reference.","Composition tip I learned from these photos: let the sky take up most of the frame.","The cat series is my favorite. Don't tell the cat."]},
 byte:{name:'Byte',role:'Resident cat',lines:["Mrrp.","*stares at you, unimpressed*","Mrow?","*slow blink*"]}
};
const GENERIC=[[],["He coaches esports too? Busy guy.","I love the travel photos.","I need to travel more.","This floor feels like a scrapbook."],["He built this from scratch?","SecureDrop looks legit.","Okay, this is actually impressive.","I'm bookmarking this.","The Hall of Fame is a nice touch."],["These skies are unreal.","The cat photos are my favorite.","The lighting up here is great.","I'd buy a print of that one."],["It feels like you could walk right into them.","I stepped into the lake one. My shoes are still dry. How?","The cherry blossom door is my favourite.","Someone said there are postcards hidden in there.","Which one has the lighthouse?"]];
const PERSONAS={
 recruiter:{who:"I'm a tech recruiter, actually. I came for the coffee, but I ended up taking notes on that SecureDrop exhibit.",why:"Honestly? Someone sent me the link to this place. Said there was a portfolio worth seeing.",up:"The projects floor. Salted hashing and replay protection from a student? That's a conversation I want to have.",rec:"Go see the Kronos log parser. That's exactly the kind of work SOC teams do all day."},
 nurse:{who:"I'm a nurse. Night shifts, so this is basically my breakfast.",why:"Best cold brew near the hospital. And it's quiet up on the photography floor.",up:"The sky photos on three. After a long shift, they're really calming.",rec:"The golden hour clouds photo. Trust me."},
 student:{who:"I'm a CS student. Second year, drowning in assignments.",why:"Studying. Well, I'm supposed to be studying.",up:"Projects floor. I'm taking Computing IV next year, so I was scoping out what's coming.",rec:"Look at the Sokoban exhibit. He made a playable game for a class assignment. Wild."},
 dev:{who:"Backend developer. I write APIs and fix things at 2 AM.",why:"Remote work. The Wi-Fi's good and nobody bothers me.",up:"I saw the assembly tokenizer. Writing a state machine in MIPS by hand? Respect.",rec:"Read 'the hard part' on each project card. That's where you see how someone actually thinks."},
 retiree:{who:"Retired engineer. Forty years at the phone company.",why:"I come every morning. Mason knows my order by heart.",up:"The travel photos on the first floor. Reminds me of my own trips.",rec:"Talk to Mason. That man tells the worst jokes, and I love every one."},
 artist:{who:"I'm an illustrator. Mostly book covers.",why:"Inspiration. The light in here is great around sunset.",up:"Third floor, every time. The cat series especially.",rec:"Stand in front of the mosque silhouette for a minute. The colors are unreal."},
 gamer:{who:"I stream games, mostly Valorant. Small channel, but it's growing.",why:"My setup's at home, but the coffee's here.",up:"The esports exhibit on the first floor! He coaches an academy team? That's sick.",rec:"Ask Mason who built this place. It's a good story."}
};
const STREET_LINES=["Is that a museum or a café?","Both, I think.","I heard there's a barista who gives tours.","Brr, cold one tonight."];
const TIPS=[
 ['Fun fact',"Ahmed started college aiming for software engineering. One cybersecurity course changed everything."],
 ['Fun fact',"Ahmed plays on the UMass Lowell Valorant Varsity team and coaches the Academy team."],
 ['Fun fact',"Ahmed was promoted to Shift Supervisor at CVS within a month."],
 ['Fun fact',"Minecraft, and DanTDM's builds, are a big reason Ahmed got into computers."],
 ['Fun fact',"As a kid, Ahmed took apart old desktops just to see what was inside."],
 ['Fun fact',"Ahmed's favorite languages are MIPS, x86 assembly, and C++. Yes, on purpose."],
 ['Fun fact',"SecureDrop hashes every password with scrypt and a unique salt. No plain text, ever."],
 ['Fun fact',"Ahmed streams games from his dorm PC to his phone using Tailscale and Moonlight."],
 ['Fun fact',"Ahmed interned at Boston University School of Medicine, writing Python for an ultrasound application."],
 ['Fun fact',"This whole building is drawn in code. No game engine, just HTML, CSS, and JavaScript."],
 ['Fun fact',"Every photo on the third floor was taken by Ahmed."],
 ['Joke',"Why do programmers prefer dark mode? Because light attracts bugs."],
 ['Joke',"Why did the hacker break up with the firewall? Too many trust issues."],
 ['Joke',"My code doesn't have bugs. It has undocumented features."],
 ['Joke',"I'd tell you a joke about 2FA, but you'd have to confirm it on another device first."],
 ['Joke',"Why was the elevator so good at networking? It always took things to the next level."],
 ['Joke',"A SQL query walks into a bar, walks up to two tables, and asks: mind if I join you?"]
];
const JOKES=[
 "Why do Java developers wear glasses? Because they can't C sharp.",
 "I'd tell you a UDP joke, but I'm not sure you'd get it.",
 "There are 10 kinds of people in this world. Those who understand binary, and those who don't.",
 "A SQL query walks into a bar, walks up to two tables, and asks: mind if I join you?",
 "My password is 'incorrect.' That way, when I forget it, the computer just tells me.",
 "Why was the computer cold? It left its Windows open.",
 "How many programmers does it take to change a light bulb? None. That's a hardware problem.",
 "I tried telling a TCP joke. I kept repeating it until somebody acknowledged it.",
 "Somebody tried to brute force the tip jar earlier. Locked out after three attempts. Strong policy.",
 "Why do SOC analysts drink so much coffee? Because the logs never sleep. And neither do they.",
 "Got an email saying I won a free espresso machine. The only thing brewing was malware.",
 "Why did the developer go broke? He used up all his cache.",
 "I'd make a joke about recursion, but first I'd have to make a joke about recursion.",
 "Debugging is like being the detective in a crime movie where you're also the murderer."
];
const MASON_EXTRA={elevator:"Going up! Hold on to the rail.",arrive:"Here we are. After you.",welcome_back:"Welcome back!",over_here:"Over here!",tour_cancel:"No problem. I'll be at the counter if you need me.",elev_hint:"Elevator's in the back, past the tables."};
const CONVOS={
 mason:{hi:"Pull up a stool. Nobody's in line, so I'm all yours.",again:"Back for more of my wisdom? Bold choice.",more:["What else is on your mind?","Go on, I've got time between orders."],bye:"Alright, go see the floors. I'll know if you skip one. I always know.",
  topics:[
   ["How long have you run this place?",[["Six years now. Started with one espresso machine and a dream. The machine broke on day two.","Oh no."],["I made pour-overs by hand for a whole month. People thought it was a fancy artisanal thing. I let them think that.","Smart move."],["Then the gallery opened upstairs, and now I get to give tours too. Best job in the city. Don't tell Theo, he'll ask for a raise.","Ha! My lips are sealed."]]],
   ["What's your favorite exhibit?",[["Tough one. I'm biased toward SecureDrop. I've given that speech a hundred times and it still gets me.","Why that one?"],["Because it's the project where he figured out what he wanted to do with his life. You can feel it on that card.","That's a nice way to put it."],["But between us? The cat photos. I've named every one of those cats. The Watcher is Gerald. Don't ask.","Gerald?!"]]],
   ["What's the hardest part of the job?",[["Remembering everyone's order. The hot water guy, the triple oat, Priya's secret cardamom thing.","Sounds like a lot."],["I keep it all in my head. Theo says I should use a database. I told him I am the database.","Ha!"],["Ahmed pointed out my system has no backups and no access control. He's not wrong. If I forget, the whole café goes down.","A single point of failure."]]],
   ["Any life advice?",[],masonAdvice]
  ]},
 priya:{hi:"Oh hey! Welcome in. I'm Priya. I make the drinks, Mason makes the noise.",again:"Back again! You're officially becoming a regular. I like that.",more:["Okay, what else? I've got a minute before the next rush.","Ask away. The espresso machine needs a breather anyway."],bye:"Go explore! Then come back and tell me which floor you liked best. I'm keeping score.",
  topics:[
   ["How'd you end up working here?",[["Honestly? I started as a customer. I sat at that corner table every day studying for my nursing exams.","No way."],["Mason noticed I kept remaking my own latte when the art came out ugly. One day he handed me an apron and said, 'You clearly care more than I do.'","Ha! Did you take it?"],["Obviously. Best decision I ever made. Still studying, still here, still fixing latte art.","That's awesome."]]],
   ["What's the secret to a good latte?",[["Okay, you asked, so you're getting the full lecture.","I'm ready."],["Milk temperature is everything. Too hot and it tastes flat. You want it just warm enough that you can barely hold the pitcher.","Huh, I never knew that."],["Then you pour slow, close to the cup, and wiggle at the end. That's the heart. Took me three hundred tries. I counted.","Three hundred?!"],["Three hundred and twelve. Mason drank most of the failures. He says that's why he's so energetic.","That explains a lot."]]],
   ["Have you been upstairs?",[["On my breaks, yeah. The projects floor is my favorite, even if half of it goes over my head.","Which one gets you?"],["SecureDrop. Someone explained hashing to me with coffee. The hash is like a drink you can't turn back into the recipe.","That's a great way to put it."],["And the salt means everyone gets a secret ingredient, so two people with the same password still get different drinks. I think about that way too much.","Honestly, same."]]],
   ["What's your go-to drink?",[["Cardamom latte. It's not on the menu. It's a secret menu thing.","There's a secret menu?"],["There is now. You just found out about it. Congratulations, you're officially one of us.","I'm honored."],["Ask Mason for 'the Priya special' and watch him pretend to be annoyed. He secretly loves it.","I'm definitely doing that."]]]
  ]},
 theo:{hi:"Hey hey! Theo. I run the register, the playlist, and occasionally the vibes.",again:"My favorite customer is back! Don't tell the others.",more:["What else you got?","I'm all ears. The line's short for once."],bye:"Catch you later! Next one's on me. Kidding. Mostly.",
  topics:[
   ["How's the job?",[["Honestly? The best. You meet everybody. Students, nurses, and a guy who only orders hot water. Every single day.","Hot water?"],["Every day. And he tips a dollar. I've stopped asking questions. He seems happy.","Respect to him."],["That's the thing about this place. Everyone's welcome. Even the hot water guy. Especially the hot water guy.","I love that."]]],
   ["What's on the playlist?",[["Lofi, mostly. Mason wanted jazz, Priya wanted indie, so I compromised and picked what I wanted.","That's not a compromise."],["It's a compromise between me and me. And I won. Big day for me.","Ha!"],["Real talk though, if anyone plays that piano, I turn the speakers off. Live music wins every time. Go try it.","Maybe I will."]]],
   ["Ever been upstairs?",[["Third floor's my spot. The cat photos. There's one where the cat stares right into the camera like it owes him money.","The Watcher!"],["Yes! That one! It's my phone background. Don't tell Ahmed. Actually, do. He should know he's famous.","I'll pass it on."],["And the About Me floor surprised me. He's a shift supervisor too? Anyone who survives retail is family. We're in the same club.","Retail veterans unite."]]],
   ["Any tips for a first-timer?",[["Three things. One: get the cold brew. Two: take the elevator, it's a whole experience. Three: talk to people. Everybody here has a story.","That's solid."],["Oh, and four: if Mason offers a tour, say yes. He practices his lines in the mirror. I've seen it.","Ha, really?"],["Every morning. 'This whole place started with a kid watching DanTDM...' He gets emotional. It's beautiful.","Now I have to take the tour."]]]
  ]},
 ruth:{hi:"Oh, hello, dear. I'm Ruth. I taught high school for thirty-one years, so forgive me if I start grading things.",again:"Back to visit an old lady? You're sweet.",more:["What else is on your mind, dear?","Go on, ask me anything. I've got nowhere to be."],bye:"Off you go, dear. And stand up straight. You're wearing a suit, make it count.",
  topics:[
   ["What do you think of this floor?",[["I love it. Most portfolios are all business. This one tells you who the person actually is.","How so?"],["Look around. Varsity esports, coaching, running shifts at a pharmacy. That's a young man who shows up for people.","He does a lot."],["He does. And in my experience, the students who teach others end up understanding things best. He coaches. That tells me plenty.","That's a great point."]]],
   ["What did you teach?",[["Chemistry. Thirty-one years of convincing teenagers the periodic table is beautiful.","Did it work?"],["Sometimes! Every few years one of them would light up, and that made all the others worth it. Like a reaction finally catching.","That's lovely."],["A few went into computing, actually. I always told them: curiosity first, the job comes later. Seems like that's how this young man did it too.","Seems like it."]]],
   ["Which photo is your favorite?",[["The airport in Garowe. That gold grass against the blue sky. My late husband would have loved it. He was a painter.","I'm sorry."],["Oh, don't be. He'd be thrilled I'm out looking at art instead of sitting at home. He always said, 'Ruth, colors don't look at themselves.'","He sounds wonderful."],["He was. And whoever took that photo understands color. You don't learn that. You either notice it or you don't.","Ahmed took all of them."]]],
   ["Any advice for someone starting out?",[["You're asking a teacher for advice? Pull up a chair, dear, this may take a while.","I've got time."],["Write down what went wrong, not just what went right. He does that on every project card. 'The hard part.' That's how you actually grow.","I noticed that too."],["And be kind to people while you're climbing. The world is small. Your coworkers today are your references tomorrow.","I'll remember that."]]]
  ]},
 kai:{hi:"Yo! Kai. I came for the esports exhibit and I've been standing here for twenty minutes.",again:"Ayy, you're back! Queue up, let's talk.",more:["What else, what else?","Hit me. I'm locked in."],bye:"GG, my friend. Go check out the rest. And tell him Kai says what's up.",
  topics:[
   ["What's so good about the esports exhibit?",[["Bro, he's on varsity AND coaches the academy team. That's like two jobs on top of school.","I didn't think of it that way."],["And coaching is so underrated. You watch VODs, point out mistakes without making people feel bad, and keep everyone calm when they're tilted.","Sounds like management."],["That's literally what it is! And SOC work is staying calm while alerts are going off. It's the same skill. The exact same skill.","That's a cool connection."]]],
   ["What do you play?",[["Mostly Valorant, a little Minecraft when I need to chill. I stream on weekends. Like nine viewers. Ten if my mom's watching.","That counts!"],["She's my biggest fan. She types 'good job sweetie' in chat every time I get a kill. My viewers like her more than me.","Ha!"],["Honestly, that's the dream though. Build something people enjoy. This whole building feels like that. Like someone built a world just to share it.","That's exactly the idea."]]],
   ["Did you see the Building Worlds panel?",[["The DanTDM one? Bro. I grew up on DanTDM too. The lab, the diamond minecart, all of it.","Same for a lot of people."],["Exactly! And now he's building actual worlds in code. That's the dream ending. Kid watches builds, kid becomes a builder.","Full circle."],["Full circle. I'm inspired. I'm going home to learn to code. Or play one more game first. Probably one more game first.","Classic."]]],
   ["Could you beat him in a 1v1?",[["Okay, honestly? I tell everybody yes. Out loud. Very confidently.","And in reality?"],["In reality, he coaches people and I play with my mom in chat. So statistically... I'd get cooked.","Respect for admitting it."],["But if he ever wants to run it, tell him Kai's ready. I'll warm up for three hours first. It'll be a whole event.","I'll let him know."]]]
  ]},
 dana:{hi:"Hi. Dana. I run a security operations team, so I'm here half for fun and half scouting. Mostly scouting.",again:"You again. Good. I like people who come back for a second look.",more:["What else would you like to know?","Go ahead. I've got a few minutes before my next meeting."],bye:"Good talk. If he ever wants a mock interview, I'm around. Tough, but fair.",
  topics:[
   ["What do you think of SecureDrop?",[["Honestly, I'm impressed. Not because it's perfect, but because of what he chose to care about.","What do you mean?"],["Salted scrypt hashing, a fresh key for every file, replay protection with sequence numbers. Most students forget replay attacks exist. He didn't.","That's a good sign?"],["A great sign. And he wrote his own roadmap: keys shouldn't travel with the file, use constant-time comparisons. Knowing your weak spots is half the job.","So you'd hire him?"],["I'd interview him, and I'd ask about the hard parts, because that's where you learn how someone thinks. Then, probably, yes.","High praise."]]],
   ["What does a SOC analyst actually do?",[["Picture a hundred smoke alarms, and ninety-eight of them are burnt toast. Your job is finding the two real fires, fast.","That sounds stressful."],["It can be. You dig through logs, rebuild timelines, figure out what happened and when. That's why the log parser in the lounge caught my eye.","The Kronos one?"],["Yes. Pairing boot starts with completions and flagging the ones that never finished? That's incident triage in miniature.","He'd love hearing that."]]],
   ["What should he work on next?",[["More blue team work. Set up a SIEM in a homelab, feed it logs, write some detection rules. Show me you can catch something.","He already has a homelab."],["Then he's halfway there. Certifications help, Security+ is a good start. But hands-on labs matter more to me than paper.","Good to know."],["And keep writing things up like these cards. Clear writing is underrated in security. Executives read incident reports, not just engineers.","That makes sense."]]],
   ["How did you get into security?",[["Help desk. Resetting fifty passwords a day. Then I noticed a pattern: the same accounts locking out at the same time every night.","Uh oh."],["Uh oh is right. Someone was brute-forcing them. I flagged it, got pulled into the investigation, and never left security.","Great origin story."],["Everyone in this field has one. The moment you realize you care about the bad guys not winning. Sounds like SecureDrop was his.","It was."]]]
  ]},
 marcus:{hi:"Hey. Marcus. Software engineer, eight years. I came for coffee and stayed to code review the walls.",again:"Back for round two? Cool, I've got more opinions.",more:["What's next?","Shoot. I have opinions on basically everything."],bye:"Alright, back to judging variable names. Good chatting with you.",
  topics:[
   ["What do you think of the tokenizer?",[["A finite state machine in MIPS assembly. By hand. With function pointers. I'd have reached for Python in five minutes.","Is that impressive?"],["Very. In assembly you can't hide. Every register, every stack frame, you manage yourself. You learn what the machine is actually doing.","And the bug fix?"],["Best part. He found a clobbered register after he turned it in, and fixed it anyway. Nobody was grading that. That's character.","Agreed."]]],
   ["What's your take on this site?",[["No framework. Just HTML, CSS, JavaScript, and a hand-written canvas engine. Part of me wants to say 'just use React.'","And the other part?"],["The other part respects it. Building without a framework means you actually understand the browser. Rendering, input, timing.","Makes sense."],["Also, the elevator has a real queue. It waits for other passengers. I spent ten minutes testing it. Don't tell my manager.","Your secret's safe."]]],
   ["Any tips for writing better code?",[["Name things like the next reader is tired and grumpy. Because it'll be you, at 2 AM.","Ha, fair."],["Small functions. Write tests before you think you need them. Delete code without fear. Version control remembers it for you.","Good rules."],["And read other people's code. Every card here has 'the hard part.' That's him code reviewing himself. More people should do that.","I like that."]]],
   ["Software engineering or security?",[["Classic debate. Honestly, I tried to recruit him to the software side in my head while reading the AniPlayer card.","Did it work?"],["No. Even on the graphics projects, he writes about how things break. That's a security brain. You can't turn it off.","So security wins?"],["Security wins. But the best security people can also build, and he clearly can. That combo is rare. I'm a little jealous.","High praise."]]]
  ]},
 lena:{hi:"Oh, hi! Sorry, I'm Lena. I'm a sophomore and I'm kind of freaking out about these projects. In a good way.",again:"Hey! You're back! I've been taking notes, look.",more:["Okay, okay, what else?","Ask me something! I love talking about this stuff."],bye:"I'm going to go stare at the Sokoban card again. Thanks for talking with me!",
  topics:[
   ["Why are you freaking out?",[["I'm taking Computing IV next year, and these are the assignments. The DNA one, the Markov one... I'm scared and excited.","You'll be fine."],["Look at the cards though. Every one has 'the hard part,' and he got stuck too! A newline broke his Sokoban. That's so relatable it's comforting.","Everyone gets stuck."],["Exactly! It makes it feel possible. He's not a genius who never had bugs. He just kept going. I can do that.","You definitely can."]]],
   ["Which project is your favorite?",[["DNA alignment. Just reading the card made dynamic programming click for me.","How?"],["He measured memory use against the 4N² formula and it matched within one percent. He checked the math against reality! I didn't know you could do that.","That's real engineering."],["Right?! And the biggest test files were too big for his laptop, exactly like the math predicted. The math was right AND the laptop suffered. Beautiful.","Poor laptop."]]],
   ["What are you studying?",[["Computer science, but I keep switching between AI and security. Every week I change my mind.","Which way are you leaning?"],["After this floor? Security. Replay attacks! I didn't know that was a thing until yesterday.","It's a rabbit hole."],["The best kind. I'm joining my school's cyber club next week. Okay, I'm really doing it. You're my witness.","I'll hold you to it."]]],
   ["Any tips you've picked up here?",[["Build stuff outside of class. The homelab, the handheld, this whole building. None of that was homework.","Good point."],["Document everything. Screenshots, what broke, what you learned. Future you needs it for interviews.","Smart."],["And make it fun. He turned his portfolio into a building with a café and a cat. Nobody's going to forget that.","Definitely not."]]]
  ]},
 sofia:{hi:"Hello. Sofia. I shoot weddings for money and skies for love. Mostly skies, honestly.",again:"You came back. Good taste brings people back.",more:["What else? I could talk about light all day.","Ask me anything. I'm in a photography mood."],bye:"Go look at the skies once more before you leave. They change every time you look.",
  topics:[
   ["What do you think of the collection?",[["He has an eye for skies. Every series up here has one. Mackerel clouds, golden hour, a sunset silhouette. He looks up a lot.","Is that rare?"],["More than you'd think. Most people photograph what's in front of them. Looking up is a habit. It means you notice what everyone else walks past.","I like that."],["My only note? I'd crop the plaza shot tighter. But maybe all that empty sky is the point. Maybe he's right and I'm wrong. Don't repeat that.","Your secret's safe."]]],
   ["How do you get a good silhouette?",[["Shoot straight into the brightest part of the sky and let your subject go dark. Don't light it. Let the shape do the talking.","Like the mosque photo."],["Exactly like that one. And timing matters. You get maybe ten minutes where the sky goes purple and pink. Miss it and it's just gray.","Ten minutes?"],["Ten minutes. That's why every photographer has been late to dinner at least once. 'Sorry, the sky was doing something.'","Ha! Relatable."]]],
   ["What about the cat photos?",[["The cats are my favorite thing on this floor. Getting a street cat to hold eye contact takes patience and luck in equal parts.","The Watcher, right?"],["The Watcher. That look says, 'I know what you did.' Then in the next frame it's grooming like nothing happened. Three acts, three frames.","I didn't see it that way."],["That's what a series is for. One photo is a moment. Three is a story. I'd bet he sequenced those on purpose.","He did."]]],
   ["Any tips for a beginner?",[["Use what you have. These were shot on a phone, and look at them. The camera matters far less than your eye.","Really?"],["Really. Learn to wait. Learn where the light is coming from. Take the shot even if you feel silly standing there.","Got it."],["And travel with your eyes open. Airports, roads, rooftops. Some of the best photos in this building are from places in between.","Good advice."]]]
  ]},
 omar:{hi:"Peace! Omar. I'm the guy who stops in the middle of the sidewalk to look at clouds. You've probably walked around me.",again:"Back again! Look up, my friend, look up.",more:["What else is on your mind?","Ask away. The clouds aren't going anywhere. Well, they are, but slowly."],bye:"Go well, my friend. And look up on your way out.",
  topics:[
   ["What's a mackerel sky?",[["See the rippled clouds in the minaret photo? Like fish scales? That's a mackerel sky. Altocumulus, if you want to sound fancy.","Cool name."],["Sailors used to say, 'Mackerel sky, not long dry.' It usually means the weather is about to change.","Is that true?"],["Often, yeah! And he caught a perfect one, with the minaret tucked in the corner. That framing is clean.","It's a great shot."]]],
   ["Why do you love skies so much?",[["Because they're never the same twice. You can walk the same street every day, but the sky above it is brand new.","That's beautiful."],["My grandfather taught me that. Every evening he sat outside with tea, just watching. I thought he was bored. Now I get it.","He sounds wise."],["He was. These photos remind me of those evenings. Golden light, a minaret, rooftops. It feels like home, in a way.","I'm glad they do."]]],
   ["Have you seen the other floors?",[["The travel photos on the first floor! Bosaso, Garowe, Dubai. That Garowe shot with the gold grass and deep blue sky? A perfect day.","They're great."],["The projects floor mostly went over my head. But the security guard told me SecureDrop guards itself, and I laughed for a solid minute.","Reyes is funny."],["She is. This whole building is like that. Every floor has its own personality, but it all fits. Like a good sky. Many layers.","Well said."]]],
   ["Any sky-watching tips?",[["Golden hour: right after sunrise and right before sunset. Everything glows. Even parking lots look like paintings.","I'll look for it."],["And right after a storm. The clouds break up into dramatic shapes with light pouring through. Best skies of the week.","Noted."],["And here's a secret: the windows in this building follow the real time and weather. Come back at night. The city lights are something else.","I'll come back."]]]
  ]},
 reyes:{hi:"Evening. Officer Reyes, building security. Relax, you're not in trouble. Unless you touch the paintings.",again:"You again. Don't worry, you're on the nice list.",more:["Anything else?","Go ahead. It's a quiet shift."],bye:"Back to my rounds. Enjoy the exhibits, and stay behind the rope.",
  topics:[
   ["What's it like guarding a museum?",[["Mostly quiet. Lots of walking, lots of telling people not to lean on the velvet rope.","Do people lean on it?"],["Every day. One guy tried to take a selfie inside the rope with SecureDrop. I let it slide. He looked so happy.","That's kind of you."],["Don't spread that around. I have a reputation. Firm, but fair. Mostly fair.","My lips are sealed."]]],
   ["Do you understand SecureDrop?",[["I asked for an explanation in security guard terms, and honestly, it made total sense.","How does it work?"],["Your password is like an ID badge, but the building never keeps a copy of the badge. Just a fingerprint it can check. Steal the records, and you still can't make badges.","That's clever."],["And replay protection is me noticing the same badge swiped twice in a row. Second swipe? Denied. I do it with eyes. He does it with math.","Same job, different tools."]]],
   ["Ever had a real incident here?",[["Once. Someone tried to sneak into the café after closing. Turned out to be Mason. He forgot his keys and wanted to finish a croissant.","Ha! Mason!"],["He told me it was a 'security test.' I wrote it up anyway. It's on his permanent record. He brings it up every week.","Of course he does."],["That's what I like about this place. The biggest threat is a barista and a pastry. I'll take it.","Sounds peaceful."]]],
   ["Is Ahmed a good fit for security?",[["Good fit. People think security is all hackers and screens, but half of it is paying attention and staying calm.","Like your job."],["Exactly like my job. I watch hallways, he'll watch networks. Same instinct: notice what doesn't belong.","I like that comparison."],["And someone who coaches a team and runs shifts knows how to keep people calm during an incident. That matters more than people think.","It really does."]]]
  ]},
 jun:{hi:"Oh! Hi. Sorry, I'm Jun. I'm drawing a house in Somalia, from the Garowe photos. Want to see? It's not done yet.",again:"You're back! Look, I got the arches in since last time.",more:["What else? I can talk and draw at the same time. Mostly.","Ask me anything. Just don't bump my elbow."],bye:"Okay, back to my house. Come back later and see if I finished the gate!",
  topics:[
   ["What are you drawing?",[["A house in Garowe. Flat roof, arched windows, a painted gate, warm walls with that turquoise trim. It's so cheerful.","Why that one?"],["Because somebody picked every one of those colors. You can tell the family loves it. I draw the pencil lines first, then wash the paint in one block at a time.","Makes sense."],["The light is the hard part. Everything is bright, so the shadows do all the work. When it's done I turn the page and start again. It's never the same house twice.","That's a great lesson."]]],
   ["Why do you sketch here?",[["Free reference, good lighting, and a cat. That's my whole list.","Good list."],["Byte sits next to me sometimes. I tried drawing him, but he moves every time I get his ears right. Every single time.","Cats are like that."],["I think he does it on purpose. Artistic sabotage. Honestly, I respect it.","Ha!"]]],
   ["What do you study?",[["Illustration, second year. People always ask if I'm worried AI will take my job.","Are you?"],["A little. But then I come here and see a CS student who built this whole building by hand when he could have used a template. It reminds me why people make things.","That's a nice way to see it."],["Making things yourself means something. Even when it's slower. Maybe especially when it's slower.","I agree."]]],
   ["Any composition tips from these photos?",[["So many. Look at the minaret. It's in the corner, not the middle. That gives the sky room to breathe.","Huh, I see it."],["And the escalator shot uses diagonal lines to pull your eye up. Painters have used that trick for hundreds of years.","He's got an eye."],["He does. I'm stealing all of it. That's how art works. You borrow from people you admire, then make it yours.","Ha, fair."]]]
  ]},
 byte:{hi:"*Byte looks up at you and slowly blinks.* Mrrp.",again:"*Byte recognizes you and trots over.* Mrrow!",more:["*Byte waits, tail swishing.*","*Byte sits and stares, expectantly.*"],bye:"*Byte gives you one slow blink, which is cat for 'I trust you,' and goes back to his nap.*",
  topics:[
   ["Pet Byte",[["*You pet Byte. He leans into your hand and purrs like a tiny engine.*","Aww."],["*He headbutts your hand. That's cat for 'you may continue.'*","Keep petting."],["*After exactly four more pets, he decides that's enough and flops over dramatically.* Mrrp.","Fair enough."]]],
   ["Ask Byte about the cat photos",[["*Byte looks at the photo of the Watcher, then back at you, unimpressed.*","Is that a relative?"],["*He sneezes. Possibly a yes. Possibly allergies.*","Ha."],["*He sits below the photo and copies the pose exactly. He knows what he's doing.*","Iconic."]]],
   ["Offer Byte a treat",[["*You don't actually have a treat. Byte knows. Byte always knows.*","Sorry, buddy."],["*He stares at your empty hand, then at you, then toward the café downstairs. Message received.*","I'll ask Priya."],["*He follows you two steps, gets distracted by absolutely nothing, and wanders off.* Mrow.","Cats."]]]
  ]}
};
const SONGS=[
 ({title:'Lobby Waltz',by:'original café tune',bpm:100,
  rh:'D5 A5 C6 A5 C6 F5 C6 A5  B4 F5 A5 F5 A5 E5 A5 F5  B4 G5 B5 G5 B5 E5 B5 G5  C#5 G5 A#5 G5 A#5 E5 A#5 G5'.replace(/(\S+)/g,'$1:.5'),
  lh:'D2+D3:4 G2+G3:4 C2+C3:4 A2+A3:4',lv:.1}),
 ({title:'Für Elise',by:'Ludwig van Beethoven',bpm:300,
  rh:'E5 D#5 E5 B4 D5 C5  A4:3 C4 E4 A4  B4:3 E4 G#4 B4  C5:3 E4 E5 D#5  E5 D#5 E5 B4 D5 C5  A4:3 C4 E4 A4  B4:3 E4 C5 B4  A4:4 E5 D#5',
  lh:'r:6  A2 E3 A3 r:3  E2 E3 G#3 r:3  A2 E3 A3 r:3  r:6  A2 E3 A3 r:3  E2 E3 G#3 r:3  A2 E3 A3 r:3',lv:.08}),
 ({title:'Gymnopédie No. 1',by:'Erik Satie',bpm:70,
  rh:'r:12  r F#5 A5  G5 F#5 C#5  B4 C#5 D5  A4:3  F#4:6  r:6',
  lh:'G2 B3+D4+F#4:2  D2 A3+C#4+F#4:2  G2 B3+D4+F#4:2  D2 A3+C#4+F#4:2  G2 B3+D4+F#4:2  D2 A3+C#4+F#4:2  G2 B3+D4+F#4:2  D2 A3+C#4+F#4:2  G2 B3+D4+F#4:2  D2 A3+C#4+F#4:2  G2 B3+D4+F#4:2  D2 A3+C#4+F#4:2',lv:.06,rv:.12}),
 ({title:'The Entertainer',by:'Scott Joplin',bpm:330,
  rh:'E5 C6:2 E5 C6:2 E5 C6:7  C6 D6 D#6 E6 C6 D6 E6:2 B5 D6:2 C6:4 D5 D#5',
  lh:'C3:2 E3+G3+C4:2 G2:2 E3+G3+C4:2  C3:2 E3+G3+C4:2 G2:2 E3+G3+C4:2  C3:2 E3+G3+C4:2 G2:2 E3+G3+C4:2  G2:2 F3+B3+D4:2 C3:2 E3+G3+C4:2',lv:.07}),
 ({title:'Hungarian Dance No. 5',by:'Johannes Brahms',bpm:126,
  rh:'C#4:1.5 F#4:.5  A4:1.5 F#4:.5  E#4:1.5 F#4:.25 G#4:.25  A4:2  B3+D4:1.5 C#4+E#4:.25 D4+F#4:.25  A3+C#4:1 r:1  B3:.25 A3:.25 G#3:.25 A3:.25 A3:.75 C#4:.25  F#3:2  C#4+C#5:1.5 F#4+F#5:.25 A4+A5:.25  C#5+C#6:1.5 A4+A5:.5  B4+E#5+G#5:1.5 A4+A5:.25 B4+B5:.25  F#5+A5+C#6:2  F#4+A4+C#5:2',
  lh:'F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 C#2:.5 E#3+G#3+B3:.5 G#2:.5 E#3+G#3+B3:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 B1:.5 B3+D4+F#4:.5 F#2:.5 B3+D4+F#4:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 C#2:.5 E#3+G#3+B3:.5 G#2:.5 E#3+G#3+B3:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 C#2:.5 E#3+G#3+B3:.5 G#2:.5 E#3+G#3+B3:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5 F#2:.5 A3+C#4:.5 C#3:.5 A3+C#4:.5',lv:.06,rv:.11}),
 ({title:'Symphony No. 40',by:'Wolfgang Amadeus Mozart',bpm:210,
  rh:'Eb5:.5 D5:.5 D5:1 Eb5:.5 D5:.5 D5:1 Eb5:.5 D5:.5 D5:1 Bb5:2 Bb5:.5 A5:.5 G5:1 G5:.5 F5:.5 Eb5:1 Eb5:.5 D5:.5 C5:1 C5:2  D5:.5 C5:.5 C5:1 D5:.5 C5:.5 C5:1 D5:.5 C5:.5 C5:1 A5:2 A5:.5 G5:.5 F#5:1 F#5:.5 Eb5:.5 D5:1 D5:.5 C5:.5 Bb4:1 Bb4:2',
  lh:[['G2+D3+Bb3',16],['C3+Eb3+G3',8],['D3+F#3+A3',8],['D3+F#3+C4',16],['G2+D3+Bb3',16]].map(([c,n])=>Array(n).fill(c+':.5').join(' ')).join(' '),lv:.05,rv:.11}),
 ({title:'Eine kleine Nachtmusik',by:'Wolfgang Amadeus Mozart',bpm:120,rh:'r:1',lh:'r:1'}),
 ({title:'Piano Sonata No. 16',by:'Wolfgang Amadeus Mozart',bpm:120,rh:'r:1',lh:'r:1'}),
 ({title:'Rondo alla Turca',by:'Wolfgang Amadeus Mozart',bpm:470,
  rh:'C5:2 r:2 D5 C5 B4 C5  E5:2 r:2 F5 E5 D#5 E5  B5 A5 G#5 A5 B5 A5 G#5 A5  C6:4 A5:2 B5:2  C6:2 B5:2 A5:2 G#5:2  A5:2 E5:2 F5:2 D5:2  C5:4 B4:3 A4  A4:4 B4 A4 G#4 A4',
  lh:'A2:2 C4+E4:2 C4+E4:2 C4+E4:2  A2:2 C4+E4:2 C4+E4:2 C4+E4:2  A2:2 C4+E4:2 A2:2 C4+E4:2  A2:2 C4+E4:2 C4+E4:2 C4+E4:2  A2:2 C4+E4:2 E2:2 B3+E4:2  D3:2 F3+A3:2 D3:2 F3+A3:2  E2:2 G#3+B3:2 E2:2 G#3+D4:2  A2:2 C3+E3:2 r:4',lv:.07}),
 ({title:'Ode to Joy',by:'Ludwig van Beethoven',bpm:120,
  rh:'E5 E5 F5 G5  G5 F5 E5 D5  C5 C5 D5 E5  E5:1.5 D5:.5 D5:2  E5 E5 F5 G5  G5 F5 E5 D5  C5 C5 D5 E5  D5:1.5 C5:.5 C5:2',
  lh:'C3+G3:2 C3+G3:2  G2+D3:2 G2+D3:2  C3+G3:2 C3+G3:2  G2+D3:2 G2+D3:2  C3+G3:2 C3+G3:2  G2+D3:2 G2+D3:2  C3+G3:2 C3+G3:2  G2+D3:2 C3+G3:2',lv:.08}),
 ({title:'In the Hall of the Mountain King',by:'Edvard Grieg',bpm:120,rh:'r:1',lh:'r:1'}),
 ({title:'The Blue Danube',by:'Johann Strauss II',bpm:120,rh:'r:1',lh:'r:1'}),
 ({title:'Waltz of the Flowers',by:'Pyotr Ilyich Tchaikovsky',bpm:120,rh:'r:1',lh:'r:1'})
];
const FULL={'Waltz of the Flowers':['flowers','from The Nutcracker · easy piano version · public domain'],'Für Elise':['elise','public domain'],'Gymnopédie No. 1':['gymno','public domain'],'The Entertainer':['ent','public domain'],'Hungarian Dance No. 5':['hungarian','public domain'],'Symphony No. 40':['sym40','1st movement · piano reduction · public domain'],'In the Hall of the Mountain King':['king','Grieg\'s own piano version · public domain'],'The Blue Danube':['danube','piano reduction · score encoding by Signature Sound Vienna, mdw, CC BY 4.0'],'Rondo alla Turca':['turca','public domain'],'Ode to Joy':['ode','public domain'],'Eine kleine Nachtmusik':['nacht','1st movement · public domain'],'Piano Sonata No. 16':['k545','1st mvt · score by A. Sierra, Mutopia Project, CC BY-SA 3.0']};
const CREW_TALK={
 nathan:{hi:["Evening. I'm Nathan. I run the juice bar and I keep the top of that board warm.","Back again. What'll it be?"],cold:"Oh. It's you.",warm:"There's my favorite regular. The usual?",
  q:[["Mason says you built this whole place. That true?",[["Every pixel of it.",1,"Then the first one's on the house. Respect."],["I had help from a lot of coffee.",0,"Ha. Didn't we all."],["Obviously. Try to keep up.",-1,"Big talk. We'll see how it holds up at the piano."]]],
     ["I haven't lost a roulette to a guest this month, you know.",[["Any tips for a beginner?",1,"Watch the line, not the notes. That one's free."],["Maybe I'll try it later.",0,"The piano's not going anywhere."],["That streak ends tonight.",-1,"Put it on the board, then."]]]],
  pre:{c:"No mercy tonight.",n:"Good luck. You'll need a little.",w:"Don't you dare go easy on me."},win:{c:"...Fine. You earned that one.",n:"Clean playing. Well done.",w:"Ha! I taught you too well."},lose:{c:"Told you. The board doesn't lie.",n:"Close one. Come back for a rematch.",w:"You made me work for it. Next one's yours."}},
 ronak:{hi:["Hi, I'm Ronak. If a plate lands on your table tonight, that was me.","Hey again! Need anything?"],cold:"Table for one, I assume.",warm:"My favorite table! I mean guest. I mean, hi.",
  q:[["Table six just sent back a soup for being 'too soup'. How's your night going?",[["Better than yours. Hang in there.",1,"Thank you. Somebody gets it."],["Can't complain.",0,"Lucky you."],["Sounds like a you problem.",-1,"Wow. Okay. Noted."]]],
     ["I practise on that piano after closing. Don't tell Celeste.",[["Your secret's safe with me.",1,"Knew I could trust you."],["How late is closing?",0,"Late. Very late."],["I'm telling her right now.",-1,"You wouldn't. ...Would you?"]]]],
  pre:{c:"I've been waiting for this.",n:"Let's keep it friendly.",w:"Whatever happens, we're still cool, right?"},win:{c:"Beginner's luck.",n:"Okay, you can play. Respect.",w:"That was beautiful. I'm not even mad."},lose:{c:"That's for the soup comment.",n:"Good game. Really.",w:"Don't worry, you'll get me next time."}},
 nick:{hi:["Nick. New here, so if I walk into a wall, no you didn't see that.","Oh hey! I remembered your face this time."],cold:"Um. Hi.",warm:"Hey hey! You came back!",
  q:[["First week. Mason keeps saying 'you'll get it'. Do I look like I'm getting it?",[["You're doing great, Nick.",1,"Seriously? That made my whole shift."],["Everyone starts somewhere.",0,"Yeah. True."],["Not even a little.",-1,"...Cool. Cool cool cool."]]],
     ["They say whoever tops the board gets free smoothies for life. Is that a real rule?",[["Let's both go for it.",1,"Deal. Race you there."],["No idea. Ask Nathan.",0,"He just laughs when I ask."],["It's real, and it's mine.",-1,"Guess I'm paying forever, then."]]]],
  pre:{c:"I'm not scared of you. Much.",n:"Go easy, it's my first week!",w:"This is gonna be fun either way."},win:{c:"Yeah. Figures.",n:"Whoa. You're really good.",w:"That was awesome! Teach me that last part?"},lose:{c:"Ha! In your face! ...Sorry.",n:"Wait, I won? I WON?",w:"I can't believe it. Still friends?"}},
 elio:{hi:["Elio. I have played this room for thirty years. The piano and I have an understanding.","Ah. The one who listens."],cold:"Hm.",warm:"My friend. Sit close tonight, the acoustics are kinder there.",
  q:[["Tell me. What do you hear when I play?",[["Somebody who loves it.",1,"...Yes. That is the right answer."],["Honestly? Mostly the notes.",0,"A beginning. The rest comes with time."],["A few wrong ones.",-1,"There are no wrong notes. Only brave ones. Mostly."]]],
     ["The young ones want fast. Fast is easy. Do you know what is hard?",[["Playing it slow and meaning it.",1,"You have been paying attention."],["Remembering all those notes?",0,"Ha. That too, at my age."],["Losing to me later?",-1,"We shall see what the keys have to say."]]]],
  pre:{c:"I will not be gentle.",n:"Let us give them a show.",w:"Play well. That is all I ask of a friend."},win:{c:"Hm. Again, another night.",n:"Bravo. Truly.",w:"The student passes the teacher. I could not be prouder."},lose:{c:"Thirty years. Remember that.",n:"You have the hands. Now find the patience.",w:"One day you will beat me, and I will buy the mango juice."}},
 celeste:{hi:["Welcome to the Encore Room. I'm Celeste, and I run the stage.","Welcome back. The room missed you."],cold:"Yes?",warm:"Our headliner returns!",q:[],
  pre:{c:"I announce the winners. Tonight I'll be one.",n:"The host plays too, you know.",w:"I've wanted to play you all week."},win:{c:"Don't let it go to your head.",n:"And the crowd goes wild. Deservedly.",w:"I couldn't have announced a better winner."},lose:{c:"And THAT is how it's done.",n:"A good host always leaves them wanting more.",w:"You were wonderful. I was just a little more wonderful."}},
 amara:{hi:["I'm Chef Amara. This is my kitchen. Touch nothing unless I say so.","You again. Wash your hands."],cold:"Out of my kitchen unless you're cooking.",warm:"My best commis! Apron's on the hook.",
  q:[["Every ticket out in under four minutes. That's the standard. Can you keep up?",[["Yes, chef!",1,"Good. That's the only answer in here."],["I can try.",0,"Trying burns the patties. Do."],["Four minutes is slow.",-1,"Is it now. Grab a pan, big shot."]]],
     ["You know what they call a cook who doesn't taste the food?",[["A bad one, chef.",1,"Correct. You might last in here."],["...A waiter?",0,"Ha! Don't let Ronak hear that."],["Efficient.",-1,"Fired. They call them fired."]]]],
  pre:{c:"I chop faster than you play.",n:"Ten minutes off the line. Make it worth it.",w:"Let's show the dining room what the kitchen can do."},win:{c:"Back to work.",n:"Not bad. For a customer.",w:"That's my commis! Everyone clap or you're on dishes."},lose:{c:"Knives AND keys. Remember it.",n:"Sharp hands win. Come eat something.",w:"You'll get me. After you finish the dishes."}}};
const ADVICE=[
 ["When plans change on you",[
  ["Okay. Real talk, so sit down. Sooner or later somebody hands you a plan, and it turns out not to be the plan at all.","What do you do then?"],
  ["You get to be angry. Give it a few days, honestly, you've earned them. But being angry doesn't cook dinner. At some point you look around and ask, all right, what does a good day look like from here?","From here. Not from back there."],
  ["Exactly that. Somebody I think a lot of packed for a short trip once, and it got a great deal longer. First it wasn't his choice. Then one day it was. Same place, same bed, and it felt completely different.","Because he chose it."],
  ["You don't always pick what happens. You do get to pick when you stop waiting for it to be over and start living in it. Do that as early as you can stand to.","I needed to hear that."]]],
 ["Starting over somewhere new",[
  ["First month is the worst one. Everybody else already knows the jokes, the buses, which shop is good. You feel slow. You're not slow, you're new.","Does it pass?"],
  ["It does, but not by waiting. Learn three names. Find one place where they know your order. Walk the same street until it's boring. Boring is what home feels like from the inside.","That's a good line."],
  ["And say yes to dinner, even when you're tired. Especially then. Nobody ever got less lonely by staying in to think about it.","Okay. Yes to dinner."],
  ["One more. Call the people you left behind, but don't live on the phone. You can't move in somewhere if you never put the bags down.","Bags down. Got it."]]],
 ["Living on your own",[
  ["Nobody claps when you wash the dishes. That's the big secret about being on your own. All the important stuff is quiet, and you're the only one who sees it.","Kind of lonely."],
  ["Some nights. So make it easy on yourself. Fixed wake-up time. Learn four meals. Keep one day of money you never touch. Small rules, so your brain can save itself for the hard things.","Four meals, I can do that."],
  ["And learn the difference between 'I can handle it' and 'I don't want to bother anyone.' They sound the same in your head. They're not. One's strength. The other's just being stubborn in the dark.","Ouch. Fair."],
  ["Ask early, while it's still a small favor. People like being asked. It means you trust them.","I'll remember that."]]],
 ["Coming back and catching up",[
  ["Folks think coming back is the easy part. It isn't. Everything's where you left it, and you're not the same shape anymore. So of course it doesn't fit right away.","What helps?"],
  ["Don't try to be who you were before. That fella's gone, and he didn't know what you know. Give it a season. Let people meet you again.","A season. Not a week."],
  ["And you're not behind. I know it looks that way, everyone running past with their shoes already tied. But the time you spent wasn't lost. You learned to stand up by yourself. Most of them haven't had to yet.","I never thought of it like that."],
  ["Then you do the plain thing. Show up. Sit near the front. Do today's work today. I watched someone go from out of step to doing really well, and it wasn't magic. It was a lot of ordinary Tuesdays.","Ordinary Tuesdays. Okay."]]],
 ["School, or anything hard",[
  ["Start before you feel ready. Ten bad minutes. That's it, that's the trick. Motivation shows up late, like a cashier I could name.","Ha! Poor Theo."],
  ["When you're stuck, write down exactly what you don't get, in one sentence. Half the time the sentence answers itself. The other half, you've got a proper question to bring to someone.","That's really practical."],
  ["Go to the office hours. Everybody's scared to look dumb, so the room is empty and you get the whole teacher to yourself. Cheapest deal in the building.","I always skip those."],
  ["Well, stop that. And sleep. I've seen what people order at four in the morning. No one has ever passed anything on that.","Okay, okay. Sleep."]]],
 ["Being scared of the big thing",[
  ["Good. Scared means you've noticed it matters. I'd worry more if you weren't.","That's comforting, weirdly."],
  ["Ask yourself, what's the worst that really happens? Say it out loud. Then say what you'd do the morning after. There's always a morning after. Once you've got a plan for that, the thing shrinks.","Say it out loud. Huh."],
  ["Then look at what you've already gotten through. You weren't ready for that either, were you? Nobody gave you a manual. You worked it out on the way.","I guess I did."],
  ["So that's your proof. You don't have to believe you'll win. Just believe you'll figure it out. You've got a record of that.","I'm going to steal that."]]],
 ["People, and who to keep",[
  ["Watch who's still around when there's nothing in it for them. That's your list. It's short. It's supposed to be short.","Quality over quantity."],
  ["Tell them, too. Out loud, while it's a normal day. We all save the good words for goodbyes, and it's a terrible place to keep them.","That one got me."],
  ["And if somebody let you down, you can forgive them and still not hand them the keys. Those are two separate decisions. Take your time on both.","I never split those up before."],
  ["Most people are doing their best with what they were told. Not all. Most. Start there and adjust.","Start there and adjust."]]],
 ["Just the short version",[
  ["Short version. Do the next small thing. Tell the truth, kindly. Drink some water.","That's it?"],
  ["Don't measure your year against somebody else's afternoon. And finish what you start, even if it comes out ugly. Ugly and finished beats perfect and imaginary.","Ugly and finished. I like it."],
  ["And when it's going well, notice. Stop for one second and actually notice. That part goes by fast, and nobody warns you.","Thanks, Mason. Really."]]]];
return{EX,LINES,ABOUT,PLACES,PHOTOS,TOUR,MASON_BARKS,ORDERS,CUST_NAMES,THEO_REPLIES,NAMED,GENERIC,PERSONAS,STREET_LINES,TIPS,JOKES,MASON_EXTRA,CONVOS,SONGS,FULL,CREW_TALK,ADVICE};
};
