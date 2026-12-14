type StoryPhoto = { src: string; alt: string; caption?: string; credit?: string }

export type LostStory = {
  slug: string
  name: string
  category: string
  location: string
  headline: string
  deck: string
  prompt?: string
  cover?: 'drive-in' | 'pizza' | 'barbecue'
  author?: string
  publishedAt?: string
  photo?: StoryPhoto
  articlePhoto?: StoryPhoto & { aspectRatio: string }
  sections: { title?: string; paragraphs: string[] }[]
  reportingNote: string
  sources: { title: string; url: string }[]
}

export const lostStories: LostStory[] = [
  {
    "slug": "93-stop-and-go",
    "name": "93 Stop and Go",
    "category": "Drive-ins & diners",
    "location": "Brooks Street · Greenacres",
    "headline": "The family that kept Duper Sauce coming back.",
    "deck": "Years after the 93 closed, the Watkins family brought its sauce back for a day. Former customers knew what they had come for.",
    "prompt": "Was Duper Sauce part of your usual order? Tell us who you went with, when you worked there, or what you remember about the Watkins family.",
    "cover": "drive-in",
    "articlePhoto": {
      "src": "/media/lost-missoula/93-stop-and-go-recreation.webp",
      "alt": "Black-and-white AI recreation of 93 Stop & Go, with its rooftop sign and a vintage car parked at the walk-up window.",
      "aspectRatio": "1 / 1",
      "caption": "93 Stop & Go on Brooks Street, shown in an AI photo recreation.",
      "credit": "AI photo recreation based on the historical image published by KYSS FM in its 2016 Missoula restaurant retrospective."
    },
    "sections": [
      {
        "paragraphs": [
          "Deb Watkins and her family were still mixing the spices for Duper Sauce long after the 93 Stop and Go closed. On July 11, 2019, they gave Missoula a chance to taste it again.",
          "The occasion was the Salvation Army’s 125th anniversary in Missoula. KTMF reported on the sauce’s one-day return for Montana Right Now. Missy Neuman remembered eating it in college. This time, she was sharing it with her children.",
          "Nancy Engebretson recalled walking to the 93 and Tasty Freeze during lunch hours. Dana Clark remembered what the sauce added to burgers and fries. The names and the routines were different, but the order still meant something to each of them."
        ]
      },
      {
        "title": "A recipe that stayed in the family",
        "paragraphs": [
          "In that 2019 report, Watkins said her father had bought the business in 1952. The family continued making the spice mixture after the drive-in was gone. “We still make the spices a couple of times a year,” she explained.",
          "The anniversary appearance was a special occasion. Watkins was not announcing another restaurant. The family’s continued work on the recipe made the reunion possible."
        ]
      },
      {
        "title": "The 93 before Brooks filled in",
        "paragraphs": [
          "Don Gilder’s Greenacres history at Old Missoula traces advertisements for the 93 to 1947. He identifies Art Harr as its founder and Gwyn and Kay Watkins as later operators. The original business included a small motel. Gilder places the Whistle Stop across the street and dates the 93’s closure to 2001.",
          "His neighborhood research supplies the setting for the sauce story. The drive-in belonged to Greenacres, the community along the southern approach to Missoula, before that stretch of Brooks became familiar as part of the city."
        ]
      },
      {
        "title": "What came back with the sauce",
        "paragraphs": [
          "The 93 was still coming up in conversation in 2024. When Z100’s Chris Wolfe asked listeners which closed Missoula restaurants they missed, he reported that the 93 received the most mentions. That was an informal audience question, but it is a useful sign of how often this particular restaurant still gets named.",
          "A menu could tell us what an order cost. Someone who worked a shift could explain how it was made. A photograph might put a name to a person at the counter. The 2019 return gives this story a place to begin; the ordinary days at the drive-in still need the people who were there.",
          "If you remember your order, tell us about it. Include roughly when you went and who you went with. If the family recipe brought you back in 2019, that memory belongs here too."
        ]
      }
    ],
    "reportingNote": "Based on published reporting and Don Gilder’s credited neighborhood research. No original interviews or authenticated original menu have been added yet. The 2019 customer accounts above come from KTMF’s report.",
    "sources": [
      {
        "title": "KTMF / Montana Right Now, “Duper Sauce returns for one day only,” July 11, 2019",
        "url": "https://www.montanarightnow.com/missoula/duper-sauce-returns-for-one-day-only/article_0679730e-a460-11e9-a4a3-37eec5ab0195.html"
      },
      {
        "title": "Don Gilder / Old Missoula, “Greenacres – Ghosted in Missoula History,” December 15, 2024",
        "url": "https://oldmissoula.com/greenacres-ghosted-in-missoula-history/"
      },
      {
        "title": "Chris Wolfe / Z100, “Missoula Restaurants That Are Missed The Most,” March 14, 2024",
        "url": "https://z100missoula.com/nostalgia-for-past-eateries-in-missoula/"
      }
    ]
  },
  {
    "slug": "tower-pizza",
    "name": "Tower Pizza",
    "category": "Pizza nights",
    "location": "3000 Brooks Street",
    "headline": "The pizza you ordered. The people around the table.",
    "deck": "Canmato, Grizzly and the family occasions that brought people back to Tower Pizza on Brooks Street.",
    "prompt": "What was your Tower Pizza order? Tell us about a birthday, team gathering or family night, and share a menu or photo if you have one.",
    "cover": "pizza",
    "articlePhoto": {
      "src": "/media/lost-missoula/tower-pizza-recreation.webp",
      "alt": "Instant-film-style recreation of Tower Pizza’s orange Brooks Street storefront, with red awnings and a round window.",
      "aspectRatio": "1 / 1",
      "caption": "Tower Pizza on Brooks Street, recreated from a photo published in 2017.",
      "credit": "Reference photo from the Tower Pizza Facebook page, published by Alternative Missoula in its 2017 closing announcement."
    },
    "sections": [
      {
        "paragraphs": [
          "Canmato is a fairly specific thing to miss. In a May 2024 discussion about Tower Pizza, one former customer needed little more than that name to explain what they wanted back.",
          "The conversation also brought up the Grizzly pizza, a daughter’s birthday party and family gatherings in the 1980s and 1990s. One participant said both parents had worked there in the 1970s. Another remembered foosball from the mid-1970s through 1984.",
          "These are public recollections shared on Missoula’s Reddit forum, not interviews conducted for this article. They point toward the story worth collecting: the order a family settled on, the occasions that brought them together, and the workers who made those evenings happen."
        ]
      },
      {
        "title": "An order with a name",
        "paragraphs": [
          "A preserved Tower Pizza business listing contains menu text posted in 2015. It describes the Canmato as Canadian-style bacon and sliced tomato, and also lists Grizzly and Tower Special pizzas. Other items include a hot hoagy and cheese bread.",
          "That listing is useful, but a dated original menu would tell us more. It could establish the spelling, toppings, sizes and prices for a particular year. We have not recovered one to reproduce here, and the listing’s old hours should not be read as current business information.",
          "If Canmato was your family’s order, you can help connect that menu name to an actual evening. Who chose it? Was there a second pizza for the people who wanted something else? Those are details a business listing cannot supply."
        ]
      },
      {
        "title": "One last gathering",
        "paragraphs": [
          "In February 2017, Tower invited people to come back for a farewell. Charene Herrera’s closing report for Alternative Missoula set out the plan: open at noon on February 25, serve pizza and beer, and continue until 2 a.m. or until supplies ran out.",
          "The announcement thanked Missoula for the restaurant’s final month. After years of people arranging their own occasions around a table there, the business had put one last date on the calendar."
        ]
      },
      {
        "title": "The address today",
        "paragraphs": [
          "Missoula Current reported in September 2017 that Bridge Pizza had purchased the former Tower property at Brooks and Agnes and planned to renovate it. Bridge’s own location page now lists its Brooks restaurant at 3000 Brooks Street, the same address.",
          "That gives returning customers a place to orient themselves. The orange Tower exterior in the closing-announcement photograph belongs to the earlier chapter of the building.",
          "A birthday photograph, an employee’s account of a busy evening or a menu saved in a drawer could bring that chapter into sharper focus. Add your memory below the story, including the approximate year. If you were at the farewell, tell us what you remember from that day."
        ]
      }
    ],
    "reportingNote": "Public forum recollections are identified as recollections and have not been imported as reader submissions. The menu details come from a preserved business listing, not an authenticated menu scan. Original interviews and permission-cleared family photographs are still being sought. Current address checked December 10, 2026.",
    "sources": [
      {
        "title": "r/Missoula, public “Tower Pizza” discussion, May 31, 2024 (personal recollections)",
        "url": "https://www.reddit.com/r/missoula/comments/1d4juxt/tower_pizza/"
      },
      {
        "title": "YellowBot, preserved Tower Pizza listing at 3000 Brooks Street, including menu text posted March 12, 2015",
        "url": "https://www.yellowbot.com/tower-pizza-missoula-mt.html"
      },
      {
        "title": "Charene Herrera / Alternative Missoula, “Tower Pizza in Missoula Announces Last Day Open,” February 16, 2017",
        "url": "https://alternativemissoula.com/tower-pizzas-last-day-open/"
      },
      {
        "title": "Missoula Current, “Bridge Pizza looks to expand from Hip Strip to Midtown in old Tower Pizza,” September 21, 2017",
        "url": "https://missoulacurrent.com/missoula-bridge-pizza-mall/"
      },
      {
        "title": "Bridge Pizza, official Missoula Brooks location page (current-site comparison)",
        "url": "https://www.bridgepizza.com/location/bridge-pizza-missoula-brooks/"
      }
    ]
  },
  {
    "slug": "bugs-bar-b-q",
    "name": "Bug’s Bar-B-Q",
    "category": "Neighborhood tables",
    "location": "Old Highway 93 · Greenacres",
    "headline": "Babe’s pies and the Mayor of Greenacres.",
    "deck": "An archived obituary, a builder’s coffee routine and Don Gilder’s neighborhood history lead back to the people at Bug’s.",
    "prompt": "Did you know Babe Bogard or Lawrence “Bugs” Dwyer? Tell us about the pies, the coffee crowd, or a shift you worked at Bug’s.",
    "cover": "barbecue",
    "articlePhoto": {
      "src": "/media/lost-missoula/bugs-pie-and-coffee-illustration.webp",
      "alt": "Polaroid-style illustration of a slice of pie and a cup of coffee on a diner table.",
      "aspectRatio": "1 / 1",
      "caption": "Illustration inspired by Babe Bogard’s pies and the morning coffee crowd at Bug’s."
    },
    "sections": [
      {
        "paragraphs": [
          "Catherine “Babe” Bogard’s obituary gives Bug’s Bar-B-Q a name to remember beyond the sign. In the 2006 notice preserved by GenLookups, she is remembered for more than twenty years of work and friendships at the restaurant, and for the pies she made.",
          "It is a small part of an obituary, but it opens a different way into the restaurant’s history. Who made the pie matters. So do the coworkers and customers who knew her by name.",
          "The archived notice says Mike Bessette continued her pie-making legacy. We have not established which recipes he carried on, the years Babe worked at Bug’s or which pies appeared on the menu. Those are questions for the people who knew the work."
        ]
      },
      {
        "title": "The man called the mayor",
        "paragraphs": [
          "The other name belongs to Lawrence “Bugs” Dwyer. Historian Don Gilder identifies him as the restaurant’s owner in his Greenacres history at Old Missoula. Dwyer started Bug’s in 1947, when the location was considered too far out of town. He was sometimes called the Mayor of Greenacres.",
          "Gilder places the restaurant opposite Curley’s Tavern on old Highway 93, across Brooks from the site of today’s Southgate Mall. His research supplies that neighborhood setting and the nickname; the account here builds on his work."
        ]
      },
      {
        "title": "Business over a cup of coffee",
        "paragraphs": [
          "Bug’s also appears in the life of Missoula homebuilder Edward E. Junkert. His 2013 obituary, published by Garden City Funeral Home, describes independent contractors discussing jobs and making deals over morning coffee. Bug’s Barbecue and Paul’s Pancake Parlor were two of his favorites.",
          "For a builder working from one job to the next, a regular coffee stop offered a way to see other people in the trade. Junkert’s obituary remembers that social connection as part of his working life, alongside the houses and commercial buildings he helped build.",
          "That account gives us one customer and one reason to sit down at Bug’s. Babe’s obituary gives us someone whose work helped bring people to the table. Dwyer’s nickname connects the restaurant to the neighborhood around it."
        ]
      },
      {
        "title": "The pie story still needs its people",
        "paragraphs": [
          "An original menu or a family recipe could help identify what Babe baked. A photograph could show her at work or put names to the coffee crowd. A former coworker might remember when the pies came out or who taught someone new.",
          "If you knew Babe, worked for Dwyer or stopped at Bug’s with the contractors, add what you remember. An approximate year and a specific name are useful places to start. We would like to hear from Bessette or anyone who can help trace the recipes, too."
        ]
      }
    ],
    "reportingNote": "Babe Bogard’s work and pies are attributed to an archived obituary transcription; the original newspaper notice has not yet been recovered. The Reader’s Digest “Queen of Pie” claim remains unverified and is not presented as an established title. No original interview or authenticated Bug’s menu or photograph has been added.",
    "sources": [
      {
        "title": "GenLookups, archived 2006 obituary of Catherine “Babe” Bogard, Montana archive page 317 (transcription; original notice still sought)",
        "url": "https://www.genlookups.com/mt/webbbs_config.pl/noframes/read/317"
      },
      {
        "title": "Don Gilder / Old Missoula, “Greenacres – Ghosted in Missoula History,” December 15, 2024",
        "url": "https://oldmissoula.com/greenacres-ghosted-in-missoula-history/"
      },
      {
        "title": "Garden City Funeral Home, obituary of Edward E. Junkert, died July 23, 2013 (morning-coffee recollections)",
        "url": "https://www.gardencityfh.com/obituaries/edward-junkert"
      }
    ]
  }
]

export function getLostStory(slug: string) {
  return lostStories.find(story => story.slug === slug)
}

export function isLostStorySlug(value: string) {
  return value.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}
