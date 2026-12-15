// All text, numbers and sources live here so they can be edited in one place.
// Every number below comes from a linked source. Do not add figures without a source.
window.SITE = {
  // ✏️ Replace with YOUR thesis, in your own words.
  thesis: "Music platforms have too much control over what gets considered real music and what gets labeled as noise. With its 1,000-stream rule, Spotify, a private company, decides whose listens count, so real people listening to small artists help the platform make money while those artists get nothing back.",

  // ✏️ Replace with 3–5 sentences about your real experience as a DJ/producer.
  // Questions to help: Have you uploaded music anywhere? Roughly how many plays did it get?
  // Did you ever get paid, or hit a withdrawal minimum? How did it feel to see plays but no money?
  myStory: "I've uploaded some of my music to SoundCloud, but I've never been paid for it. My tracks haven't reached 1,000 listens, and that's made it hard to grow as an artist, so I've mostly kept my music to myself and only performed for friends. It's frustrating, because I enjoy making music and sharing it, but without enough listeners it feels like there's no real opportunity to take it further.",

  // ✏️ Optional: your own short lists for the "What you can do" section.
  forMusicians: [
    "Check which of your tracks clear 1,000 streams a year in Spotify for Artists.",
    "Don't make one platform your only income: Bandcamp, live shows and direct support pay differently.",
    "Ask your distributor what happens to earnings under the line and what their withdrawal minimum is."
  ],
  forListeners: [
    "Know that plays of a small artist's track may earn them nothing until it passes 1,000 a year.",
    "Support small artists directly: buy the track, go to the show, buy the merch.",
    "Ask what “supporting artists” on a platform really means, and who sets the rules."
  ],

  methodNote: "I chose the 1,000-stream threshold as the central image and turned it into a game, a guess, and 1,000 dots, one per play. The game's weekly streams and the example tracks in “The pot” are made up to illustrate the rule; the rule itself and every statistic come from the sources above. I turned percentages into grids you can count, put Spotify's own justification beside critics' responses, and left one chart blank because the data isn't public. Every one of these is an editorial choice: this data was never “raw.”",
  aiNote: "I used Claude (Anthropic) to brainstorm, draft outlines, and write the code for this site. The thesis, evidence choices, course concepts, personal story and final design decisions are mine, and I checked every statistic against its source.",

  sources: [
    { label: "Spotify for Artists — Track monetization eligibility", url: "https://support.spotify.com/us/artists/article/track-monetization-eligibility/", note: "The rule itself; $0.03/month average; distributor minimums and fees." },
    { label: "TechCrunch — Spotify's royalty model changes (Nov. 21, 2023)", url: "https://techcrunch.com/2023/11/21/spotify-upcoming-royalty-model-changes-generate-1b-artists-over-five-years", note: "Spotify: 99.5% of streams are of tracks above 1,000 annual streams." },
    { label: "Digital Music News — Spotify's new payment threshold (Nov. 27, 2023)", url: "https://www.digitalmusicnews.com/2023/11/27/spotify-new-payment-threshold/", note: "Spotify's estimate that about $40 million moves back into the pool." },
    { label: "Music Business Worldwide — Luminate 2023 year-end data", url: "https://www.musicbusinessworldwide.com/158-million-tracks-1000-plays-on-streaming-services/", note: "158.6 million of 184 million tracks (86.2%) got 1,000 or fewer plays in 2023 (all services)." },
    { label: "Music Business Worldwide — Luminate 2024 year-end data", url: "https://www.musicbusinessworldwide.com/there-are-now-more-than-200m-tracks-on-audio-streaming-services-nearly-100m-of-them-attracted-no-more-than-10-plays-each/", note: "175.5 million of 202 million tracks (about 87%) got 1,000 or fewer plays in 2024." },
    { label: "Resident Advisor — UMAW statement", url: "https://ra.co/news/80514", note: "UMAW: 86% of tracks on Spotify are under 1,000 streams." },
    { label: "Engadget — Spotify confirms no payouts under 1,000 plays", url: "https://www.engadget.com/spotify-confirms-it-wont-offer-payouts-for-songs-with-fewer-than-1000-plays-181501465.html", note: "Spotify's stated reason: fighting artificial streaming." },
    { label: "TuneCore — How much does Spotify pay per stream in 2026", url: "https://www.tunecore.com/guides/how-much-does-spotify-pay", note: "Estimated $0.003–$0.005 per stream (used for the game and the pot illustration)." }
  ]
};
