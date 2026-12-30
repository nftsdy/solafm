/* ==========================================================================
   SOLA FM — Curated 80-Channel HD Lo-Fi & Ambient Radio Directory
   Every single station is verified embeddable via YouTube oEmbed + 16:9 HD
   maxresdefault.jpg artwork, organized into 8 purpose-driven activity rooms.
   ========================================================================== */
(function () {
  "use strict";

  const MOODS = [
    {
      id: "study",
      label: "Study & Exams",
      shortLabel: "Study",
      bpmTag: "70–85 BPM",
      description: "Steady, distraction-free lo-fi hip hop & warm tape beats to lock in for exams, reading notes, and essays.",
    },
    {
      id: "coding",
      label: "Deep Coding & Work",
      shortLabel: "Coding",
      bpmTag: "FLOW STATE",
      description: "Smooth chillhop, late-night synthwave, and crisp chillstep built for long engineering & creative sprints.",
    },
    {
      id: "cleaning",
      label: "Cleaning & Chores",
      shortLabel: "Cleaning",
      bpmTag: "105–122 BPM",
      description: "Upbeat Japanese city pop, sunny chillhop, funky jazz house & soulful vinyl grooves that make tidying effortless.",
    },
    {
      id: "sleep",
      label: "Sleep & Wind-Down",
      shortLabel: "Sleep",
      bpmTag: "SOFT RAIN",
      description: "Ultra-gentle midnight ambient, rainy window loops, cozy winter cabins & muffled 1940s oldies for deep rest.",
    },
    {
      id: "reading",
      label: "Reading & Rainy Cafe",
      shortLabel: "Reading",
      bpmTag: "ACOUSTIC",
      coverYtId: "7vORdFWxIPg",
      description: "Peaceful coffee-shop jazz piano, Studio Ghibli medleys, and candlelit Dark Academia libraries in the rain.",
    },
    {
      id: "drive",
      label: "Late Night Drive",
      shortLabel: "Night Drive",
      bpmTag: "NEON WAVE",
      description: "Retro 80s synthwave, rainy Tokyo highways, neon Shibuya grooves, and velvet midnight chillwave.",
    },
    {
      id: "gaming",
      label: "Gaming & Fantasy Chill",
      shortLabel: "Gaming",
      bpmTag: "NOSTALGIA",
      description: "Cozy Nintendo, Minecraft, Legend of Zelda & Pokémon lo-fi soundtracks plus dark fantasy ambient worlds.",
    },
    {
      id: "morning",
      label: "Morning Coffee",
      shortLabel: "Morning",
      bpmTag: "SUNLIT",
      description: "Warm Kyoto cafe bossa nova, acoustic morning guitar, and sunlit espresso-bar jazz to ease into the day.",
    },
  ];

  const RAW = [
    // ==================== 1. STUDY & EXAMS (10) ====================
    ["study-lofi-girl", "rFZHOHl-L8A", "study", "Study", "Lofi Girl — Beats to Relax / Study To", "Lofi Girl", "Warm iconic study beats", true, "24/7 LIVE"],
    ["study-chillhop", "7NOSDKb0HlU", "study", "Study", "Chillhop Study Beats — 24/7 Radio", "Chillhop Music", "Crisp dusty hip-hop focus", true, "24/7 LIVE"],
    ["study-steezy", "blAFxjhg62k", "study", "Study", "Coffee Shop Radio — Chill Lo-Fi & Jazz", "STEEZYASFUCK", "Warm jazz-hop cafe tape", true, "24/7 LIVE"],
    ["study-1am", "lTRiuFIWV54", "study", "Study", "1 A.M. Study Session", "Lofi Girl", "Late-night desk lamp vibes", false, "1h 01m"],
    ["study-classic-mix", "CFGLoQIhmow", "study", "Study", "Lofi Hip Hop Classics — Study Mix", "Lofi Girl", "Timeless mellow study beats", false, "2h 54m"],
    ["study-productive", "JCKBaJDRMw4", "study", "Study", "Chill Beats to Stay Productive", "Lofi Girl", "10-hour steady study flow", false, "10h"],
    ["study-cloud-club", "1Waq8ohWbV4", "study", "Study", "Cloud Club — Uplifting Chillhop Mix", "Cloud Club Lofi", "Bright smooth study grooves", false, "7h 52m"],
    ["study-3am-vibes", "G4i-ef-oR4g", "study", "Study", "3 A.M. Study Vibes — Jazzhop Tape", "STEEZYASFUCK", "Midnight vinyl crackle", false, "30m"],
    ["study-best-2022", "i43tkaTXtwI", "study", "Study", "Best of Lofi Hip Hop — Relax & Study", "Lofi Girl", "Golden-era lo-fi staples", false, "3h 11m"],
    ["study-workspace", "Q89Dzox4jAE", "study", "Study", "Deep Focus Workspace — Study Lo-Fi", "Chill Village", "Quiet desk concentration", false, "11h 54m"],

    // ==================== 2. DEEP CODING & WORK (10) ====================
    ["coding-chillhop-live", "5yx6BWlEVcY", "coding", "Coding", "Chillhop Radio — Jazzy & Lofi Beats", "Chillhop Music", "Silky coding flow 24/7", true, "24/7 LIVE"],
    ["coding-lofi-synth", "fhL67fnDXcU", "coding", "Coding", "Coding Synthwave — Beats to Program To", "Lofi Girl", "Clean retro terminal focus", false, "3h"],
    ["coding-after-hours", "mgYDCK8ygIM", "coding", "Coding", "Coding After Hours — Synthwave & Chillstep", "Cosmic Hippo", "6-hour deep shipping mode", false, "6h 43m"],
    ["coding-deep-audio", "eeNvLyZs6Vs", "coding", "Coding", "Deep Focus Coding Lofi Radio", "Deep Focus Audio", "Zero-distraction dev beats", false, "10h 49m"],
    ["coding-work-lab", "xAR6N9N8e6U", "coding", "Coding", "Music for Work — Deep Focus Mix", "Chill Music Lab", "Minimal rhythmic electronics", false, "1h 29m"],
    ["coding-cyber-cat", "XntLjTsj7-s", "coding", "Coding", "Cyberpunk Night Coding Lo-Fi", "Cyber Cat Lofi", "Warm neon keyboard session", false, "2h 25m"],
    ["coding-devs-fm", "cu_vihKMWeA", "coding", "Coding", "Devs FM — Synthwave Coding Flow", "Devs FM", "Feels like tabs never closed", false, "1h 59m"],
    ["coding-flow-state", "am1VJP0RnmQ", "coding", "Coding", "Flow State — Chillstep & Synthwave", "Cosmic Hippo", "Atmospheric deep work", false, "1h 03m"],
    ["coding-sleepy-fish", "np6XJDnic34", "coding", "Coding", "Best of Sleepy Fish — Cozy Beats", "Chillhop Music", "Lush guitars & mellow drums", false, "1h 01m"],
    ["coding-forest", "yv2-8z_p5kw", "coding", "Coding", "Deep Within the Forest — Focus Lofi", "Dreamhop Music", "Warm organic chillhop", false, "2h 02m"],

    // ==================== 3. CLEANING & CHORES (10) ====================
    ["clean-solarpunk", "LuRpuxgL_kQ", "cleaning", "Cleaning", "Chillhop Solarpunk — Sunny Beats", "Chillhop Music", "Bright sunlit energy", false, "1h 03m"],
    ["clean-upbeat-lofi", "1J4a9cT2lkw", "cleaning", "Cleaning", "Upbeat Lofi — Energy & Groove Mix", "Lofi Shop 24h", "Bouncy feel-good momentum", false, "4h 27m"],
    ["clean-happy-day", "I140iNpx1xM", "cleaning", "Cleaning", "Happy & Uplifting Lofi Beats", "Lofi & Chill Beats", "Sunny weekend tidying", false, "4h 02m"],
    ["clean-sunrise-soul", "ot5UsNymqgQ", "cleaning", "Cleaning", "Sunrise Studio — Neo Soul & R&B Lofi", "CraftCozy Room", "Warm upbeat neo-soul bounce", false, "2h 01m"],
    ["clean-city-pop", "Kr4fCEAXBRo", "cleaning", "Cleaning", "80s Japanese City Pop & Boogie", "After Hours '95", "Sparkling Tokyo funk grooves", false, "1h"],
    ["clean-yawaraka-funk", "vhbhPlhk_lM", "cleaning", "Cleaning", "Japanese Jazz & Funk Vinyl Set", "Yawaraka Jazz", "Crisp analog 4K turntable mix", false, "1h 15m"],
    ["clean-jazz-house", "qDAgkOuijUg", "cleaning", "Cleaning", "Funky Deep Jazz House — Sunset Mix", "RE:TAPE Studios", "Groovy kitchen & chores vibes", false, "1h 02m"],
    ["clean-nu-disco", "h4Ige4cN6mc", "cleaning", "Cleaning", "Nu Disco & Funky House — Golden Hour", "Groovix", "Smooth French touch rhythms", false, "1h"],
    ["clean-vinyl-funk", "v1tW5sBiiQQ", "cleaning", "Cleaning", "70s & 80s Funk & Soul Vinyl Session", "Humano Studios", "Feel-good soulful classics", false, "1h"],
    ["clean-jazzora", "flGbCdURXoM", "cleaning", "Cleaning", "Feel-Good Upbeat Jazz Hop", "JAZZORA", "Breezy brass & bouncy drums", false, "1h 02m"],

    // ==================== 4. SLEEP & WIND-DOWN (10) ====================
    ["sleep-lofi-ambient", "xORCbIptqcc", "sleep", "Sleep", "Lofi Girl — Sleep Ambient Radio", "Lofi Girl", "Weightless midnight drones", true, "24/7 LIVE"],
    ["sleep-lofi-beats", "JD-kMIpDfnY", "sleep", "Sleep", "Lofi Girl — Beats to Sleep / Chill To", "Lofi Girl", "Hushed dreamy pillow beats", true, "24/7 LIVE"],
    ["sleep-nemos-live", "37O8vwdgonY", "sleep", "Sleep", "Oldies Playing in Another Room & Rain", "Nemo's Dreamscapes", "Nostalgic muffled vinyl & rain", true, "24/7 LIVE"],
    ["sleep-night-rain", "Nptehc4sjWg", "sleep", "Sleep", "Cozy Night Rain & Deep Sleep Lofi", "Calm Lofi Room", "Soft raindrop lullabies", true, "24/7 LIVE"],
    ["sleep-bootleg", "FWjZ0x2M8og", "sleep", "Sleep", "Sad & Sleepy Midnight Lofi Radio", "the bootleg boy", "Late-night quiet reflection", true, "24/7 LIVE"],
    ["sleep-winter-cabin", "H7ekYNah3Fg", "sleep", "Sleep", "Winter Cabin Fireplace & Snowfall Lofi", "Calm Lofi Room", "Crackling hearth & snow", true, "24/7 LIVE"],
    ["sleep-calming-rain", "vYIYIVmOo3Q", "sleep", "Sleep", "Calming Rain — Gentle Beats for Sleep", "Lofi Tone Art", "Mellow rainfall ambience", true, "24/7 LIVE"],
    ["sleep-ship-cabin", "6XC-4aWrH-s", "sleep", "Sleep", "Storm at Sea — Vintage Ship Cabin", "Cozy Worlds", "Lantern glow & ocean rain", false, "8h"],
    ["sleep-night-train", "kDL9FY0TBjk", "sleep", "Sleep", "Night Train Blizzard — Cabin & Cat", "MindSeed Stories", "Purring cat & distant snow", false, "3h 01m"],
    ["sleep-cottage-1940s", "sJKoqUpLlWQ", "sleep", "Sleep", "1940s Rainy Cottage — Oldies & Rain", "Nemo's Dreamscapes", "Warm vintage storm sanctuary", false, "11h 46m"],

    // ==================== 5. READING & RAINY CAFE (10) ====================
    ["read-cafe-bgm", "Dx5qFachd3A", "reading", "Reading", "Relaxing Jazz Piano — Coffee Shop Radio", "Cafe Music BGM", "Warm acoustic piano 24/7", true, "24/7 LIVE"],
    ["read-bookstore", "c18WZZa4KIA", "reading", "Reading", "Autumn Bookstore — Jazz & Rain", "Calmed By Nature", "Old books, espresso & rain", false, "8h 02m"],
    ["read-london-cafe", "wFW2_nzAFv8", "reading", "Reading", "Cozy London Cafe — Rainy Autumn Jazz", "Relaxing Jazz Rhythms", "Misty window & soft brushes", false, "3h 25m"],
    ["read-hearth-jazz", "_6KUDbWURqk", "reading", "Reading", "Rainy Jazz Cafe — Piano & Fireplace", "Cozy Hearth Jazz", "Fireside reading soundtrack", false, "11h 54m"],
    ["read-ghibli-summer", "oQUA3tQS0To", "reading", "Reading", "Studio Ghibli — Summer Night Piano", "kno Music", "Delicate Joe Hisaishi keys", false, "6h 01m"],
    ["read-ghibli-concert", "Njt1io9jakQ", "reading", "Reading", "Studio Ghibli — Peaceful Concert BGM", "Relaxation Day", "Gentle orchestral warmth", false, "3h 59m"],
    ["read-ghibli-hour", "bHFKkCcUjW0", "reading", "Reading", "1 Hour of Relaxing Studio Ghibli Piano", "Vagabond", "Nostalgic storybook piano", false, "59m"],
    ["read-dark-academia", "DCt-k9DCWsQ", "reading", "Reading", "Dark Academia — Gothic Library & Rain", "Nostalgic Dark Academia", "Rain-streaked library study", false, "3h 19m"],
    ["read-victorian", "7vORdFWxIPg", "reading", "Reading", "Victorian London Window — Autumn Rain", "Nostalgic Dark Academia", "Candlelit quiet reading", false, "3h 40m"],
    ["read-secret-nook", "3-d5Wwuu3cM", "reading", "Reading", "Secret Reading Nook — Rain & Classical", "Dark Academia & Relax", "Timeless strings & soft rain", false, "11h 54m"],

    // ==================== 6. LATE NIGHT DRIVE (10) ====================
    ["drive-lofi-synth", "4xDzrJKXOOY", "drive", "Night Drive", "Lofi Girl — Synthwave Radio", "Lofi Girl", "Endless neon horizon 24/7", true, "24/7 LIVE"],
    ["drive-tokyo-neon", "byGTaXSZ0nA", "drive", "Night Drive", "Tokyo Night Drive — Lofi & City Pop", "NEON NOIRE", "Midnight expressway grooves", false, "2h 16m"],
    ["drive-tokyo-retro", "dnxgyoPzPK8", "drive", "Night Drive", "Tokyo Midnight Drive — Retrowave", "NoVocalWaves", "Analog synth headlights", false, "2h 20m"],
    ["drive-tokyo-1987", "ZtdpEtUe4mo", "drive", "Night Drive", "Tokyo 1987 — Rainy Night Chillwave", "NEON AFTERDARK RADIO", "Wet asphalt & warm pads", false, "36m"],
    ["drive-summer-1985", "ZpOS_3Tcm7Q", "drive", "Night Drive", "Summer 1985 — Synthwave Highway Mix", "Velura Synthwave", "Nostalgic cassette cruising", false, "1h 01m"],
    ["drive-mountain", "5cnLxLNQ3go", "drive", "Night Drive", "Midnight Mountain Drive — Chillwave", "Retro Frequency", "Starlit coastal passes", false, "1h 14m"],
    ["drive-road-1984", "TAY9LcrEPbM", "drive", "Night Drive", "Road to 1984 — Lost Summer Synthwave", "Zenity Synthwave", "Dreamy retro sunset glow", false, "1h 05m"],
    ["drive-shibuya", "zzu5bPR2aWE", "drive", "Night Drive", "Shibuya After Dark — Neon Rain Lofi", "Shibuya After Rain", "Cozy 4K neon balcony rain", false, "3h"],
    ["drive-tokyo-rain", "YqGqy6agS08", "drive", "Night Drive", "Tokyo Rain Night — Chill Lofi Beats", "Tokyo Rain Café", "Late-night city window", false, "11h 54m"],
    ["drive-24h-mimi", "zW5wpJY1rgQ", "drive", "Night Drive", "Night Drive — 24-Hour Lofi Hip Hop", "Mimi Lofi Chill", "All-night cruising cassette", false, "24h 37m"],

    // ==================== 7. GAMING & FANTASY CHILL (10) ====================
    ["game-dark-ambient", "S_MOd40zlYU", "gaming", "Gaming", "Lofi Girl — Dark Ambient & Fantasy Radio", "Lofi Girl", "Atmospheric world-building", true, "24/7 LIVE"],
    ["game-glitchxcity", "lQoG1uj74Lc", "gaming", "Gaming", "Video Game Lofi & Chill Beats Radio", "GlitchxCity", "Iconic game remixes 24/7", true, "24/7 LIVE"],
    ["game-nintendo", "YqU0N7N9JSs", "gaming", "Gaming", "Nintendo Lo-Fi — Cozy Game Radio", "Studio Lo-Fi", "Warm nostalgic console vibes", true, "24/7 LIVE"],
    ["game-minecraft-official", "jAS-GKmQ_5o", "gaming", "Gaming", "Official Minecraft Lo-Fi — Soothing Synths", "Minecraft", "Peaceful blocky twilight", false, "1h"],
    ["game-minecraft-rain", "yJ6Lbsmb1lY", "gaming", "Gaming", "Minecraft Music & Soft Rain — Calm Night", "Drift Away Ambience", "Gentle piano & night rain", false, "6h 27m"],
    ["game-c418-study", "vCTRNKPJr40", "gaming", "Gaming", "Minecraft C418 & Lena Raine Mix", "BeforePhantoms", "Pure serene nostalgia", false, "3h"],
    ["game-zelda-lofi", "VfDKe-Sn_H0", "gaming", "Gaming", "Legend of Zelda — Ultimate Lofi Album", "Lofied", "Hyrule chill-hop reimagined", false, "1h 21m"],
    ["game-zelda-cafe", "YCxPxtt3mOw", "gaming", "Gaming", "Cozy Winter Cafe — Relaxing Zelda Fantasy", "Hero's Journey", "Warm tavern fantasy music", false, "6h 01m"],
    ["game-pokemon-classic", "sLCh68VXxIg", "gaming", "Gaming", "Classic Pokémon Lofi — Kanto & Johto", "chill alchemist", "Nostalgic Gen 1–3 beats", false, "2h 59m"],
    ["game-pokemon-cafe", "t6yrxjE7HSM", "gaming", "Gaming", "Pokémon Café Jazz & Smooth Lofi", "Rest Point Lofi", "Warm playful cafe chords", false, "1h 44m"],

    // ==================== 8. MORNING COFFEE (10) ====================
    ["morn-lofi-coffee", "1fueZCTYkpA", "morning", "Morning", "Lofi Girl — Morning Coffee Beats", "Lofi Girl", "Fresh sunrise brew vibes", false, "1h 04m"],
    ["morn-sunlit-bossa", "G8xdeih9v8I", "morning", "Morning", "Sunlit Table — Morning Bossa Nova", "SleepingSounds", "Warm Brazilian acoustic jazz", false, "1h"],
    ["morn-vinyl-lounge", "kvO9Stq7EKI", "morning", "Morning", "Cozy Morning Vinyl — Neo Soul & Guitar", "CraftCozy Room", "Golden morning light grooves", false, "2h 04m"],
    ["morn-forest-cafe", "WjnfTmtyCx4", "morning", "Morning", "Take It Slow — Acoustic Forest Café", "Gentle Lo-Fi Days", "Soft guitar & gentle birdsong", false, "1h 01m"],
    ["morn-happy-coffee", "rO3e5Ws94NA", "morning", "Morning", "Happy Morning — Warm Lofi Hip Hop", "Lofi Coffee", "Easy sunlit start to the day", false, "11h 54m"],
    ["morn-kyoto-bossa", "CzZ7GgXxl1I", "morning", "Morning", "Kyoto Morning Cafe — Bossa Nova Jazz", "Slow Hearth Jazz", "Quiet Japanese pour-over bar", false, "58m"],
    ["morn-kyoto-ginkgo", "ZB37hciEHWk", "morning", "Morning", "Kyoto Golden Ginkgo — Coffee Lofi", "Travel Cafe Music", "Crisp morning walk & espresso", false, "2h 04m"],
    ["morn-kyoto-jazz", "6FRta9ztBno", "morning", "Morning", "Kyoto Morning Jazz — Warm Kissaten", "JAZZ KYOTO", "Classic Japanese jazz cafe", false, "3h 06m"],
    ["morn-japan-sunrise", "DAMA3NN7w94", "morning", "Morning", "Japan Sunrise — Warm Coffee & Peaks", "Travel Cafe Music", "Steam rising at dawn", false, "2h 04m"],
    ["morn-breakfast-jazz", "RYczEzdgr24", "morning", "Morning", "Morning Breakfast — Jazzy Lofi Mix", "The Jazz Hop Café", "Warm sunlit weekend chords", false, "59m"],
  ];

  window.SOLA_MOODS = MOODS;
  window.SOLA_STATIONS = RAW.map(([id, ytId, category, categoryLabel, title, channel, vibe, isLive, runtime]) => ({
    id,
    ytId,
    category,
    categoryLabel,
    title,
    channel,
    vibe,
    isLive,
    runtime,
    thumb: `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
  }));
})();
