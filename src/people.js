/* ------------------------------------------------------------------
   THE PEOPLE
   Every household says when it is in, what is to be read there, and
   what you get if you knock when it isn't. Times are minutes past
   midnight on your own clock, not the church's. That matters.
------------------------------------------------------------------- */
const H = (h, m = 0) => h * 60 + m;
const span = (t, a, b) => a <= b ? (t >= a && t < b) : (t >= a || t < b);
const YEARS = ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const yearsAway = c => YEARS[Math.min(9, Math.max(0, c.y - 2027))];

const T = {

  /* ---------------- Walter ---------------- */
  walter: () => [`Walter Dunnet`, `joiner, retired`, `
Walter has kept the church clock for thirty-one years. It is an eight-day clock and he winds it every seven, because he has met people.

It runs nine minutes fast. He is told so about once a week. He is told by visitors, who think he doesn't know, and by Moffat at the pub, who thinks he could do something about it, and he was told once, in writing, by the bishop's office. He says the same to all of them, which is that it's an old mechanism.

This is true. It is also true that in the drawer by his bed there is a small brass nut that would put the thing right in the time it takes to boil an egg, and that he polishes it.

Some years ago he was asked to do two things about that clock. One of them was to wind it.`],

  walterAfter: () => [`Walter Dunnet`, `joiner, retired`, `
Ten people have called on Walter, separately, after dark. None of them would sit down.

Each had reason to believe that Una Rennie was home. Each would rather it went no further. Each thought that he in particular ought to know, being discreet, and that on no account should he mention it to the others, who would only fuss.

Walter promised all ten. The last was Moffat, who wished to know, hypothetically, whether a slate could be settled by a person who was not officially there.

"It's an old mechanism," said Walter, who had stopped listening some time ago, and Moffat went away satisfied.`],

  tower: () => [`The clock room`, `sixty-two steps up`, `
Sundays at seven, by which Walter means nine minutes to.

A hundred and eight turns of the handle. He counts them aloud, because once in 2009 he didn't. Then he oils what wants oiling, and says good evening to the pigeon, and has a look out through the louvres while his arm recovers.

You can see all of Oxter from here. You can see the end house, and the gate, and the lane that comes to it from both sides. He climbed up on a Wednesday once, specially, to check. One person came out of the gate and went off to the left. The lane was empty for about as long as it takes to blow your nose. Then another person came round the corner from the right, with a bucket.

"That's holding," Walter told the pigeon, in the voice he uses for shelves.`],

  clocksChange: () => [`The night the clocks change`, `the lane below the church`, `
Twice a year Walter has to climb up and move the hands, and twice a year everyone in Oxter happens to be in the lane at the time, looking up, with their hands in their pockets.

Nobody has arranged this. Agnes Laidlaw is posting a letter. The minister is admiring the guttering.

The hands go round. An hour, exactly. They stop.

There is a silence while forty people do a small sum.

"Still nine minutes fast," says Moffat, disgusted.

"Old mechanism," says somebody else, and you can hear the whole lane breathe out.`],

  /* ---------------- The Haddows ---------------- */
  noor: c => [`Noor Haddow`, `the bakery, before anyone`, `
Noor has been up since three, and has views on people who tell her they love the smell.

Forty white, twenty brown, the rolls for the school, the thing with seeds that only the minister buys. And on Fridays one more than the order book says. She told her husband that it was for the birds. "Big birds," he said.

She'd been asked for it, once, by a woman with a suitcase who said, "You'll tell me you're too busy," and this annoyed Noor so much that she has not missed a Friday in ${yearsAway(c)} years.

What she would like to know is who eats it. Not that she minds. But it's cut every week by somebody who has plainly never been shown how to hold a knife, and it is hard to make a good loaf and then see it come to that.`],

  noorEve: () => [`Noor Haddow`, `above the bakery`, `
In bed by half past eight. It is no life, she says, but it's quiet.

She has a book, which she has been reading since the spring. Tonight she'll read page forty-one again. Everyone in it is in Venice and nobody seems to have to get up.

Through the ceiling comes the sound of a child of eight not being asleep. It isn't a loud sound. It is a sort of careful absence of sound, with a torch in it, and now and then a pencil.

She ought to go up. She thinks about going up, on page forty-one, with her eyes shut.`],

  kit: () => [`Kit Haddow, aged 8`, `the bakery attic, by torch`, `
THE RENNIE HOUSE. A LEDGER. PRIVATE.

<i>Mon.</i> Light on. Smell of toast.

<i>Tues.</i> Piano. It was the same note for ten minutes. You would think even a ghost would get bored.

<i>Weds.</i> Light on TWICE with a gap.

<i>Fri.</i> Got up with Mum's alarm and looked in the window. There is a fresh loaf in there. WE make bread. Suspicious.

<i>When it snows</i> somebody clears the path and then somebody walks on it and then somebody clears it. Either one ghost with a bad memory or two ghosts having an argument.

<i>Suspect 4</i> (grey, one white ear) goes in and out like he pays the rent.

<i>NOTE.</i> The lights come on at funny times. But only HALF of them are funny by my watch and the other half are funny by the church. Need to think about this.

<i>Conclusion so far:</i> Ghost. Tidy. Likes toast.`],

  kitAfter: c => [`Kit Haddow, assistant`, `the bakery attic, by torch`, `
LEDGER. VOLUME 2.

Mr Dunnet let me up the tower. It is 62 steps. He let me do some of the winding.

I told him the clock is nine minutes fast. He said, was it. I said so half of them go by the clock, and half of them go by the radio, and THAT is why they never. And he gave me a biscuit before I could finish, so I think I am right.

I asked what would happen if someone fixed it. He said everyone would be very pleased for about a week.

I am allowed to come on Sundays from now on. It's a hundred and eight turns. I am not to tell anyone and I am not to write it down.

This is not writing it down. This is a ledger.${c.settled ? `

<i>P.S.</i> Somebody sneezed in the Rennie house on a Thursday. NOBODY GOES ON A THURSDAY.` : ``}`],

  /* ---------------- The Late Hen ---------------- */
  moffat: () => [`The Late Hen`, `Moffat, licensee`, `
The Late Hen shuts at eleven by the church clock, which is nine minutes to by everybody else's, and so for as long as he has had the licence Moffat has been robbed of nine minutes a night. He has worked it out. It is more than fifty hours a year. "Two days and two nights," he will tell you, "of drinking that this village has not done."

There is one name left on the slate behind the bar. <i>U. Rennie, £4.30.</i> Two halves and a pickled egg. She said she'd settle up when she got back and that he wasn't to dare wipe it, and he hasn't dared. He raises the matter most evenings. It has been noticed that he never looks so well as when he is raising it.

The grey cat with the white ear has the good stool. Moffat calls it the Auditor.`],

  moffatAfter: () => [`The Late Hen`, `Moffat, licensee`, `
Somebody has put four pounds thirty through the door of the Late Hen, in an envelope, with no name on it.

Moffat looked at it for a whole evening. A thing like that, if you accepted it, would be the end of something.

In the morning he put it in the lifeboat tin. The slate he left as it was. "Could have been anyone's," he said, to a bar that had not asked, and which was looking with great attention at its drinks.

He has raised the matter every night since, with particular enjoyment, and somewhat louder than he used to, in the direction of the lane.`],

  hogmanay: () => [`The Late Hen`, `the last night of the year`, `
Oxter has the New Year twice.

It comes first by the church, at nine minutes to twelve. There is the usual roaring. Moffat kisses the postmistress and the till. The Laidlaw sisters shake hands with everybody but each other, and it is remarked, as it is every year, how close together they were standing not to.

Then there are nine minutes. Nobody is certain which year they belong to. Moffat holds that anything drunk in them is free of duty. People tend to go quiet, and look out at the lane, and think of whoever they think of.

Then it's midnight on the radio, and they do it all again, properly, for the benefit of the rest of the world.`],

  /* ---------------- Cath ---------------- */
  cath: c => [`Cath Imrie`, `the post office`, `
A postcard is not private. Cath has gone into this with her conscience. If people wanted it private, there are envelopes.

Once a month there is one for Miss U. Rennie, The End House, Oxter, and that would be ordinary, except that it's <i>from</i> Miss U. Rennie. The writing is a nurse's, so it's as well that Cath has had practice.

<i>Dear Una, Wind westerly. Good soup. Nobody here has anything wrong with them. It is marvellous.</i>

It's addressed, so she delivers it. There are a hundred and thirty-odd on the mantelpiece now, in order. She has told no one. What strikes her lately is that no one has ever asked; that when she says the name Rennie at the counter, people become interested in the stamps.

There's a grey cat asleep on the parcel scales. Four point two kilos. She calls it Second Class.`],

  cathAfter: () => [`Cath Imrie`, `the post office`, `
There was no card this month. Cath looked for it three mornings running, and was short with the van.

Then on the fourth there was one, at the bottom of the bag, and it took her a moment to see what was the matter with it. It was the postmark. It had been posted in Oxter. She had stamped it herself, the night before, while talking.

<i>Dear Una, Home now. Mild. Geranium enormous. Don't tell Cath.</i>

Cath read it twice. Then, since it was addressed, she put on her coat and delivered it, and stood it on the mantelpiece with the others, and gave the geranium its water, and said good evening to nobody, quite loudly, on her way out.`],

  valentine: () => [`Cath Imrie`, `the post office, 14 February`, `
Two came through the box today, about ten minutes apart. No names on the backs.

One is for the left half of the Laidlaw house and one is for the right. Both say <i>From an Admirer</i>. It's the same handwriting on each, near enough, the same person having taught both of them to write, at the same kitchen table, a long time ago.

Cath has been franking these for fourteen years. She knows for a fact that Agnes tells people hers is from the coalman, and that Rhoda says you'd be surprised.

She puts them in the bag at opposite ends, out of tact.`],

  /* ---------------- The Laidlaws ---------------- */
  agnes: c => [`Agnes Laidlaw`, `the left half`, `
Agnes lives in the left half of the house and does not speak to the right half, which is her sister. It was about a jelly pan. The jelly pan is in the left half.

${c.snow > .5
  ? `When it snows she's up before the light with the good shovel, doing the path at Rennie's, gate to step, with the edges cut square, so that it looks as if somebody's expected. She was asked to. And every time, before dinner, some great galumphing person has walked straight up the middle of it and back.`
  : `When there's no snow to clear she rakes the gravel on the path at Rennie's, gate to step, in straight lines, so that it looks as if somebody's expected. She was asked to. And every time, before dinner, some great galumphing person has walked straight up the middle of it and back.`} A size five. Agnes is a size five herself and finds it no excuse.

She goes to bed at ten by the church. Next door's lamp stays on another nine minutes.

Showing off.`],

  rhoda: c => [`Rhoda Laidlaw`, `the right half`, `
Rhoda was asked for one small thing, which was to go up to Rennie's door and back now and then, so that the place had footprints. A house looks wrong without them.

${c.snow > .5
  ? `What she can't fathom is who keeps shovelling the path. You can't leave a footprint on a swept flagstone. She has tried going early. Once, at her age, she ran.`
  : `What she can't fathom is who keeps raking the gravel. She'll no sooner have got it looking lived-in than it's combed flat again like a boy for a wedding. She has tried going early. Once, at her age, she ran.`}

Whoever it is ${c.snow > .5 ? `cuts the edges square` : `rakes from the gate end, and lifts at every stroke`}, the way their mother did. Rhoda noticed that some time ago. She goes up the middle now, and treads heavily, so that it will be noticed back.

The wireless says ten and she puts out her lamp. Next door has been dark for nine minutes already.

Sulking.`],

  /* ---------------- Prue ---------------- */
  prueRed: () => [`Prue Abara`, `the shed with the roof that opens`, `
The eye takes half an hour to learn the dark and half a second to forget it, so everything in the shed is red: the torch, the clock, the tin the biscuits are in. Prue was an anaesthetist for thirty-four years. She is used to sitting up with things that are a long way off.

There is one nuisance. She was asked, as a favour, to see that there was a light on at the end house on the really dark nights. For company, Una said. "Whose?" said Prue. "Oh, everyone's," said Una.

Prue explained to her about light pollution for a quarter of an hour. Then she went out and bought a photographer's bulb.

So it is that the only house in the county with a red lamp in the upstairs window is in Oxter, and Prue put it there, and she is perfectly well aware of how it looks.`],

  prueFull: c => [`Prue Abara`, `not in the shed`, `
People assume that she likes a full moon. They stop her in the shop. "You'll be busy tonight, Prue," they say, and she says no.

It is like trying to hear a wren with a brass band in the garden, and it doesn't help that the band has such a good reputation. You can't see a thing up there but it. So on full moons she puts the cover on the telescope, does her accounts, and bakes something, badly.${c.closest ? `

Tonight's is the closest full moon of the whole year, a shade bigger than it has any need to be, and everybody has telephoned.` : ``}

About ten she steps out in her slippers, just to make sure that it's still there, and is gone for forty minutes.

It's for the accounts, she says. You have to let the figures settle.`],

  /* prueLog is composed from the real sky; see sky.js */

  perseids: () => [`Gil's top field`, `the August meteors`, `
Prue has them all lie down in a row with their feet to the south, and no talking, and no torches, and Moffat is to stop saying that he saw one.

So here's the whole of Oxter on its back in the dry grass, in its coats, in August. There's a Laidlaw at either side of the minister, who is there as insulation. The baker has been asleep since they got here. Near the end of the row there is a gap, about the width of a person. Everyone who came past it took it for somebody else's.

Quite late, when their eyes had got used to the dark, someone came up from the lane in a headscarf, and lay down in it.

No one looked round. They'd been told not to.

"There's one," said eleven people, very quickly, all pointing at different parts of the sky.`],

  /* ---------------- Denny ---------------- */
  denny: () => [`Denny Strachan`, `the last bus`, `
The last bus gets in to Oxter at 22.40 and there is nobody on it. Denny has been driving nobody home for years, and he has got quite fond of them.

At the stop by the end house he pulls in, opens the doors, and waits for one minute. It isn't on the timetable. He was asked. "You're late for everything else," she said. "You may as well be early for that."

The cold gets on, and sometimes a grey cat, which rides as far as the bridge. Denny calls it Passenger and enters it on the sheet. This is why, on paper, the route is viable.

He is home by eleven and has his tea at midnight. The county wrote to him in the spring. Ridership, they said, was remarkably steady.`],

  dennyThatNight: () => [`Denny Strachan`, `the last bus, 6 January`, `
She'd got on at the junction, with a small bag. "Single, please," she said, and went and sat at the back. Denny didn't turn round. You learn not to.

At the end house he pulled in and opened the doors and looked at his watch.

"Do you always stop here?" she said, from behind him.

"A minute," he said.

"Every night?"

"It's on the timetable," said Denny, who had been a truthful man until then.

The minute went by. It was a long one. Then she said, "Well, this is me," and got down, and he shut the doors, and drove as far as the bridge, and stopped there for a while with the engine running.

On the sheet he put: <i>Passengers, 2.</i> The cat had been on as well.`],

  dennyAfter: () => [`Denny Strachan`, `the last bus`, `
He still waits the minute. Nobody has told him not to.

The doors open at the end house at 22.40. The cold gets on, and the cat gets on, and Denny looks straight ahead, like a man who has not noticed that there's a flask on the bench in the shelter, or that it has been there every night since the sixth of January, or that it's always hot.

He drinks it at the bridge. It's soup. He puts the flask back on his way out in the morning, washed.

If anyone were to ask, he found it.`],

  /* ---------------- The Teales ---------------- */
  teale: c => [`Jo Teale`, `the new people, ten past three`, `
${c.babyGrown
  ? `The child sleeps through now. It's Jo who doesn't. She got used to the window at this hour, and it turns out that you can miss anything.`
  : `Nobody tells you how much you can see at ten past three in the morning. The baby likes it at the window, and screams everywhere else, so here they are.`}

So far tonight: one cat, grey, one white ear, walking down the middle of the road like an alderman. That's all. The baker's light will be next.

They did ask about the end house, when they first came. They wondered if it might be for sale. Jo asked in the pub, and eleven people looked into their drinks. Then all eleven, one at a time, on the way to somewhere else, stopped to tell her quietly that Una was only gone for a fortnight.

It's the best-kept empty house she has ever seen.

${c.babyGrown ? `Jo yawns.` : `The baby has gone heavy.`} She doesn't move. It's thirteen minutes past.`],

  tealeEve: () => [`The Teales`, `the new people`, `
People keep leaving things on the step. Since they came here the Teales have had nine knitted hats, two of them in adult sizes; a ham; a bag of coal; a leaflet about gutters, with remarks in the margin; and a very old jigsaw, on whose lid somebody has written <i>All there but the swan.</i>

Nobody ever knocks. Marcus hears the gate go, and by the time he has got to the door there's no one in the lane at all, only a ham.

He said in the shop that he'd like to thank whoever it was, and the shop went quiet. "I shouldn't," said the postmistress, kindly. "They'd only stop."`],

  /* ---------------- Gil ---------------- */
  gil: c => [`Gil Armour`, `the farm on the hill`, `
Gil will not come in. He has been asked in to every house in Oxter, and has stood on all of the steps. He's fine there. He has his boots on.

The one exception is Wednesdays at eight, by the radio, when he takes a bucket of coal down to Rennie's; and he has to go in for that, because you can't fill a scuttle from the step. It is a two-minute job. He stays for ten.

The kettle's always warm. He puts that down to the pipes. There are postcards on the mantelpiece, and he looks at the picture sides, the other sides being private. A lighthouse. A street of blue doors. There's a geranium that is doing altogether too well.

"Aye," he says to it, on the way out. It's more than most people get.`],

  lambing: () => [`Gil Armour`, `the lambing shed, all hours`, `
A hundred and twelve ewes, and they all want to do it at four in the morning, in sleet.

On the third night there was somebody standing in the door of the shed, with her sleeves already rolled. Gil didn't say anything. He moved the lamp over.

"That one's a breech," she said.

She'd been the district nurse for thirty years and had delivered most of the village. She used to say that sheep complained less. They had it out by half past, and its brother after it, and sat on a bale to watch them find their legs, and drank his tea.

He has told no one that she's back. She, for her part, has told no one that she's seen how he talks to them.`],

  /* ---------------- The minister ---------------- */
  lorna: c => [`Lorna Peebles`, `the manse`, `
${c.dow === 6 ? `The sermon is due tomorrow. It has a title.` : `There's a sermon due on Sunday. It has a title.`} Lorna sits before it with a slice of the bread with seeds in, which she doesn't much like, and buys because no one else does.

One of her predecessors used to claim that he'd had the clock put fast, to get people into their pews on time. They simply learned to subtract. It's the one piece of doctrine that Oxter has taken up entirely.

People tell her things. That is the work. In the lane, over the wall, with one hand on the gate, they tell her things; and what she's never found a way to say from the pulpit is how much she would sometimes like to be in a room with nobody's troubles in it, including God's.

She has the use of one, as it happens, on Mondays.

There's a grey cat on the commentaries. She calls it Legion.`],

  /* ---------------- Pirie ---------------- */
  pirie: () => [`Alasdair Pirie`, `piano tuner`, `
The week she went away, Una Rennie asked him if he would see to the piano. So on the Tuesday he took his tools along to the end house, and let himself in, and there was no piano.

He looked in all the rooms. He looked in all the rooms again. Pirie isn't a man who would wish to embarrass anybody, so he went home and thought about it, and the next Tuesday he went back and had another look, in case.

After a year of this he bought one.

It came out of a school gymnasium, sixty pounds, and it was got into the house at night by two cousins of his who have been told that it's complicated. It had been under a leak. There was a shuttlecock in it. Hardly a note was where it should have been.

He was so relieved.`],

  /* ---------------- The church ---------------- */
  watchnight: c => [`The watchnight service`, `Christmas Eve`, `
Thirty-one people come on a Sunday, and sit at the back. Tonight it's a hundred and four, and they sing as if somebody had bet them they couldn't.

Agnes Laidlaw takes the alto from the left aisle and Rhoda takes the tune from the right. They've sat apart for fourteen years, and have never once been out. Gil is standing in the porch. He's fine there. Walter is under the clock with his eyes shut, listening to something that isn't the carol.

${c.home
  ? `Near the back there's a pew with one hymn book in it and a woman in a headscarf, whom everyone, coming in, was very careful not to see. They have left her plenty of room. They've left her so much room, on every side, that you could pick her out from the moon.`
  : `Near the back there's a pew with one hymn book in it and nobody. Everyone who came in saw that it had been left empty, and took it that somebody else must have had a reason, and squeezed in further along.`}`],

  /* ---------------- The ice ---------------- */
  ice: () => [`The ice`, `full moon, no lamps needed`, `
Nobody goes on until Gil has walked a ewe across. She is called Marjorie. She's the heaviest thing in the parish that will do as it's told, and there is no recorded case of her being wrong.

Then everyone goes on. Moffat skates like a wardrobe being delivered. The minister is fast and slightly dangerous.

At some point in the evening Agnes Laidlaw comes down by herself, cuts one clean circle, near the bridge, and goes home. A bit later on, Rhoda comes down. She has a look at it. Then she cuts another beside it, the same size, just touching.

There has been an eight there in the morning, every hard winter, for fourteen years. Neither of them has mentioned it. Each has remarked to Cath that you do get some odd effects with frost.`],

  /* ---------------- The cat ---------------- */
  cat: () => [`The cat`, `grey, one white ear`, `
Answers to Shoo, Legion, Passenger, the Auditor, Second Class, B Flat, Deborah and Suspect 4. That is to say, it doesn't answer.

It has had two suppers tonight and is considering a third. It has a stool at the pub, a cushion at the manse, a set of scales, a seat on the bus, and the run of a house with no one in it.

As far as anybody knows it belongs to somebody else.`],

  /* ---------------- The end house, before ---------------- */
  uMon: () => [`The end house`, `Monday. Someone is sitting down`, `
The fire has been laid. It always has. Lorna has never wondered aloud who does it; she was told, "Somebody ought to use the chair, and don't ask questions," and it's wonderfully restful being told not to.

She saws a piece off Friday's loaf. She toasts it on a fork, and eats it with her shoes off.

At about twenty to nine she falls asleep. At nine the church strikes, and she wakes, and goes home. It's nine minutes sooner than it ought to be, and it has never crossed her mind to mind. She thinks of it as being let off early.`],

  uTue: () => [`The end house`, `Tuesday. There is a piano`, `
The A above middle C ought to be four hundred and forty. It's four hundred and thirty-eight. Pirie brings it up, with great patience, to four hundred and thirty-nine, and leaves it there. There's next Tuesday to think of.

He does this all down the keyboard. It takes him half an hour. Then he looks at the door, and sits down properly, and plays one thing right through, not very loud. It's always the same thing. He believes that nobody can hear.

At about twenty-five to ten on Tuesdays it goes quiet in the Late Hen. Moffat, who will talk through anything, has been seen to take the bell off the till.`],

  uWedCath: () => [`The end house`, `Wednesday, eight by the church`, `
Cath has her coat on. She isn't stopping.

One jug for the geranium. It was a cutting when she took it on, and now it has its own chair. She gives it a quarter turn. This month's card goes up on the mantelpiece, picture side out. She puts the kettle on, from habit, and then remembers that she isn't stopping, and goes.

By the radio it is two minutes to eight when the gate shuts.

It's the only house she knows of, she thinks, going off up the lane to the left, where the coal sees to itself.`],

  uWedGil: () => [`The end house`, `Wednesday, eight by the radio`, `
The kettle is just off the boil. Gil looks at it. He has looked at it every Wednesday for years. Pipes.

He fills the scuttle, and he lays the fire for whoever it is that burns it. Then, as the water is hot, and it would be a waste, he makes a cup of tea.

He has it standing up. He washes the cup and he dries it and puts it back on its hook. He's left-handed, so it hangs the other way round from all the rest; and that is the only trace he leaves, he'd tell you, if he knew he had left it.`],

  uFri: () => [`The end house`, `Friday, six in the morning`, `
A loaf on the board, a cloth on the loaf. Last week's is gone except for the heel. Noor sweeps the crumbs into her hand.

There's a cup hanging the wrong way round. There's ash in the grate, still faintly warm on the underside. Every Friday it comes to her that somebody is living here, and every Friday she goes to the foot of the stairs, and there is never a sound, and there's never been a coat on the hook.

"Well, it's there," she says, up the stairs, in case.`],

  uRed: () => [`The end house`, `upstairs, a dark night`, `
There's nobody in. A red bulb, forty watts. A bed made with hospital corners. In the exact middle of the bed is a grey cat with one white ear, looking, in this light, like something that ought to have candles in front of it.

From the road you would think it was a warning. From the bus it's how you know you're home. Denny told Prue so once, when she was complaining about it, and she went rather quiet, and has since put in a better bulb.`],

  uPuddings: c => [`The end house`, `Christmas Day`, `
There are ${c.home ? `twelve` : `eleven`} puddings on the kitchen table.

Every one of them was left by someone who thought that it would be the only one. Several have been back since, to check on theirs, and have seen the others, and stood there for a bit, and gone home and said nothing at all about it.

Two of the puddings are the same. The same recipe, the same cloth, the same knot. They'd been put at opposite ends of the table. Somebody, and it must have been the last one out, has moved them next to each other.
${c.home ? `
The twelfth is Una's own. It would have looked odd, she thought, not to.` : `
The lamp's been left on, too. That'll have been somebody else.`}`],

  uList: c => [`The end house`, `the kitchen drawer, under the string`, `
There are nine minutes that don't belong to either year, and there is nobody in the house, and in the drawer, on the back of a prescription pad, in pencil, there's a list.

<i>Noor</i>, a loaf, Fridays. Will say she's too busy. Is.
<i>Lorna</i>, to eat it. Sitting down.
<i>Gil</i>, coal. Won't come in for company but will for coal.
<i>Cath</i>, geranium. And will read the postcards, so make them good.
<i>Agnes</i>, clear the path.
<i>Rhoda</i>, walk on it. (This is one job.)
<i>Prue</i>, a light, dark nights. Will object.
<i>Denny</i>, one minute at the stop. He never gets one.
<i>Moffat</i> owes me nothing, so I had better owe him.
<i>Pirie</i>. Ran out of jobs. Said piano. Haven't got a piano.
<i>Walter</i>, the clock. Wind it, and <u>leave it wrong</u>, or they will all meet on the stairs and form a committee.
<i>Douglas</i> (cat). Will manage.
<i>Self</i>, a fortnight.${c.home ? `

And at the bottom, in newer pencil: <i>Kit</i>, the clock, after Walter. Has worked it out. Do not thank.` : ``}`],

  /* ---------------- The end house, after ---------------- */
  uReturn: () => [`The end house`, `6 January, off the last bus`, `
She had been gone a fortnight. That was how she had put it at the time, and she'd seen no reason since to revise it.

The path had been cleared, and somebody had walked on it. Una looked at both of these with satisfaction. The key was where the key was. The fire was laid. There was the end of a loaf, five days old, that seemed to have been cut by a lunatic. The geranium was the size of a child, and had a chair. On the mantelpiece were a hundred and thirty-two postcards, in order; she read one, and thought that she'd been rather short with herself.

On the landing the bulb was red. She considered it. "Prue," she said.

Then she opened the door of the front room, to put down her bag, and stood there, and looked at the piano for some time.`],

  uHome: () => [`The end house`, `Una Rennie, district nurse, retired`, `
She'd meant to tell people in the morning. But the first morning she thought of it was the Friday, and at six the door opened below, and someone said "Well, it's there," up the stairs, and went away again; and Una, lying flat with the blanket up to her nose, found that she had been holding her breath.

After that there never seemed to be a right moment.

On Mondays she goes out, so that the chair will be free. On Tuesdays she stands in the pantry. On Wednesdays she has from two minutes to eight until eight to get from the pantry to the stairs, and she's got it down to forty seconds.

She could put an end to it by opening a door. But they are all so good at it. And in thirty years of going in and out of every house in Oxter, she never once had anybody come to see her without there being something the matter with them.`],

  uMon2: () => [`The end house`, `Monday. Someone is sitting down`, `
The chair was warm when Lorna sat down in it.

She thought about that. There were two cups on the rack, and a pair of spectacles on the arm, and on the board, beside the loaf, somebody had left the bread knife out with a pencil arrow on a bit of paper showing which way up it went.

"I'm not asking," Lorna told the room.

She cut herself a slice. It was the best she'd ever done. She ate it with her shoes off, and slept until the clock let her go; and when she went to put her shoes on they'd been moved nearer to the fire.`],

  uTue2: () => [`The end house`, `Tuesday, from the pantry`, `
It is a dreadful piano. Una stands in the pantry among the jars, in the dark, with her eyes shut.

She had only said it because she had run out of jobs, and he'd been standing there at the gate with his hat in his hands, looking left out. She had thought that he'd laugh. It hadn't occurred to her that he would go and get one.

He does all the notes. Then there is a pause, which is him looking at the door. Then he plays the thing through, the whole of it, to nobody.

When he's gone she comes out and lifts the lid. She finds the A above middle C, and gets the little key that she sent away for, and puts it very slightly out.`],

  uWedCath2: () => [`The end house`, `Wednesday, eight by the church`, `
There's cake. There are two slices of it on a plate by the kettle, where there has never been cake.

Cath waters the geranium. She turns it a quarter. She looks at the plate, and she looks at the pantry door, which is not quite shut, and which now, very slowly, is.

She isn't stopping. She has her coat on. She eats one of the slices, and straightens the postcards, and remarks to the geranium that some people make a very good sponge, and that some people might like to know that the Teale baby has a tooth.

By the radio it's two minutes to eight when the gate shuts.`],

  uWedGil2: () => [`The end house`, `Wednesday, eight by the radio`, `
The kettle's just off the boil. Beside it on a plate there is one slice of cake.

Gil looks at it for a long while.

He fills the scuttle and lays the fire. He makes his tea. He takes the cup down off its hook, and it's hanging his way round. They are all hanging his way round, the whole row.

He eats the cake, standing up. Then he goes across, in his boots, and for the first time in his life, in anybody's house, he sits down.

Pipes, he thinks.`],

  uFri2: () => [`The end house`, `Friday, six in the morning`, `
A loaf on the board, a cloth on the loaf. Last week's, Noor sees, has been cut properly at last.

"Well, it's there," she says, up the stairs.

There is a pause, in which someone at the top very nearly says thank you.

There's a second pause, in which Noor, with her hand on the door, very nearly says you're welcome.

Then she goes out, and pulls it to behind her, quietly, so as not to wake anybody.`],

  uHalloween: () => [`The end house`, `Halloween`, `
It's well known that the empty house has the best sweets. There were eleven bowls of them on the step last year. No one could account for it.

This year the small ones wouldn't go up the path. So Kit Haddow went first, in a sheet.

"It's all right," Kit told them. "It's a tidy one. It likes toast."

Una sat at the top of the stairs in the dark, and heard them come up the gravel, and whisper, and choose. When they had gone she went down. There was a bun on the step, on a page torn from a ledger. <i>For the ghost</i>, it said. <i>From the Assistant.</i>`],
};

/* ------------------------------------------------------------------
   Who is in, and when. `at` returns the id of what there is to read,
   or nothing. `red` marks a red lamp. `dark` and `day` are what you
   get for knocking when there's nobody up.
------------------------------------------------------------------- */
const carolTime = c => c.md === '12-24' && span(c.t, H(22, 50), H(24)) || c.md === '12-25' && c.t < H(0, 20);
const hogTime = c => c.md === '12-31' && c.t >= H(23, 30) || c.md === '01-01' && c.t < H(0, 45);
const away = c => carolTime(c) || hogTime(c) || starParty(c);
const starParty = c => c.home && ['08-11', '08-12', '08-13'].includes(c.md) && c.t >= H(22, 45);
const redNight = c => c.illum < .3 && c.sun < -8 && span(c.t, H(19), H(1, 30));
const fullNight = c => c.illum > .972;

const HOUSES = {
  walter: {
    name: 'Walter Dunnet’s', at: c => c.clocksChange && span(c.t, H(20), H(21)) ? 'clocksChange'
      : !away(c) && span(c.t, H(16, 30), H(22, 20) + c.jit(1)) && !(c.dow === 0 && span(c.t, H(18, 45), H(19, 36))) && (c.settled ? 'walterAfter' : 'walter'),
    dark: c => c.dow === 0 && span(c.t, H(18, 45), H(19, 36)) ? 'Walter is up the tower. It’s Sunday.' : 'Walter is asleep. He doesn’t need to look at a clock to know when.',
    day: () => 'Walter is out, being told that the clock is fast.' },
  tower: {
    name: 'The church clock', at: c => c.dow === 0 && span(c.t, H(18, 51), H(19, 30)) && 'tower', dark: () => '', day: () => '' },
  church: {
    name: 'The church', at: c => carolTime(c) && 'watchnight',
    dark: () => 'The church is locked. The key is under the pot, and the pot has a sign on it saying where the key is.',
    day: () => 'The church is open. There’s nobody in it but a pigeon.' },
  bakery: {
    name: 'The bakery', at: c => span(c.t, H(3, 20) + c.jit(2), H(7)) ? 'noor' : !away(c) && span(c.t, H(16, 30), H(20, 30) + c.jit(3)) && 'noorEve',
    dark: () => 'The Haddows are in bed. Bread gets up at three.',
    day: () => 'The shop’s open. If you want a cake for Saturday you’ll have said so by Thursday.' },
  kit: {
    name: 'The bakery attic', at: c => !away(c) && span(c.t, H(20, 30), H(21, 50) + c.jit(4)) && (c.kitKnows ? 'kitAfter' : 'kit'),
    dark: c => c.t < H(20, 30) && c.t > H(15) ? 'Kit isn’t supposed to be up here with a torch until after bedtime.' : 'Kit Haddow is asleep, with a pencil.',
    day: () => 'Kit’s at school, or ought to be.' },
  pub: {
    name: 'The Late Hen', at: c => hogTime(c) ? 'hogmanay' : !away(c) && span(c.t, H(15, 30), c.md === '12-31' ? H(24) : H(22, 51)) && (c.settled ? 'moffatAfter' : 'moffat'),
    dark: c => span(c.t, H(22, 51), H(23, 0)) ? 'Shut. It’s eleven by the church. It is not eleven by anything else, and Moffat would like that noted.' : carolTime(c) ? 'Shut. They’re all at the church, even Moffat, who says he’s only there for the warmth.' : 'The Late Hen is shut.',
    day: () => 'The Late Hen opens at four, or nine minutes before.' },
  post: {
    name: 'The post office', at: c => c.md === '02-14' && span(c.t, H(16), H(21, 40)) ? 'valentine'
      : !away(c) && !(c.dow === 3 && span(c.t, H(19, 44), H(20, 4))) && (span(c.t, H(16), H(21, 40) + c.jit(5)) || span(c.t, H(6, 40), H(8))) && (c.settled ? 'cathAfter' : 'cath'),
    dark: c => c.dow === 3 && span(c.t, H(19, 44), H(20, 4)) ? 'Cath has stepped out. She said she wasn’t stopping.' : 'The post office is dark. Last collection was at half past four, by the van.',
    day: () => 'There’s a queue of one, and it’s been there since Tuesday.' },
  agnes: {
    name: 'The left half', at: c => !away(c) && span(c.t, H(16), H(21, 51)) && 'agnes',
    dark: c => span(c.t, H(21, 51), H(22)) ? 'Agnes’s lamp is out. Next door’s is still on.' : 'Agnes is asleep on the left-hand side.',
    day: c => c.snow > .5 ? 'There’s a good shovel by the left-hand door, drying.' : 'There’s a rake by the left-hand door.' },
  rhoda: {
    name: 'The right half', at: c => !away(c) && span(c.t, H(16), H(22)) && 'rhoda',
    dark: () => 'Rhoda is asleep on the right-hand side. It’s the same dream, probably.',
    day: () => 'There’s a pair of boots by the right-hand door. Size five.' },
  teale: {
    name: 'The new people’s', at: c => span(c.t, H(1, 40), H(2, 5)) || span(c.t, H(2, 55), H(4, 10) + c.jit(6)) ? 'teale' : !away(c) && span(c.t, H(16, 30), H(21, 40) + c.jit(7)) && 'tealeEve',
    dark: () => 'The Teales are asleep, all three. It won’t last.',
    day: () => 'There’s a ham on the step.' },
  gil: {
    name: 'The farm', at: c => c.lambing && (c.t >= H(21) || c.t < H(6)) ? 'lambing'
      : !away(c) && !(c.dow === 3 && span(c.t, H(19, 48), H(20, 22))) && (span(c.t, H(4, 50), H(8)) || span(c.t, H(16, 30), H(20, 50) + c.jit(8))) && 'gil',
    dark: c => c.dow === 3 && span(c.t, H(19, 48), H(20, 22)) ? 'Gil’s out, with a bucket.' : 'The farm’s asleep. One ewe isn’t.',
    day: () => 'Gil is on somebody’s step, not coming in.' },
  manse: {
    name: 'The manse', at: c => !carolTime(c) && !hogTime(c) && !starParty(c) && !(c.dow === 1 && span(c.t, H(20, 12), H(21, 2))) && (span(c.t, H(16), H(23, 30) + c.jit(9)) || (c.dow === 0 && c.t < H(1, 30))) && 'lorna',
    dark: c => c.dow === 1 && span(c.t, H(20, 12), H(21, 2)) ? 'The minister is out. She didn’t say where, and somebody did ask.' : 'The manse is dark. The sermon’s on the desk. It still has a title.',
    day: () => 'The minister’s in the lane, being told something.' },
  pirie: {
    name: 'The piano tuner’s', at: c => !away(c) && !(c.dow === 2 && span(c.t, H(20, 50), H(21, 50))) && span(c.t, H(16, 30), H(23) + c.jit(10)) && 'pirie',
    dark: c => c.dow === 2 && span(c.t, H(20, 50), H(21, 50)) ? 'Pirie’s out. It’s Tuesday. He took his tools.' : 'Pirie’s asleep. All of the clocks in there tick in tune.',
    day: () => 'A note on the door says Back Soon, in a very neat hand, in ink that’s begun to fade.' },
  denny: {
    name: 'Denny Strachan’s', at: c => (span(c.t, H(23), H(24)) || c.t < H(0, 50)) && !carolTime(c) && !hogTime(c) && (c.night === '2027-01-06' ? 'dennyThatNight' : c.home ? 'dennyAfter' : 'denny'),
    dark: c => c.t > H(16) && c.t < H(23) ? 'Denny’s out on the road. The last bus gets in at 22.40.' : 'Denny’s asleep. The bus is asleep outside.',
    day: () => 'Denny’s gone to work. He’s late.' },
  prue: {
    name: 'Prue Abara’s', at: c => starParty(c) ? '' : fullNight(c) && span(c.t, H(16, 30), H(23, 40)) ? 'prueFull'
      : !away(c) && !redNight(c) && span(c.t, H(16, 30), H(23, 10)) && 'prueLog',
    dark: c => redNight(c) ? 'The house is dark on purpose. Try the shed.' : 'Prue’s asleep, for once.',
    day: () => 'Prue is asleep. She was up all night with Saturn.' },
  dome: {
    name: 'The shed on the hill', at: c => starParty(c) ? 'perseids' : !away(c) && redNight(c) && 'prueRed', red: c => !starParty(c),
    dark: c => fullNight(c) ? 'The roof’s shut. It’s a full moon.' : 'The roof’s shut.',
    day: () => 'A shed, with a roof that opens.' },
  una: {
    name: 'The end house', at: c => {
      const h = c.home, t = c.t;
      if (h && (c.night === '2027-01-06' || c.night === '2027-01-07' && span(t, H(16), H(23, 20)))) return 'uReturn';
      if (c.md === '12-31' && t >= H(23, 51)) return 'uList';
      if (c.md === '12-25' && span(t, H(15), H(23))) return 'uPuddings';
      if (away(c)) return '';
      if (c.md === '10-31' && h && span(t, H(17), H(20, 30))) return 'uHalloween';
      if (c.dow === 1 && span(t, H(20, 20), H(20, 55))) return h ? 'uMon2' : 'uMon';
      if (c.dow === 2 && span(t, H(21), H(21, 42))) return h ? 'uTue2' : 'uTue';
      if (c.dow === 3 && span(t, H(19, 51), H(19, 58))) return h ? 'uWedCath2' : 'uWedCath';
      if (c.dow === 3 && span(t, H(20), H(20, 10))) return h ? 'uWedGil2' : 'uWedGil';
      if (c.dow === 5 && span(t, H(6), H(6, 14))) return h ? 'uFri2' : 'uFri';
      if (h && span(t, H(16), H(23, 20)) && !(c.dow === 1 && span(t, H(20), H(21, 5)))
            && !(c.dow === 2 && span(t, H(20, 55), H(21, 45))) && !(c.dow === 3 && span(t, H(19, 48), H(20, 12)))) return 'uHome';
      return '';
    },
    dark: c => c.md === '12-31' && !c.home ? 'Not yet. Midnight, by the church.'
      : c.home ? (c.t < H(7) || c.t > H(23) ? 'The end house is dark. Somebody’s asleep in it.' : 'The end house is dark. It is holding its breath.')
      : c.dow === 3 && span(c.t, H(19, 58), H(20)) ? 'There’s no one here. The kettle’s on.'
      : c.snow > .5 ? ['Nobody lives here. The path has been cleared, and then walked on.', 'Nobody lives here. The step’s been swept.', 'Nobody in tonight. There’s a coal bucket by the door that wasn’t there yesterday.'][c.day % 3]
      : ['Nobody lives here. The gravel has been raked, and then walked on.', 'Nobody lives here. The step’s been swept.'][c.day % 2],
    day: c => c.home ? 'The curtains are drawn. One of them moved.' : 'Nobody lives here. The windows are cleaner than yours.' },
  lamp: {
    name: 'The end house, upstairs', at: c => !away(c) && redNight(c) && !(c.night === '2027-01-06' && c.home) && 'uRed', red: () => true,
    dark: () => '', day: () => '' },
  ice: { name: 'The river', at: c => iceNight(c) && 'ice',
    dark: c => c.snow > .8 ? 'The ice will hold. Nobody skates without a moon to see by.' : 'The river’s going past, on its way to somewhere bigger.',
    day: c => c.snow > .8 ? 'Somebody has been skating. There’s half an eight.' : 'The river’s in no hurry.' },
  cat: { name: 'A grey cat', at: () => 'cat', dark: () => '', day: () => '' },
};
const iceNight = c => c.snow > .8 && fullNight(c) && span(c.t, H(18, 30), H(22, 45)) && c.sun < -6;
