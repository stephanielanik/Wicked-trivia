export const categories = ['Plot and dialogue', 'Characters and cast', 'Props and background details', 'Songs and music', 'Easter eggs', 'Production trivia'] as const;
export const difficulties = ['Easy', 'Medium', 'Hard', 'Diabolical'] as const;
export const confidence = ['Unverified', 'Tentative', 'Confident', 'Verified'] as const;
export type Category = typeof categories[number];
export type Difficulty = typeof difficulties[number];
export type Question = {
  id: string; prompt: string; answer: string; explanation: string; category: Category;
  difficulty: Difficulty; source: string; verified: boolean; distractors: string[];
};
export const filmReference = 'https://en.wikipedia.org/wiki/Wicked_(2024_film)#Plot';
const credits = 'https://www.universalpictures.com/movies/wicked';
const music = 'https://en.wikipedia.org/wiki/Wicked:_The_Soundtrack';
export const screenplayReference = 'https://www.scriptslug.com/script/wicked-2024';
export const scenes = [
  ['munchkinland', 'No One Mourns the Wicked', 'From the opening images to Glinda’s account of the Witch', [
    'Which four travelers can you make out on the Yellow Brick Road before the celebration?',
    'What does the crowd do with the Witch effigy, and who sets it alight?',
    'Which question gets Glinda to talk about her own relationship with the Witch?',
  ]],
  ['childhood', 'Elphaba’s birth and childhood', 'Glinda recounts the Thropp family’s past', [
    'What color is the traveling salesman’s drink, and who drinks it?',
    'Who is in the room when Elphaba is born, and who calls attention to her skin?',
    'Who comforts young Elphaba after the other children taunt her, and what do they chant?',
  ]],
  ['dear-old-shiz', 'Arrival at Shiz', 'Arrival by water and the courtyard welcome before Miss Coddle’s announcements', [
    'Compare Galinda’s arrival by boat with Elphaba accompanying Nessarose. Who greets them?',
    'Which faculty members does the Shiz president introduce, and what subjects are named?',
    'Which three fields of study does Morrible name in her welcome?',
  ]],
  ['roommates', 'Dorm assignments and the courtyard outburst', 'Miss Coddle’s announcements through Morrible’s offer of private instruction', [
    'Record Miss Coddle’s title and the dormitory designations you can read or hear.',
    'What does Galinda say she has already been assigned, and what is the title of the essay she mentions to Morrible?',
    'How does Miss Coddle misunderstand Elphaba’s role when she greets Nessarose? What happens when staff try to move Nessarose?',
    'Which people and objects move during the outburst, and what does Morrible do in response?',
    'How does Galinda accidentally volunteer to share her suite, and what instruction does Morrible offer Elphaba privately?',
  ]],
  ['wizard-and-i', 'The Wizard and I', 'Elphaba imagines how meeting the Wizard could change her life', [
    'What change to her appearance does Elphaba imagine the Wizard offering?',
    'What celebration does she envision, and what is it supposedly celebrating?',
    'At the climactic outdoor leap, which shapes or details can you actually make out in the sky?',
  ]],
  ['loathing', 'The roommates and What Is This Feeling?', 'Inside the shared room, through the letters home and campus montage', [
    'Which belongings show how Galinda has divided up the room, and where is Elphaba expected to sleep?',
    'How do the roommates address their letters home, and which details do they each single out about the other?',
    'During the montage, how do the students show whose side they are on, and what makes Galinda jump in the dorm room?',
  ]],
  ['dillamond', 'Doctor Dillamond’s history class', 'The lesson on the Great Drought and the message that ends class', [
    'Which Animals and academic tasks does Dillamond pair when describing the old Shiz?',
    'Transcribe the message behind the teaching display, including its capitalization.',
    'Who stays after class, what flower do they discuss, and why does Dillamond say he likes it?',
  ]],
  ['sorcery', 'Morrible’s private levitation lesson', 'Elphaba practices with Morrible after Dillamond’s class', [
    'What object is Elphaba supposed to levitate, and what does Morrible tell her to do with her eyes and toes?',
    'Which parts of the room react while Elphaba talks about what happened to Dillamond?',
    'Where does the object land, and how does Morrible connect emotion to Elphaba’s chances of meeting the Wizard?',
  ]],
  ['something-bad', 'Something Bad', 'Elphaba follows Dillamond and overhears the Animals’ meeting', [
    'Which Animals attend the meeting, and which cases of lost speech are described?',
    'How does Dillamond react when he discovers Elphaba has overheard them?',
    'Whom does Elphaba expect to help the Animals, and how does Dillamond respond?',
  ]],
  ['fiyero', 'Fiyero arrives at Shiz', 'Elphaba meets Fiyero and his horse before the library scene', [
    'What is Elphaba doing when Fiyero and his horse come upon her?',
    'Who speaks first in the encounter, and how does the horse take part?',
    'Which assumptions about Elphaba does Fiyero voice, and how does she answer him?',
  ]],
  ['dancing', 'Dancing Through Life and the Ozdust invitations', 'The moving library, the invitation pairings, and the gift of the hat', [
    'Watch which circular shelves and ladders rotate, and how Fiyero uses them to climb or cross the library.',
    'Who handles Boq’s red handkerchief, and where does Galinda put it during their exchange?',
    'Trace whom Boq approaches first, whom Galinda redirects him to, and whom Galinda plans to go with.',
    'In the dorm, whom does Galinda credit for the pointed hat, and what reason does she give Elphaba for wearing it?',
  ]],
  ['ozdust', 'Arrival and dancing at the Ozdust Ballroom', 'The students reach the club, then Galinda joins Elphaba on the floor', [
    'How do the students reach the ballroom, and which performers or instruments can you pick out inside?',
    'What does Nessarose assume about Boq’s invitation, and what explanation does he give her?',
    'What does Morrible hand Galinda, and what does she tell her about Elphaba’s role in getting her into the seminar?',
    'Trace the reaction to Elphaba’s hat, the first movement Galinda copies, and when the music resumes.',
  ]],
  ['popular', 'Popular', 'Back in the dorm after the Ozdust, Galinda offers Elphaba a makeover', [
    'What does Galinda try to turn into a ball gown, and how many attempts can you count?',
    'Which makeover prop does Galinda place in Elphaba’s hair, and what does Elphaba do when she sees herself in the mirror?',
    'When the red shoes appear, count the heel clicks from the film rather than assuming a total.',
  ]],
  ['classroom-rescue', 'Dillamond’s removal and the lion cub', 'The new professor demonstrates the cage and the cub escapes', [
    'Who announces the replacement teacher, and how does the professor explain what the cage is meant to prevent?',
    'What flowers rise in the classroom, and which student is still awake and helps Elphaba?',
    'How do they carry the cub out, and what do they give it to drink in the woods?',
  ]],
  ['not-that-girl', 'I’m Not That Girl', 'The conversation in the woods gives way to Elphaba’s solo', [
    'Who notices the scratch, and how does Fiyero explain it?',
    'When Fiyero says he needs to get to safety, what does he then say he meant?',
    'Which hair color and imagery does Elphaba use to describe the girl she thinks Fiyero wants?',
  ]],
  ['invitation', 'The Wizard’s invitation and the train departure', 'The invitation arrives at Shiz before the party gathers at the station', [
    'Describe the miniature carrier for the invitation and the sounds it makes as it approaches.',
    'What title does the invitation use for the Wizard, and what restriction is read aloud?',
    'What does Morrible do when it starts to rain, and how does she explain it?',
    'At the station, what reason does Galinda give for changing her name, and who decides to travel with Elphaba?',
  ]],
  ['emerald-city', 'One Short Day and Wizomania', 'From the city visit through the stage show, before entering the palace', [
    'Which matching accessories do Elphaba and Glinda pick up as they explore the city?',
    'What does the Wizomania show say about the Grimmerie, and what qualifies the newcomer as the expected Wizard in its story?',
    'How is the balloon represented on the Wizomania stage, and who performs the account of the Wizard’s arrival?',
  ]],
  ['sentimental-man', 'Meeting the Wizard and A Sentimental Man', 'From the mechanical greeting through the song and the model of Oz', [
    'How does the mechanical head introduce itself, and what changes when the Wizard recognizes Elphaba?',
    'What keepsake does the Wizard produce for Elphaba, and where does he appear to find it?',
    'Who operates the road-color mechanism, which colors do they try, and who asks to return to yellow?',
    'What relationship does the Wizard say he always wanted during the song?',
  ]],
  ['wizard', 'An audience with the Wizard: the Grimmerie', 'After the song, the Wizard asks Elphaba to demonstrate her magic', [
    'What does Elphaba ask him to do for the Animals, and what does he demand first?',
    'Who presents the Grimmerie, which kind of spell is suggested, and who can read the writing?',
    'Which monkey is singled out, how do the other monkeys react, and what new use does the Wizard see for them?',
  ]],
  ['escape', 'Flight through the palace', 'Elphaba takes the Grimmerie and flees, before the broom spell', [
    'Who follows Elphaba out of the throne room, and what does Glinda urge her to do?',
    'Which actions in the palace show who controls the guards and the flying monkeys?',
    'What accusations does Morrible make in the announcement, and what does she tell Oz to disbelieve?',
  ]],
  ['gravity', 'Defying Gravity: the broom and the leap', 'The attic spell, the decision to part, and Elphaba’s first flight', [
    'Which spell does Glinda recognize, and which object finally levitates?',
    'What does Glinda put around Elphaba, and when does she do it relative to the guards breaking in?',
    'Who draws the guards’ attention at the ledge, and what reflection appears as Elphaba falls?',
  ]],
  // Keep the retired section’s ID so its checklist state and associated observations remain accessible.
  ['balloon', 'Defying Gravity: the final intercut', 'Reactions across Oz after Elphaba takes flight, through the closing title', [
    'What happens to Governor Thropp as Nessarose hears the broadcast?',
    'Who leaves Shiz on horseback, and what is happening at the university as he rides out?',
    'Which opening-song refrain returns in the final confrontation, and what wording appears on the closing title?',
  ]],
].map(([id, title, context, prompts]) => ({ id: id as string, title: title as string, context: context as string, prompts: prompts as string[] }));

