/**
 * The words on each collection page: heading, introduction, buying advice,
 * questions and links.
 *
 * Collection pages used to be a one-line blurb above a grid, 36 to 48 words
 * in some cases, which gives a customer nothing to decide with and a search
 * engine nothing to rank.
 *
 * Rules for editing:
 *  - Say only what we can stand behind. Prices come from the belts on sale
 *    through `facts`, and delivery times from lib/site.ts, so neither can go
 *    out of date here.
 *  - Never name another company's promotion, league or title. It is a public
 *    claim to sell their goods. See the note in lib/seoMeta.ts.
 *  - Links are written as [label](/path).
 */

import { ALL_BELTS_SLUG } from './tiers';
import type { BuildPrice } from './builds';
import { formatPrice, listText } from './format';
import { site } from './site';

export interface CollectionContent {
  /** The page's main heading. */
  heading: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
  faqs: { question: string; answer: string }[];
  /** Pages a visitor here is likely to want next. */
  links: { label: string; href: string }[];
  /** Adds the table of builds and prices. */
  buildTable?: boolean;
  /**
   * Sells made-to-order work, so it is worth finding in search even with few
   * or no belts listed. Without this an empty collection is hidden from
   * search until it has stock.
   */
  madeToOrder?: boolean;
}

export interface CollectionFacts {
  /** Belts on this page. */
  count: number;
  /** Belts in the whole shop. */
  total: number;
  builds: BuildPrice[];
}

const GUIDE = {
  choose: '/blog/how-to-choose-a-championship-belt',
  cost: '/blog/how-much-does-a-championship-belt-cost',
  thickness: '/blog/2mm-vs-4mm-vs-6mm-championship-belts',
  metals: '/blog/choosing-a-championship-belt-plate-material',
  gold: '/blog/are-championship-belts-real-gold',
  making: '/blog/how-championship-belts-are-made',
  design: '/blog/design-your-own-championship-belt',
  fantasy: '/blog/fantasy-football-championship-belt-guide',
  size: '/blog/championship-belt-size-guide',
  care: '/blog/how-to-clean-a-championship-belt',
  replica: '/blog/custom-vs-replica-championship-belts',
  fight: '/blog/boxing-and-mma-championship-belts-for-promotions',
} as const;

const SHELF = {
  all: { label: 'All championship belts', href: `/collections/${ALL_BELTS_SLUG}` },
  wrestling: { label: 'Wrestling championship belts', href: '/collections/wrestling-championship-belts' },
  cnc: { label: 'HD and CNC belts', href: '/collections/hd-cnc-championship-belts' },
  gold: { label: '24K gold belts', href: '/collections/24k-gold-championship-belts' },
  brass: { label: 'Brass belts', href: '/collections/brass-championship-belts' },
  custom: { label: 'Custom title belt designs', href: '/collections/custom-championship-belts' },
  boxing: { label: 'Boxing belts', href: '/collections/boxing-championship-belts' },
  mma: { label: 'MMA belts', href: '/collections/mma-championship-belts' },
  fantasy: { label: 'Fantasy football belts', href: '/collections/fantasy-league-belts' },
  football: { label: 'Football belts', href: '/collections/football-championship-belts' },
} as const;

const DELIVERY = `Processing takes ${site.fulfilment.processingTime} and delivery takes ${site.fulfilment.shippingTime}. Shipping is free to the ${listText(site.shipping.freeTo)}.`;

const RUSH = {
  question: 'Can you make one in time for our event?',
  answer:
    'Often, yes. Send us the date with your design and we will tell you whether it is possible before you pay anything. If it is too tight, we will say so.',
};

