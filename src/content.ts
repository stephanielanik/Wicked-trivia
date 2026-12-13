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
export const scenes = [
  ['munchkinland', 'No One Mourns the Wicked', 'Opening celebrations in Munchkinland', ['Read legible signs and banners near the celebration.', 'Look for props used to represent the Wicked Witch.', 'Listen for the first questions the crowd asks Glinda.']],
  ['childhood', 'Elphaba’s childhood', 'Glinda’s account of Elphaba’s early life', ['Compare the costumes and accessories of the adults in the flashback.', 'Record the objects visible around Elphaba as a child.', 'Note who witnesses each display of magic.']],
  ['dear-old-shiz', 'Arrival at Shiz', 'Elphaba and Nessarose arrive at the university', ['Scan entrance signs, crests and school colors.', 'Describe Nessarose’s wheelchair and any accessories.', 'Track where students stand during the magical outburst.']],
  ['roommates', 'Room assignments', 'Madame Morrible takes an interest in Elphaba', ['Listen for the exact wording of the room assignment.', 'Compare what each roommate brings into the room.', 'Look for books, furnishings and architectural motifs.']],
  ['wizard-and-i', 'The Wizard and I', 'Elphaba imagines a future with the Wizard', ['Track transitions between indoor and outdoor locations.', 'Note changes in light, color and costume details.', 'Listen for references to what Elphaba hopes the Wizard will do.']],
  ['loathing', 'What Is This Feeling?', 'The roommates write home and clash', ['Compare stationery, pens and any readable writing.', 'Look for repeating gestures in the ensemble.', 'Record changes to the room as the song progresses.']],
  ['dillamond', 'Doctor Dillamond’s classroom', 'A lesson turns into a warning', ['Transcribe the blackboard message and its capitalization.', 'Look for teaching aids, diagrams and readable book titles.', 'Note how the students respond and who stays behind.']],
  ['something-bad', 'Something Bad', 'Elphaba learns what is happening to the Animals', ['Record the Animals named or shown.', 'Check what objects or materials accompany the warnings.', 'Listen for the distinction between losing speech and being forbidden to speak.']],
  ['fiyero', 'Fiyero arrives', 'Elphaba encounters Fiyero', ['Note the order of introductions and greetings.', 'Describe Fiyero’s riding outfit and equipment.', 'Listen for how he addresses his horse.']],
  ['dancing', 'Dancing Through Life', 'Fiyero leads the students toward a night out', ['Look for legible titles and signs in the library.', 'Sketch how the library shelving moves.', 'Notice who handles the hat before Elphaba wears it.']],
  ['ozdust', 'The Ozdust Ballroom', 'The students go dancing and Glinda joins Elphaba', ['Look for signs or decorations at the entrance.', 'Compare accessories, hats and dance-floor costumes.', 'Watch the order in which characters begin to dance.']],
  ['popular', 'Popular', 'Glinda gives Elphaba a makeover', ['List the makeover props in order.', 'Observe how the two sides of the room differ.', 'Listen for names and comparisons in Glinda’s advice.']],
  ['sorcery', 'Sorcery lessons', 'Elphaba and Galinda study with Madame Morrible', ['Record what objects Morrible asks the students to use.', 'Listen for how Morrible describes the source of Elphaba’s power.', 'Compare Elphaba’s and Galinda’s attempts.']],
  ['classroom-rescue', 'A new teacher and the lion cub', 'The classroom is taken over and Elphaba intervenes', ['Check the cage for markings and distinctive hardware.', 'Note who remains awake during the classroom disruption.', 'Record the route and the objects carried out of the room.']],
  ['not-that-girl', 'I’m Not That Girl', 'Elphaba reflects after the rescue', ['Note the location and objects carried from the preceding scene.', 'Watch for costume or lighting contrasts between characters.', 'Track what prompts the song to begin.']],
  ['invitation', 'The invitation and departure', 'Elphaba prepares to travel to the Emerald City', ['Read any visible text and seals on the invitation.', 'Listen for the name announcement and surrounding reactions.', 'Study station signs, luggage, and train markings.']],
  ['emerald-city', 'One Short Day', 'Elphaba and Glinda explore the Emerald City', ['Read storefront, street and theater signs.', 'Check the stage show for familiar performers and their credits.', 'Track repeated emblems in clothing, architecture and props.']],
  ['sentimental-man', 'A Sentimental Man', 'The Wizard introduces himself to his visitors', ['Look for repeated images or shapes in the Wizard’s chambers.', 'Record the tools the Wizard handles and the order in which he uses them.', 'Listen for what the Wizard says he wanted.']],
  ['wizard', 'An audience with the Wizard', 'Elphaba is offered a chance to demonstrate her magic', ['Describe the Wizard’s room and mechanical equipment.', 'Check the Grimmerie’s cover and visible page markings.', 'Record changes in the monkeys and who reacts first.']],
  ['escape', 'The palace escape', 'Elphaba and Glinda flee after the spell', ['Watch the route through the palace and how the doors work.', 'Listen for language used in the public announcement.', 'Note when Elphaba acquires each object she takes with her.']],
  ['balloon', 'The balloon escape attempt', 'Elphaba and Glinda look for a way out of the palace', ['Look for markings on the balloon and its basket.', 'Trace the changes in the room as the escape goes wrong.', 'Record where the characters go next.']],
  ['gravity', 'Defying Gravity', 'The confrontation above the Emerald City', ['Record when the broom begins to move and when it is ridden.', 'Track the cloak and other changes in Elphaba’s silhouette.', 'Watch the order of reaction shots, final images and title cards.']],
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
