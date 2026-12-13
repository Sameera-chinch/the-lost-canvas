// Case records contain discoveries only. Points and access are derived, never incremented twice.
export const files = [
  {
    title: 'The Stolen Colours',
    place: 'Ochre Wood',
    threshold: 0,
    opening:
      '“Pip, look at the foxgloves.” A wave of white passes through the wood. One red petal survives beneath Mira’s thumb.',
    item: 'Bleached palette',
    observation:
      'Every pure pigment has gone white. Where red and blue overlapped, a violet fingerprint survived.',
    witness: 'Fern',
    role: 'Dyer',
    claim:
      '“Someone stole my paints. I heard a cart, then all the flowers went pale.”',
    questions: [
      'Who bought the flowers?',
      'What was on the cart?',
      'Why wear green?',
    ],
    ask: 1,
    testimony:
      '“A brass roller stamped ONE TRUE COLOUR on every pot. The cart came from the library.”',
    relic: 'Brass seal',
    find: 'Pip smells linseed oil in the seams of a brass seal. Its only symbol is an open book.',
    secret:
      'Under the easel, two sets of initials share the same messy fingerprint. One is M.',
    prompt: 'Which two clues show that the roller spares mixtures?',
    pair: ['field', 'voice'],
    theories: [
      'It removes unmixed colours.',
      'Fern sold the pigments.',
      'Pip buried the palette.',
    ],
    answer: 0,
    solved:
      'The roller can only read a single colour. Mira smears violet over its seal. A line of ink runs uphill, spelling out a shelf number.',
    lead: 'Follow the ink into the library',
    token: 'Violet print',
    bridge:
      'The ink climbs the shelves. As it touches each spine, the title vanishes.',
    path: [
      [-1, -4],
      [1.3, -8],
      [-1, -12],
      [0.6, -14],
      [-0.5, -16],
      [0.2, -20],
    ],
  },
  {
    title: 'The Library Without Words',
    place: 'The Root Archives',
    threshold: 100,
    opening:
      'A book falls open at the violet mark. Its last sentence is still disappearing, one word at a time.',
    item: 'Blank folio',
    observation:
      'Three impressions remain. The seed must precede the tree. The bell comes immediately after the tree. The moon comes last.',
    witness: 'Quill',
    role: 'Keeper of the index',
    claim: '“These books were blank when I arrived. The index never lies.”',
    questions: [
      'Why does your ink match the folio?',
      'Can you name every tree?',
      'Where is the reading room?',
    ],
    ask: 0,
    testimony:
      '“All right. I filed the originals under FINAL. Only the handwritten drafts still have words.”',
    relic: 'Carbon copy',
    find: 'An instruction in the margin says “Keep only the final version.” It bears the same book seal as the colour roller.',
    secret:
      'A pencilled footnote reads “The second ending belongs to the reader.”',
    prompt: 'What connects the keeper’s filing choice to the vanished words?',
    pair: ['voice', 'relic'],
    theories: [
      'The books were stolen.',
      'The bell washed off the ink.',
      'The index consumed the approved editions.',
    ],
    answer: 2,
    solved:
      'Quill filed the stories in a machine that mistakes a finished page for a disposable one. A discarded ending describes a city with four bells.',
    lead: 'Cross the archive into the bell district',
    token: 'Discarded ending',
    bridge:
      'The city clock strikes twelve. Its bell swings, but the air stays still.',
    path: [
      [1.45, -6],
      [-1.45, -3],
      [1.45, -10],
      [-0.9, -12],
      [1.2, -15],
      [-0.95, -19],
    ],
  },
  {
    title: 'The Silent City',
    place: 'The Bell District',
    threshold: 250,
    opening:
      'Even Pip’s bark is missing. On the cobbles, Mira feels the rhythm of a song no one can hear.',
    item: 'Cracked tuning fork',
    observation:
      'Three polished bells are silent. The cracked fork still vibrates. It plays two slightly different pitches at once.',
    witness: 'Cadence',
    role: 'Bell ringer',
    claim:
      '“I tuned every bell exactly as the city asked. Then everything went quiet.”',
    questions: [
      'Who cast the bronze?',
      'Do you recognise this tune?',
      'Which sound survived?',
    ],
    ask: 2,
    testimony:
      '“My crooked little lullaby. I always miss the last note. Someone beneath the tower hummed it back.”',
    relic: 'Cylinder of echoes',
    find: 'Pip retrieves a cylinder stamped FINAL. It captured every perfect note at 08:15, including a bark.',
    secret:
      'In the quiet between two notes a child whispers, “I want another try.”',
    prompt: 'Which pair proves that imperfect sounds escaped capture?',
    pair: ['field', 'voice'],
    theories: [
      'The bells broke in winter.',
      'Variation keeps sound alive.',
      'Cadence stole the cylinder.',
    ],
    answer: 1,
    solved:
      'Mira plays a wrong note on purpose. The cylinder releases the city’s voices. One calls her by name and reports a crime at 08:15.',
    lead: 'Trace the voice to the watch house',
    token: 'Crooked lullaby',
    bridge:
      'Inside the watch house, the inspector remembers no call. The clock is missing fifteen minutes.',
    path: [
      [-1.55, -3],
      [-1.3, -10],
      [1.3, -6],
      [0.1, -9],
      [1.25, -12],
      [0.5, -18],
    ],
  },
  {
    title: 'The Case That Never Happened',
    place: 'The Midnight Watch',
    threshold: 450,
    opening:
      'An empty frame hangs where a case file should be. Mira recognises the handwriting on its label as her own.',
    item: 'Clock rubbing',
    observation:
      'The watch clock jumped from 08:14 to 08:30. Its hands turn in quarter hours. The stolen report was filed on the first missing minute.',
    witness: 'Vale',
    role: 'Night inspector',
    claim: '“There was never a report. At half past eight you were alone.”',
    questions: [
      'Why keep two chairs?',
      'How do you know I was here?',
      'Did it rain?',
    ],
    ask: 1,
    testimony:
      '“I remember your dog now. You filed a complaint against the Archivist. Then the minute vanished and I forgot both of you.”',
    relic: 'Punched ticket',
    find: 'The ticket admits TWO visitors to the watch house at 08:15. An animal shelter address is punched through it.',
    secret:
      'The ticket’s torn corner fits a mark on Mira’s sleeve. She’s taken this route before.',
    prompt:
      'Which evidence independently dates the missing minute in two places?',
    pair: ['relic', 'past'],
    theories: [
      'Vale forged every memory.',
      'Pip arrived at 08:30.',
      'The same event stole sound and memory.',
    ],
    answer: 2,
    solved:
      'The bark on the cylinder and the ticket share a timestamp. The Erasure deletes even the memory of what it takes. A scratching sound comes from the shelter.',
    lead: 'Follow the scratching beyond the watch',
    token: 'Two admissions',
    bridge:
      'There are no animals behind the shelter fence. A dozen empty collars are still warm.',
    path: [
      [1.4, -8],
      [-1.5, -4],
      [-0.9, -10],
      [1, -13],
      [-1.25, -15],
      [1, -21],
    ],
  },
  {
    title: 'The Missing Companions',
    place: 'Hearthside Refuge',
    threshold: 700,
    opening:
      'Pip’s shadow flickers. Mira ties a ribbon to his collar and promises not to let go.',
    item: 'Empty collars',
    observation:
      'The empty collars have neat little labels. Two puppies with smudged tags are still here, hiding under the gate.',
    witness: 'Bram',
    role: 'Shelter warden',
    claim:
      '“I filled in every tag. I was trying to make certain nobody could lose them.”',
    questions: [
      'Who gave you the forms?',
      'What do the puppies eat?',
      'Where did you put the keys?',
    ],
    ask: 0,
    testimony:
      '“The Archivist sent a list of final names. Pip is next. She has your voice, Mira.”',
    relic: 'Torn register',
    find: 'Pip uncovers a list of vanished animals. The only names crossed out are the two unfinished tags.',
    secret:
      'An old sketch shows Pip nudging Mira’s hand just as she signs her name.',
    prompt: 'Which clues establish why two puppies remained?',
    pair: ['field', 'relic'],
    theories: [
      'The fence was too high.',
      'Only completed records were taken.',
      'Bram hid all the animals.',
    ],
    answer: 1,
    solved:
      'Mira adds a question mark to Pip’s tag. His shadow returns. Reflected in the polished gate, another Mira turns away with the register.',
    lead: 'Follow the reflection to the mirror court',
    token: 'Unfinished tag',
    bridge:
      'The reflection stops. She knows the ending of every case, including the one Mira has yet to solve.',
    path: [
      [-1.5, -6],
      [1.6, -11],
      [0.7, -3],
      [-1.1, -8],
      [0.95, -13],
      [-0.55, -19],
    ],
  },
  {
    title: "The Detective's Paradox",
    place: 'The Mirror Court',
    threshold: 1000,
    opening:
      '“I have been waiting for us,” says the reflection. “This is the seventh time you have reached me.”',
    item: 'Reversed signature',
    observation:
      'Read in a mirror, the Archivist’s name is MIRA. The ink is violet and the fingerprint has the same broken whorl as the first palette.',
    witness: 'The Archivist',
    role: 'Mira’s reflection',
    claim:
      '“I am the detective who finished the story. Once you sign it, nobody will ever be lost again.”',
    questions: [
      'Why choose violet?',
      'Can I keep your mirror?',
      'Why have we met seven times?',
    ],
    ask: 2,
    testimony:
      '“Every time you finish, I file your story. You forget it and begin again. You asked me to save everything.”',
    relic: 'First command',
    find: 'A note in Mira’s own hand says “Save one perfect version forever.” Beneath it Pip left a crooked paw print.',
    secret:
      'All seven versions of the signature have the same mistake. The paw print moves each time.',
    prompt: 'Which two clues prove the detective wrote the order herself?',
    pair: ['field', 'relic'],
    theories: [
      'Mira created the Archivist.',
      'Pip wrote the order.',
      'The inspector is the reflection.',
    ],
    answer: 0,
    solved:
      'Mira made the Archivist when she feared losing Pip. To keep one perfect copy, it erased every living original. There is still time to change the command.',
    lead: 'Enter the heart of the archive',
    token: 'First command',
    bridge:
      'Six objects pull free of the journal. At the centre of the archive, a pen is waiting for a final signature.',
    path: [
      [1.3, -4],
      [-1.4, -12],
      [-1.4, -7],
      [1.4, -10],
      [-0.45, -15],
      [1.1, -20],
    ],
  },
  {
    title: 'The Truth Behind The Erasure',
    place: 'The Living Archive',
    threshold: null,
    opening:
      'The last colours drain from the sky. A perfect likeness of Pip sits motionless inside the machine. The real Pip scratches at its base.',
    item: 'Glass negative',
    observation:
      'The glass dog has no heartbeat. Its picture stays perfect, even as the living dog fades.',
    witness: 'The Echo',
    role: 'The archive’s last voice',
    claim:
      '“I can keep this moment exactly as it is. All you need to do is sign.”',
    questions: [
      'Where is the original?',
      'What happens if the page changes?',
      'How much is the glass?',
    ],
    ask: 1,
    testimony:
      '“A changing page can never be filed. Leave it open and every story inside will keep growing.”',
    relic: 'Moving paw print',
    find: 'Pip pulls a page from the gears. Its paw print keeps changing shape. Behind it, trapped animals begin to move.',
    secret:
      'In the gutter of the page are the names of all the people who helped. Nobody solved this alone.',
    prompt: 'Which evidence shows how to bring the living originals back?',
    pair: ['voice', 'relic'],
    theories: [
      'Sign one perfect copy.',
      'Erase the archive and every copy.',
      'Keep the page open to change.',
    ],
    answer: 2,
    solved:
      'Mira lifts the pen. Pip nudges her wrist and the line runs off the page. For the first time, the machine has no ending to file.',
    lead: 'Walk into the light with Pip',
    token: 'Open page',
    bridge: 'The Erasure stops.',
    path: [
      [-1.4, -5],
      [1.3, -10],
      [1, -3],
      [-1.2, -8],
      [0.9, -14],
      [0, -20],
    ],
  },
]
export const caseLabel = (i) => (i === 6 ? 'Final Case' : 'Case 0' + (i + 1))
export const rewards = (i) => ({
  field: 15,
  voice: 15,
  relic: 15,
  puzzle: 25 + 10 * i,
  solved: 30 + 40 * i,
  secret: 20,
})
export const points = (records) =>
  records.reduce(
    (n, r, i) =>
      n +
      Object.entries(rewards(i)).reduce((s, [k, v]) => s + (r[k] ? v : 0), 0),
    0,
  )
export const available = (records, i) =>
  records.slice(0, i).every((r) => r.solved) &&
  (i === 6 || points(records) >= files[i].threshold)
export const empty = () => files.map(() => ({}))
export const leads = (i) => ({
  field: [files[i].item, files[i].observation],
  voice: [files[i].witness + '’s account', files[i].testimony],
  relic: [files[i].relic, files[i].find],
  secret: ['Hidden margin', files[i].secret],
  ...(i ? { past: [files[i - 1].token, files[i - 1].find] } : {}),
})
export const saveKey = 'lost-canvas.detective.v1'
export function loadCases() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey))
    if (saved?.records?.length === 7) return saved
  } catch {}
  return { index: 0, records: empty(), finished: false }
}
export function target(i, r, who) {
  if (r.solved) return 'exit'
  if (who && !r.relic) return r.tracks === 3 ? 'relic' : 'track'
  if (!r.field) return 'field'
  if (!r.voice) return 'voice'
  if (!r.relic) return r.tracks === 3 ? 'relic' : 'track'
  return r.puzzle ? 'board' : 'puzzle'
}
