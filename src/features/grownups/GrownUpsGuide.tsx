interface Tip {
  title: string;
  body: string;
}

/** Condensed from the sources listed below; kept short so a tired parent can scan it. */
const TIPS: readonly Tip[] = [
  {
    title: 'Check for constipation first',
    body: 'Holding poop in is often driven by pain from hard poops. Ask your doctor or paediatrician to check for constipation. Treating it goes hand in hand with easing the fear.',
  },
  {
    title: 'Play together, without pressure',
    body: 'Play at calm times, a few minutes at a time. The game is for getting familiar, not a test. Never make toilet time depend on the game, or the game on toilet time.',
  },
  {
    title: 'Same words, same steps, every time',
    body: 'Use one word for poop everywhere (set it above). Copy the Toilet Time picture strip and put it next to the real toilet. Follow the whole routine even when nothing comes out.',
  },
  {
    title: 'Comfortable position',
    body: 'Use a step stool so feet are flat and knees are a little higher than hips, then lean forward. Blowing bubbles or a pinwheel helps the tummy relax.',
  },
  {
    title: 'Making the flush less scary',
    body: 'Count “3, 2, 1” before every flush. Let your child watch from the doorway at first, then come a little closer each time. Flushing can wait until after hand washing. Calm music can soften the noise.',
  },
  {
    title: 'Check the bathroom for sensory triggers',
    body: 'Loud fans, strong smells, bright lights, a cold or wobbly seat. A smaller seat insert and a footstool help many children feel secure.',
  },
  {
    title: 'Small steps are progress',
    body: 'Some children start by sitting on the toilet with a nappy or pull-up still on. Calm praise works for some children. Others prefer a quiet routine followed by a favourite activity. Never shame or punish accidents.',
  },
  {
    title: 'Why Plop is a character',
    body: 'Clinicians use stories like “Poo Goes to Pooland”, where poop has somewhere happy to go and the child helps it get there. Some children feel they lose part of themselves when they flush. So Plop is never destroyed: Plop becomes plant food and helps flowers grow.',
  },
];

const SOURCES: readonly { label: string; url: string }[] = [
  {
    label: 'National Autistic Society: Toileting, a guide for parents',
    url: 'https://www.autism.org.uk/advice-and-guidance/behaviour/toileting/parents',
  },
  {
    label: 'ERIC: Toileting support for autistic children',
    url: 'https://eric.org.uk/toileting-support-for-autistic-children/',
  },
  { label: 'ERIC: Stool withholding', url: 'https://eric.org.uk/childrens-bowels/stool-withholding/' },
  { label: 'ERIC: Toilet anxiety and toilet phobia', url: 'https://eric.org.uk/information/toilet-anxiety/' },
  {
    label: 'Raising Children Network: Toilet training autistic children',
    url: 'https://raisingchildren.net.au/autism/health-wellbeing/toileting-hygiene/toilet-training-autism',
  },
  {
    label: 'NHS CNTW: Poo Goes to Pooland (Tamsin Black)',
    url: 'https://cntw.nhs.uk/resource-library/poo-goes-to-pooland',
  },
  {
    label: 'Cleveland Clinic: What to do when your kid refuses to poop',
    url: 'https://health.clevelandclinic.org/what-should-you-do-when-your-kid-refuses-to-poop',
  },
];

export function GrownUpsGuide() {
  return (
    <>
      <section className="grownups-card">
        <h2>Tips from the experts</h2>
        {TIPS.map((tip) => (
          <div key={tip.title} className="tip">
            <h3>{tip.title}</h3>
            <p>{tip.body}</p>
          </div>
        ))}
      </section>

      <section className="grownups-card">
        <h2>Sources</h2>
        <ul className="sources">
          {SOURCES.map((source) => (
            <li key={source.url}>
              {source.label}
              <br />
              <span className="source-url">{source.url}</span>
            </li>
          ))}
        </ul>
        <p className="disclaimer">
          This game supports, but does not replace, advice from your child’s doctor, nurse or occupational therapist. If
          your child has tummy pain, blood in their poop, vomiting or a swollen tummy, contact a doctor.
        </p>
      </section>
    </>
  );
}