function seed(id: string, prompt: string, answer: string, explanation: string, category: number, difficulty: number, source: string, distractors: string[]): Question {
  return { id, prompt, answer, explanation, category: categories[category], difficulty: difficulties[difficulty], source, verified: true, distractors };
}
export const seeds: Question[] = [
  seed('elphaba-actor','Who plays Elphaba?','Cynthia Erivo','Erivo stars as Elphaba Thropp.',1,0,credits,['Ariana Grande','Michelle Yeoh','Marissa Bode']),
  seed('glinda-actor','Who plays Glinda?','Ariana Grande','Grande plays Glinda, introduced at Shiz as Galinda.',1,0,credits,['Cynthia Erivo','Bowen Yang','Michelle Yeoh']),
  seed('school','What university do Elphaba and Galinda attend?','Shiz University','They meet at Shiz and become roommates.',0,0,filmReference,['Oz Academy','Emerald City University','Gillikin College']),
  seed('director','Who directed Wicked (2024)?','Jon M. Chu','Chu is credited as the film’s director.',5,1,credits,['Stephen Daldry','Rob Marshall','Kenny Ortega']),
  seed('goat','What kind of Animal is Doctor Dillamond?','A goat','Doctor Dillamond is a talking goat and a professor at Shiz.',1,1,filmReference,['A horse','A lion','A bear']),
  seed('sisters','What is the name of Elphaba’s younger sister?','Nessarose','Nessarose Thropp arrives at Shiz with Elphaba.',1,0,filmReference,['ShenShen','Galinda','Pfannee']),
  seed('book','What is the name of the spellbook Elphaba reads at the palace?','The Grimmerie','Elphaba reads from the Grimmerie in the Wizard’s presence.',2,1,filmReference,['The Ozian Almanac','The Book of Shadows','The Wizard’s Codex']),
  seed('ozdust','What is the name of the ballroom Fiyero invites the students to?','The Ozdust Ballroom','The students leave Shiz for a night at the Ozdust.',0,1,filmReference,['The Emerald Ballroom','The Poppy Ballroom','The Gillikin Ballroom']),
  seed('composer','Who wrote the songs for the stage musical adapted into the film?','Stephen Schwartz','Schwartz wrote the music and lyrics for Wicked.',5,1,music,['Stephen Sondheim','Alan Menken','Andrew Lloyd Webber']),
  seed('duet','Which song do the roommates sing about their initial dislike of one another?','What Is This Feeling?','The song follows Elphaba and Galinda’s initial clashes at Shiz.',3,0,music,['Popular','One Short Day','Something Bad']),
  seed('city-song','Which song accompanies Elphaba and Glinda’s visit to the Emerald City?','One Short Day','The visit begins before their audience with the Wizard.',3,1,music,['Dancing Through Life','The Wizard and I','No One Mourns the Wicked']),
  seed('final-song','What song closes the film’s main story?','Defying Gravity','Elphaba sings it during the film’s climactic escape.',3,0,music,['Popular','I’m Not That Girl','Something Bad']),
];