export function collectionContent(slug: string, facts: CollectionFacts): CollectionContent | null {
  const from = (build: string): string | null => {
    const found = facts.builds.find((b) => b.name === build);
    return found ? formatPrice(found.min, found.currency) : null;
  };

  const brass = from('2mm Brass');
  const standard = from('4mm Standard');
  const cnc4 = from('4mm CNC');
  const cnc6 = from('6mm CNC');

  /** What a quote is likely to be near, for pages that sell custom work. */
  const guidePrice =
    brass && cnc4 && cnc6
      ? ` As a guide, our existing designs start at ${brass} in 2mm brass, ${cnc4} in 4mm CNC and ${cnc6} in 6mm CNC.`
      : '';

  switch (slug) {
    case ALL_BELTS_SLUG:
      return {
        heading: 'All Championship Belts',
        intro: `Every belt we make, in one place: ${facts.total} designs, each made to order. Choose a design, then pick the plate thickness, strap size and leather colour on its page. Delivery to the ${listText(site.shipping.freeTo)} is free.`,
        buildTable: true,
        sections: [
          {
            title: 'Choosing a build',
            paragraphs: [
              'Most designs can be ordered in four builds. The artwork is the same in each one. What changes is the metal, how thick it is and how deeply the design is cut, and that is what moves the price.',
              `Think about where the belt will spend its time. A 2mm brass belt is the lightest, so it suits a costume, a photo wall or a young champion. A 6mm CNC belt has the deepest detail and real weight in the hand, so it suits a display case or a title that is defended every season. Our guide to [2mm, 4mm and 6mm plates](${GUIDE.thickness}) compares them side by side.`,
            ],
          },
          {
            title: 'What the price includes',
            paragraphs: [
              'Strap size, leather colour and a nameplate engraving of up to 24 characters do not change the price you see. Straps come in adult, kids and a mini display size, in black, oxblood, brown, white, blue or red leather.',
              `${DELIVERY} Delivery to other countries is quoted with your order.`,
            ],
          },
        ],
        faqs: [
          {
            question: 'Are these belts in stock or made to order?',
            answer:
              'Made to order. You choose the build, strap size, leather colour and engraving, and we start on your belt once the payment has been checked.',
          },
          ...(brass
            ? [
                {
                  question: 'What is the cheapest championship belt you make?',
                  answer: `The 2mm brass build, which starts at ${brass}. Nearly every design on this page can be ordered in it.`,
                },
              ]
            : []),
          {
            question: 'Can you change a design shown here?',
            answer:
              'Yes. Names, colours, logos and side plates can all be changed. Send it as a [custom order](/custom) with a note or a sketch, and we will quote the change before any work starts.',
          },
        ],
        links: [SHELF.wrestling, SHELF.cnc, SHELF.gold, SHELF.brass, { label: 'How to choose a belt', href: GUIDE.choose }],
      };

    case 'wrestling-championship-belts':
      return {
        heading: 'Wrestling Championship Belts',
        intro: `Heavyweight, tag team, women’s and midcard title designs, with etched or machine-cut metal plates on leather straps. There are ${facts.count} to choose from, and you can have a name engraved on any of them.`,
        sections: [
          {
            title: 'Which wrestling belt is right for you?',
            paragraphs: [
              'Start with the shape. Wide ovals and crown plates look traditional and fill a display case. Winged and eagle designs are tall and flared, with a lot of engraved detail. Large modern plates are built around one big emblem that reads clearly from across a room.',
              `Then choose the plate. For a costume or a child, 2mm brass is light and costs the least. For a collector, or a promotion that will put the belt on camera, a 4mm or 6mm CNC plate shows far more depth. Our guide explains [how plate thickness changes a belt](${GUIDE.thickness}).`,
            ],
          },
          {
            title: 'Title belts for your own promotion',
            paragraphs: [
              'If you run shows, you want your own name in the centre. We can design a main title, a tag team pair and matching side plates as one set. Send your logo through our [custom belt page](/custom) and tell us how many belts you need.',
            ],
          },
        ],
        faqs: [
          {
            question: 'Will a wrestling belt fit my waist?',
            answer: `The strap closes with snaps, so it adjusts. Send us your waist measurement with the order and we will set the snap positions to match. Our [size guide](${GUIDE.size}) shows how to measure.`,
          },
          {
            question: 'Do you make wrestling belts for kids?',
            answer:
              'Yes. Choose the kids strap on any belt. The 2mm brass build is the lightest, so it is usually the best choice for a child.',
          },
          {
            question: 'How long does a belt take to arrive?',
            answer: `${DELIVERY}`,
          },
        ],
        links: [SHELF.cnc, SHELF.gold, SHELF.custom, { label: 'Custom or replica: which to buy', href: GUIDE.replica }],
      };

    case 'hd-cnc-championship-belts':
      return {
        heading: 'HD and CNC Championship Belts',
        intro:
          'CNC plates are cut from solid metal by a computer-controlled machine, not cast in a mould. Edges stay crisp, lettering stands well clear of the background and the plate has real weight. Most of our product photos show this build.',
        sections: [
          {
            title: '4mm or 6mm?',
            paragraphs: [
              `Both are cut the same way${cnc4 && cnc6 ? `, from ${cnc4} in 4mm and from ${cnc6} in 6mm` : ''}. A 4mm plate is easier to wear for a whole event. A 6mm plate gives the cutter more metal to work with, so the raised parts stand further off the background and the belt feels heavier.`,
              'If the belt will mostly hang on a wall or sit in a case, go for 6mm. If somebody will wear it through an evening, 4mm is the more comfortable choice.',
            ],
          },
          {
            title: 'Stacked, 10mm and thicker builds',
            paragraphs: [
              'A stacked plate is built from separate cut layers mounted on top of each other, so a crown, globe or eagle sits on its own level. Some designs can also be made in 10mm, 16mm or 20mm. Treat those as display pieces first. They are much heavier than a 6mm belt, so tell us if you plan to wear one.',
            ],
          },
        ],
        faqs: [
          {
            question: 'What does HD mean on a championship belt?',
            answer:
              'HD is the name we use for deep machine cutting. An HD plate and a CNC plate are made the same way: the design is cut into the metal by machine, much deeper than a standard etch.',
          },
          {
            question: 'How heavy is a CNC belt?',
            answer:
              'It depends on the size of the plates and how many there are, so we do not publish one figure. Ask us about the belt you are considering and we will give you the weight of that design.',
          },
          {
            question: 'Can my own design be CNC cut?',
            answer:
              'Yes. Send a logo, a drawing or a clear photo through our [custom belt page](/custom). We prepare the plate artwork and you approve it before anything is cut.',
          },
        ],
        links: [SHELF.gold, SHELF.wrestling, { label: 'How championship belts are made', href: GUIDE.making }, { label: 'Brass, zinc and CNC compared', href: GUIDE.metals }],
      };

    case '24k-gold-championship-belts':
      return {
        heading: '24K Gold Championship Belts',
        intro:
          'These belts are plated with 24K gold over a polished nickel base, not painted or lacquered yellow. Some are gold all over. Others keep parts of the plate silver, so the lettering and borders stand out.',
        sections: [
          {
            title: 'What 24K gold plating really is',
            paragraphs: [
              `No championship belt at these prices is solid gold, and we would rather say so. The plate is a base metal that is polished, covered with nickel and then plated with a thin layer of 24K gold. The polishing matters most: gold follows whatever is underneath it, so a smooth base gives a deep shine and a rough one looks dull. Our guide answers the question [are championship belts real gold](${GUIDE.gold}) in full.`,
            ],
          },
          {
            title: 'Keeping the gold looking new',
            paragraphs: [
              `Wipe the plates with a soft, dry cloth after handling, and keep the belt somewhere dry. Never use metal polish. It is made to remove a thin layer of metal, and here that layer is the gold. There is more in our guide to [cleaning and storing a belt](${GUIDE.care}).`,
            ],
          },
        ],
        faqs: [
          {
            question: 'Is the gold real?',
            answer:
              'Yes. It is genuine 24K gold, applied as plating. It is a thin layer over nickel and a base metal, not solid gold.',
          },
          {
            question: 'Will the gold wear off?',
            answer:
              'Plating is thin, so it lasts longest on a belt that is displayed and handled gently. Constant rubbing against clothing, rough surfaces or metal polish will wear it.',
          },
          {
            question: 'Can I have silver or two-tone plates instead?',
            answer:
              'Yes. Several designs are made in silver chrome, and others combine gold and silver. Ask us before you order if you want a finish that is not shown in the photos.',
          },
        ],
        links: [SHELF.cnc, SHELF.wrestling, SHELF.all, { label: 'How much does a belt cost?', href: GUIDE.cost }],
      };

    case 'brass-championship-belts':
      return {
        heading: 'Brass Championship Belts',
        intro: `Solid brass is our lightest and least expensive plate${brass ? `, from ${brass}` : ''}. The design is etched into a 2mm sheet and set on a genuine leather strap, so it is still a real metal belt.`,
        sections: [
          {
            title: 'When brass is the right choice',
            paragraphs: [
              'Brass suits a gift, a first belt, a costume or a league on a budget. At 2mm it is comfortable to wear over a shoulder all evening. Bold lettering and simple shapes look their best on it.',
              `What you give up is depth. An etched brass plate is flatter than a thicker or machine-cut one, so fine scrollwork will not stand out as much. If you plan to look at the belt closely every day, compare [brass, zinc and CNC plates](${GUIDE.metals}) first.`,
            ],
          },
          {
            title: 'Not only the belts on this page',
            paragraphs: [
              `Nearly every design in the shop can be made in 2mm brass. Open any belt in our [full collection](/collections/${ALL_BELTS_SLUG}) and choose “2mm Brass” under Build to see its price.`,
            ],
          },
        ],
        faqs: [
          {
            question: 'What is the difference between 2mm brass and 4mm Standard?',
            answer: `Thickness and depth. The 4mm Standard build is twice as thick and more deeply etched, so it is heavier and the design stands out more.${standard ? ` It starts at ${standard}.` : ''}`,
          },
          {
            question: 'Is a brass belt good for a child?',
            answer:
              'It is usually the best choice, because it is the lightest. Pick the kids strap size when you order.',
          },
        ],
        links: [SHELF.all, SHELF.wrestling, { label: '2mm, 4mm and 6mm compared', href: GUIDE.thickness }, { label: 'How much does a belt cost?', href: GUIDE.cost }],
      };

    case 'zinc-championship-belts':
      return {
        heading: 'Zinc Championship Belts',
        intro:
          'Zinc holds a deeper etch than brass, so letters and scrollwork throw a real shadow instead of looking printed. It sits between brass and CNC for both detail and price.',
        sections: [
          {
            title: 'Where zinc fits',
            paragraphs: [
              'Zinc plates are cast. Metal fills a deep mould, which suits texture: feathers, rope borders, leaves and scrollwork. A CNC plate is cut from solid metal, so its edges are crisper, and it costs more for that reason.',
              `Only a few designs are listed on this page. If you like another belt in [our full collection](/collections/${ALL_BELTS_SLUG}), ask us whether it can be made in zinc.`,
            ],
          },
        ],
        faqs: [
          {
            question: 'Is zinc or brass better for a championship belt?',
            answer: `Zinc is better for detail. Brass is lighter and costs less. For a display belt most people prefer zinc or CNC, and for a costume or a gift brass is enough. See [brass, zinc and CNC compared](${GUIDE.metals}).`,
          },
          {
            question: 'Does zinc rust?',
            answer:
              'No. Rust only forms on iron and steel. Zinc can turn dull or spotty if it is kept damp, which is one reason the plates are plated. Keep the belt dry and wipe it with a soft cloth.',
          },
        ],
        links: [SHELF.cnc, SHELF.brass, SHELF.all, { label: 'Brass, zinc and CNC compared', href: GUIDE.metals }],
      };

    case 'custom-championship-belts':
      return {
        heading: 'Custom Title Belt Designs',
        intro:
          'Belts with custom side plates, printed leather or a chosen colour scheme. Order one as it is, change the parts you want, or use it as a reference for a design of your own.',
        sections: [
          {
            title: 'What can be changed',
            paragraphs: [
              'Nearly everything: the centre artwork and wording, the side plates and how many there are, the stones, the finish, and the colour of the leather and stitching. If you already have a logo, start with that. If not, a photo or a pencil sketch is enough.',
            ],
          },
          {
            title: 'How a custom order works',
            paragraphs: [
              `You send the idea, we draw the plates, and you review the design. Nothing is cut until you have confirmed it. The price depends on the metal, the thickness and the number of plates, and you get it in writing first. You can [design your belt on screen](/build) or read our guide to [designing your own championship belt](${GUIDE.design}).`,
            ],
          },
        ],
        faqs: [
          {
            question: 'How much does a custom title belt cost?',
            answer: `Each custom belt is quoted from its design.${guidePrice}`,
          },
          {
            question: 'What do I need to send?',
            answer:
              'A logo or picture (JPG, PNG or PDF), the wording for the plates, how many belts you need and the date you need them by. If you only have an idea, describe it and we will draw it.',
          },
          RUSH,
        ],
        links: [
          { label: 'Design your own belt', href: '/build' },
          { label: 'How custom orders work', href: '/custom' },
          SHELF.boxing,
          SHELF.fantasy,
        ],
      };

    case 'boxing-championship-belts':
      return {
        heading: 'Custom Boxing Championship Belts',
        intro:
          'Title belts for boxing gyms, promotions and amateur tournaments, designed around your name and logo. Choose a round or shield-shaped centre plate, a full-length strap and your club’s colours.',
        madeToOrder: true,
        sections: [
          {
            title: 'Made for your gym or promotion',
            paragraphs: [
              'Every boxing belt we make starts from your artwork. Your name goes in the centre, the weight class and title go around it, and the side plates can carry a date, a city or a sponsor. Plates can be gold, silver or both, on leather in the colour you choose.',
            ],
          },
          {
            title: 'Planning a belt for each weight class',
            paragraphs: [
              `Keep one plate design for the whole set and change only the wording and the strap colour. The belts then look like a family, and the artwork is drawn once. Tell us how many weights you run and we will quote the set together. Our guide to [boxing and MMA title belts](${GUIDE.fight}) covers the details worth deciding early.`,
            ],
          },
        ],
        faqs: [
          {
            question: 'How much does a custom boxing belt cost?',
            answer: `We quote each design, because the price depends on the plate size, metal and number of plates.${guidePrice}`,
          },
          {
            question: 'What should I send you?',
            answer:
              'Your logo, the exact title wording, the weight class, the number of belts and the date of the event. A phone photo of a logo is fine to start with.',
          },
          RUSH,
        ],
        links: [SHELF.mma, { label: 'Design your own belt', href: '/build' }, { label: 'How custom orders work', href: '/custom' }, SHELF.all],
      };

    case 'mma-championship-belts':
      return {
        heading: 'MMA Championship Belts',
        intro:
          'Title belts for MMA promotions, grappling tournaments and gyms. Order a design shown here, or have one made with your promotion’s name, logo and weight classes.',
        madeToOrder: true,
        sections: [
          {
            title: 'A belt that works in the cage and on camera',
            paragraphs: [
              'MMA belts are handed over in front of a crowd and photographed from every side, so the name has to read at a glance. Keep the lettering large, leave space around it and put small details on the side plates. CNC-cut plates hold that contrast best under bright lights.',
            ],
          },
          {
            title: 'Ordering for a whole event',
            paragraphs: [
              `For several weight classes, use the same centre plate and change the wording or the leather colour. Order early enough to approve the artwork, have the belts made and still leave a few spare days. Our guide to [boxing and MMA title belts](${GUIDE.fight}) has a planning checklist.`,
            ],
          },
        ],
        faqs: [
          {
            question: 'Can you put our promotion’s logo on the belt?',
            answer:
              'Yes. Send the logo through our [custom belt page](/custom). We prepare the plate artwork and you confirm it before production starts.',
          },
          {
            question: 'How much does a custom MMA belt cost?',
            answer: `Each design is quoted on its plates and metal.${guidePrice}`,
          },
          RUSH,
        ],
        links: [SHELF.boxing, { label: 'Design your own belt', href: '/build' }, { label: 'How custom orders work', href: '/custom' }, SHELF.all],
      };

    case 'football-championship-belts':
      return {
        heading: 'Football Championship Belts',
        intro:
          'Belts for football leagues, rivalry games and end-of-season awards. A title belt is easier to show off than a trophy, and it can be passed to the next winner.',
        madeToOrder: true,
        sections: [
          {
            title: 'For teams, leagues and rivalries',
            paragraphs: [
              'Give the belt to the season champion, the most valuable player or whoever wins the yearly rivalry game. Put your league or club name in the centre and use the side plates for the year and the score.',
            ],
          },
          {
            title: 'Running a fantasy league?',
            paragraphs: [
              'Fantasy belts have their own needs, such as space for a new winner every season. See our page on [fantasy football championship belts](/collections/fantasy-league-belts).',
            ],
          },
        ],
        faqs: [
          {
            question: 'Can we add a new winner’s name every year?',
            answer:
              'Plan for it when you order. Tell us how many seasons you want room for and we will lay out the side plates to suit.',
          },
          {
            question: 'How much does a custom football belt cost?',
            answer: `Each design is quoted on its plates and metal.${guidePrice}`,
          },
          RUSH,
        ],
        links: [SHELF.fantasy, { label: 'Design your own belt', href: '/build' }, { label: 'How custom orders work', href: '/custom' }, SHELF.all],
      };

    case 'fantasy-league-belts':
      return {
        heading: 'Fantasy Football Championship Belts',
        intro:
          'Give your league winner something better than a screenshot. Put your league’s name in the centre, add the champion’s name to the plate, and hand the belt over every season.',
        madeToOrder: true,
        sections: [
          {
            title: 'One name, or every winner?',
            paragraphs: [
              'Decide this first, because it shapes the whole belt. One large nameplate looks cleanest. Side plates with room for several seasons keep the league’s history on the belt. Send us the names and years you already have and we will plan the space around them.',
            ],
          },
          {
            title: 'Design ideas that work',
            paragraphs: [
              'Use the league’s name, a joke only your group understands, or a mascot somebody can draw badly on paper. We will tidy it up. Your league’s two main colours on the strap and stitching pull it together. Some leagues also order a second, uglier belt for last place.',
              `For more, read our [fantasy football belt guide](${GUIDE.fantasy}).`,
            ],
          },
          {
            title: 'When to order',
            paragraphs: [
              `Work back from the night you want to present it. ${DELIVERY} A new design also needs time for you to review the artwork, so start before the playoffs.`,
            ],
          },
        ],
        faqs: [
          {
            question: 'How much does a fantasy football belt cost?',
            answer: `A custom league belt is quoted from its design.${guidePrice} For a belt that gets passed around a group of friends, 2mm brass is a sensible place to start.`,
          },
          {
            question: 'Do you make belts for fantasy basketball, baseball and hockey?',
            answer:
              'Yes. The belt is designed around your league, so the sport makes no difference. Tell us what you play and we will draw the plates to match.',
          },
          {
            question: 'Can you add last year’s champions?',
            answer:
              'Yes, if there is room on the plates. Send the full list of names and years with your design.',
          },
        ],
        links: [{ label: 'Design your own belt', href: '/build' }, { label: 'How custom orders work', href: '/custom' }, SHELF.football, { label: 'How much does a belt cost?', href: GUIDE.cost }],
      };

    default:
      return null;
  }
}
