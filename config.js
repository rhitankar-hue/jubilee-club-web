/**
 * Jubilee Club — Centralized Site & Payment Configuration
 * -------------------------------------------------------
 * Update committee members, event dates/venues, helpful links,
 * and live payment handles here without editing HTML or layout code.
 */

window.JUBILEE_CONFIG = {
  organization: {
    name: "Jubilee Club",
    bengaliName: "জুবিলি ক্লাব",
    tagline: "Friendship, Unity & Cultural Harmony",
    bengaliTagline: "বন্ধুত্ব, ঐক্য ও সম্প্রীতি",
    region: "Greater Philadelphia Area, PA",
    taxStatus: "IRS 501(c)(7) Tax-Exempt Social Club",
    email: "jubileeclubphila@gmail.com",
    website: "https://jubileeclub.org/",
    facebookUrl: "https://www.facebook.com/search/top?q=Jubilee%20Club%20Philadelphia",
    membershipFeePerMember: 25,
    currency: "USD"
  },

  /**
   * Payment Rails Configuration
   * ---------------------------
   * Zelle is active immediately using the club's official email.
   * For Card / Apple Pay / Google Pay: paste your live Stripe Payment Links
   * below (created in your Stripe Dashboard under Payment Links).
   * For PayPal or Venmo: add your club handle or payment URL.
   */
  payments: {
    zelle: {
      enabled: true,
      recipientName: "Jubilee Club Philadelphia",
      email: "JubileeClubPhila@gmail.com",
      qrImagePath: "", // Optional: set to "assets/zelle-qr.png" once exported from your bank app
      instructions:
        "Open your bank's Zelle screen, send to JubileeClubPhila@gmail.com, and paste the generated memo below so our treasurer can match your payment accurately."
    },
    stripe: {
      // Drop real Stripe Payment Links (https://buy.stripe.com/...) here when ready.
      // Leave blank to use safe interactive Preview Mode for frontend demos.
      donationUrl: "",
      eventUrl: "",
      membershipLinks: {
        1: "",
        2: "",
        3: "",
        4: ""
      },
      processingFeePercent: 2.9,
      processingFeeFixed: 0.30
    },
    paypal: {
      // Example: "https://www.paypal.com/paypalme/YourClubHandle"
      url: "",
      label: "PayPal / PayPal Giving"
    },
    venmo: {
      // Example: "@JubileeClubPhila"
      handle: "",
      url: ""
    },
    check: {
      payableTo: "Jubilee Club",
      instructions:
        "Please email jubileeclubphila@gmail.com to request the treasurer's current mailing address for check drop-off or postal mail."
    }
  },

  /**
   * Leadership & Committee Directory
   * Names & groups sourced from jubileeclub.org.
   * Add last names, years, or photos anytime.
   */
  committee: [
    {
      name: "Keya",
      role: "Board Member",
      group: "Board",
      initials: "K",
      photo: "assets/committee/keya.jpg",
      accent: "gold",
      focus: "Governance, long-term vision, and 501(c)(7) stewardship."
    },
    {
      name: "Papia",
      role: "Committee Member",
      group: "Committee",
      initials: "P",
      photo: "assets/committee/papia.jpg",
      accent: "crimson",
      focus: "Community coordination, cultural programming, and hospitality."
    },
    {
      name: "Saibal",
      role: "Committee Member",
      group: "Committee",
      initials: "S",
      photo: "assets/committee/saibal.jpg",
      accent: "terracotta",
      focus: "Member engagement, event operations, and logistics."
    },
    {
      name: "Chitralekha",
      role: "Committee Member",
      group: "Committee",
      initials: "C",
      photo: "assets/committee/chitralekha.jpg",
      accent: "crimson",
      focus: "Cultural showcases, outreach, and family activities."
    },
    {
      name: "Rhitankar",
      role: "Committee Member",
      group: "Committee",
      initials: "R",
      photo: "assets/committee/rhitankar.jpg",
      accent: "indigo",
      focus: "Digital outreach, planning, and recreational events."
    },
    {
      name: "Manab",
      role: "Committee Member",
      group: "Committee",
      initials: "M",
      photo: "assets/committee/manab.jpg",
      accent: "terracotta",
      focus: "Outdoor trips, venue coordination, and club activities."
    },
    {
      name: "Priya",
      role: "Committee Member",
      group: "Committee",
      initials: "Pr",
      photo: "assets/committee/priya.jpg",
      accent: "gold",
      focus: "Hospitality, registrations, and community communications."
    },
    {
      name: "Chandrani",
      role: "Pujo Sub-Committee",
      group: "Pujo Sub-Committee",
      initials: "Ch",
      photo: "assets/committee/chandrani.jpg",
      accent: "marigold",
      focus: "Kali Pujo rituals, stage decor, and prasad coordination."
    },
    {
      name: "Mousumi",
      role: "Pujo Sub-Committee",
      group: "Pujo Sub-Committee",
      initials: "Mo",
      photo: "assets/committee/mousumi.jpg",
      accent: "marigold",
      focus: "Festive dining, bhog planning, and guest welcome."
    },
    {
      name: "Monomita",
      role: "Pujo Sub-Committee",
      group: "Pujo Sub-Committee",
      initials: "Mn",
      photo: "assets/committee/monomita.jpg",
      accent: "marigold",
      focus: "Cultural evening programs, performers, and Diwali lights."
    }
  ],

  /**
   * Club Calendar & Signature Events
   * Exact annual cadence from jubileeclub.org.
   * Update `dateDisplay`, `venue`, and pricing when seasonal details are announced.
   */
  events: [
    {
      id: "saraswati-pujo-2027",
      title: "Saraswati Pujo 2027",
      bengaliSubtitle: "সরস্বতী পূজা ২০২৭",
      category: "signature",
      categoryLabel: "Signature Annual",
      season: "Winter · Feb",
      dateDisplay: "Saturday, February 6, 2027",
      venue: "Uwchlan Hills Elementary School, 50 Peck Rd, Downingtown, PA 19335",
      image: "assets/event-saraswati-pujo.jpg",
      imageAlt: "Yellow marigold garlands, pink lotus blossoms, brass diya, classical books, and ivory-yellow silk for Saraswati Pujo",
      badge: "Next Up · Feb 6",
      summary:
        "Celebrate Vasant Panchami and honor Maa Saraswati with traditional morning pujo, pushpanjali, kids' hatekhori, cultural performances, and a joyful community bhog lunch.",
      highlights: [
        "Morning Saraswati Pujo, pushpanjali & traditional prasad",
        "Hatekhori ceremony for children and family cultural program",
        "Festive vegetarian bhog & community lunch"
      ],
      suggestedAdultPrice: 35,
      suggestedKidPrice: 18,
      memberNote: "Please include adults, kids, and vegetarian meal count in your Zelle memo."
    },
    {
      id: "poila-baisakh",
      title: "Poila Baisakh Celebration",
      bengaliSubtitle: "শুভ নববর্ষ",
      category: "signature",
      categoryLabel: "Signature Annual",
      season: "Spring · April",
      dateDisplay: "Annual Spring Gathering · Date TBA",
      venue: "Greater Philadelphia Area · Venue TBA",
      image: "assets/event-poila-baisakh.jpg",
      imageAlt: "Brass vessels with jasmine, hibiscus, marigold flowers and white alpona art for Bengali New Year",
      badge: "Cultural Flagship",
      summary:
        "Ring in the Bengali New Year together with traditional music, poetry, children's performances, festive attire, and a joyful community feast.",
      highlights: [
        "Traditional Noboborsho opening & live cultural performances",
        "Curated Bengali festive lunch & mishti",
        "Discounted rates for active Jubilee Club members"
      ],
      suggestedAdultPrice: 40,
      suggestedKidPrice: 20,
      memberNote: "Active members receive priority seating and member pricing."
    },
    {
      id: "club-picnic",
      title: "Annual Club Picnic",
      bengaliSubtitle: "বার্ষিক বনভোজন",
      category: "signature",
      categoryLabel: "Signature Annual",
      season: "Summer",
      dateDisplay: "Annual Summer Gathering · Date TBA",
      venue: "Greater Philadelphia Area Park · TBA",
      image: "assets/event-picnic-lake.jpg",
      imageAlt: "Autumn lakeside picnic ground with wooden tables, woven blanket, fall foliage, and a rustic cottage across the water",
      badge: "Free for Members",
      summary:
        "A sun-soaked day of games, sports, adda, fresh-cooked picnic fare, and family fun across generations.",
      highlights: [
        "Complimentary admission for registered Jubilee Club members",
        "Friendly sports, kids' races, and classic Bengali adda",
        "Community BBQ, refreshments, and evening tea"
      ],
      suggestedAdultPrice: 25,
      suggestedKidPrice: 12,
      memberNote: "Free entry for registered club members; guest tickets available."
    },
    {
      id: "camping-glamping",
      title: "Camping & Glamping Trip",
      bengaliSubtitle: "প্রকৃতি ও ক্যাম্পিং",
      category: "exclusive",
      categoryLabel: "Occasional · Member Exclusive",
      season: "Occasional · Late Summer / Fall",
      dateDisplay: "Occasional Member Retreat · Date TBA",
      venue: "Pennsylvania State Park / Retreat · TBA",
      image: "assets/event-mountain-cabins.jpg",
      imageAlt: "Rustic timber mountain cabins overlooking a glistening lake and forested mountain ridges at golden hour",
      badge: "Members Only",
      summary:
        "Unwind outdoors with fellow members over campfires, stargazing, scenic trails, shared meals, and acoustic music under the pines.",
      highlights: [
        "Exclusive or priority access for Jubilee Club members",
        "Campfire sing-alongs, hikes, and group cooking",
        "Family-friendly cabins, glamping, and tent options"
      ],
      suggestedAdultPrice: 65,
      suggestedKidPrice: 30,
      memberNote: "Member-only priority booking opens prior to general release."
    },
    {
      id: "kalipujo-diwali",
      title: "Kali Pujo & Diwali Celebration",
      bengaliSubtitle: "কালীপূজা ও দীপাবলি",
      category: "signature",
      categoryLabel: "Signature Annual",
      season: "Autumn · Oct / Nov",
      dateDisplay: "Annual Festival of Lights · Date TBA",
      venue: "Greater Philadelphia Area · Venue TBA",
      image: "assets/event-kalipujo.jpg",
      imageAlt: "Glowing clay diyas arranged in a concentric mandala surrounded by marigold and hibiscus petals",
      badge: "Largest Gathering",
      summary:
        "Our luminous autumn centerpiece uniting Shyama Pujo traditions, prasad, bhog, cultural performances, and warm Diwali festivities.",
      highlights: [
        "Traditional Kali Pujo organized by our Pujo Sub-Committee",
        "Note adult/kid counts & vegetarian meal preference when paying via Zelle",
        "Festive evening dinner, music, and family celebration"
      ],
      suggestedAdultPrice: 45,
      suggestedKidPrice: 22,
      memberNote: "Please include adults, kids, and vegetarian meal count in your Zelle memo."
    },
    {
      id: "poconos-winter",
      title: "Pocono Mountains Winter Sports Trip",
      bengaliSubtitle: "শীতকালীন ভ্রমণ",
      category: "seasonal",
      categoryLabel: "Seasonal Gathering",
      season: "Winter · Jan / Feb",
      dateDisplay: "Seasonal Member Trip · Date TBA",
      venue: "Pocono Mountains, PA",
      image: "assets/event-outdoor.jpg",
      imageAlt: "Outdoor seasonal gathering in scenic Pennsylvania",
      badge: "Seasonal Social",
      summary:
        "A lively winter outing for snow tubing, skiing, warm drinks, and relaxed weekend camaraderie in the Poconos.",
      highlights: [
        "Beginner-friendly snow tubing & ski group rates",
        "Carpooling & family lodge coordination",
        "Great way to stay connected through the winter months"
      ],
      suggestedAdultPrice: 50,
      suggestedKidPrice: 30,
      memberNote: "Activity lift/tubing passes coordinated closer to the trip date."
    }
  ],

  /**
   * Helpful Bengali & Greater Philadelphia Community Links
   * Curated external resources (verified public URLs only).
   */
  helpfulLinks: [
    // Club & Governance
    {
      title: "Official Jubilee Club Website",
      category: "Club",
      url: "https://jubileeclub.org/",
      description: "Legacy club portal for archival notices and official announcements."
    },
    {
      title: "Email the Committee",
      category: "Club",
      url: "mailto:jubileeclubphila@gmail.com",
      description: "Direct line for membership applications, Zelle confirmations, and general questions."
    },
    {
      title: "IRS 501(c)(7) Social Clubs Guide",
      category: "Club",
      url: "https://www.irs.gov/charities-non-profits/other-non-profits/social-clubs",
      description: "Official IRS overview explaining how tax-exempt social clubs operate and handle dues."
    },
    // Bengali Heritage & Culture
    {
      title: "Banglapedia — National Encyclopedia",
      category: "Heritage",
      url: "https://en.banglapedia.org/",
      description: "Authoritative English & Bengali reference covering Bengal's history, art, and traditions."
    },
    {
      title: "TagoreWeb — Complete Works",
      category: "Heritage",
      url: "https://www.tagoreweb.in/",
      description: "Free digital archive of Rabindranath Tagore's songs, poetry, stories, and essays."
    },
    {
      title: "DrikPanchang — Bengali Calendar & Panjika",
      category: "Heritage",
      url: "https://www.drikpanchang.com/bengali/bengali-month-panjika.html",
      description: "Accurate US-timezone dates for Poila Baisakh, Durga Pujo, Kali Pujo, and tithis."
    },
    {
      title: "Satyajit Ray Archive (Academy)",
      category: "Heritage",
      url: "https://www.oscars.org/collection-highlights/satyajit-ray",
      description: "Film preservation highlights and classics celebrating Bengal's cinematic legend."
    },
    // Learning Bengali
    {
      title: "Google Input Tools — Type in Bengali",
      category: "Language",
      url: "https://www.google.com/inputtools/try/",
      description: "Easy phonetic English-to-Bengali typing tool for event flyers, invites, and emails."
    },
    {
      title: "OmniGlot — Bengali Alphabet Guide",
      category: "Language",
      url: "https://www.omniglot.com/writing/bengali.htm",
      description: "Clear beginner introduction to Bangla script, vowels, consonants, and pronunciation."
    },
    {
      title: "Shobdo / Spoken Bengali Practice (BBC Bangla)",
      category: "Language",
      url: "https://www.bbc.com/bengali",
      description: "Daily news, audio, and contemporary Bangla reading practice for all ages."
    },
    // Greater Philadelphia & Travel
    {
      title: "Pennsylvania State Parks & Camping",
      category: "Philadelphia",
      url: "https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks.html",
      description: "Official directory for booking picnic pavilions, glamping cabins, and group campsites."
    },
    {
      title: "Visit Philadelphia",
      category: "Philadelphia",
      url: "https://www.visitphilly.com/",
      description: "Local attractions, seasonal festivals, parking tips, and family outing ideas."
    },
    {
      title: "SEPTA Regional Rail & Transit",
      category: "Philadelphia",
      url: "https://www.septa.org/",
      description: "Schedules and route maps connecting Center City and Greater Philadelphia suburbs."
    },
    // Community & Consular
    {
      title: "Consulate General of India — New York",
      category: "Community",
      url: "https://www.indiainnewyork.gov.in/",
      description: "Passport, OCI, visa, and consular services serving residents of Pennsylvania."
    },
    {
      title: "Philadelphia Free Library",
      category: "Community",
      url: "https://libwww.freelibrary.org/",
      description: "Multilingual books, community spaces, museum passes, and family programming."
    },
    {
      title: "PA Department of State — Nonprofits",
      category: "Community",
      url: "https://www.pa.gov/agencies/dos/programs/charities.html",
      description: "State resources and transparency guidelines for Pennsylvania community organizations."
    }
  ],

  /**
   * Home Page Artistic Movie Reel Photos
   * Authentic community moments from jubileeclub.org
   */
  reelPhotos: [
    { src: "assets/reel/reel-04.jpg", caption: "Classical Dance · Stage", frame: "01" },
    { src: "assets/reel/reel-03.jpg", caption: "Basanti Sarees by the Lake", frame: "02" },
    { src: "assets/reel/reel-06.jpg", caption: "Evening Aarti & Pujo", frame: "03" },
    { src: "assets/reel/reel-01.jpg", caption: "Cultural Duet Performance", frame: "04" },
    { src: "assets/reel/reel-09.jpg", caption: "Saraswati Pujo Gathering", frame: "05" },
    { src: "assets/reel/reel-05.jpg", caption: "Jubilee Club Stage Ensemble", frame: "06" },
    { src: "assets/reel/reel-07.jpg", caption: "Community Drama Night", frame: "07" },
    { src: "assets/reel/reel-08.jpg", caption: "Festival Choir & Friends", frame: "08" }
  ],

  /**
   * Frequently Asked Questions (About & Membership)
   */
  faqs: [
    {
      q: "Who can join Jubilee Club?",
      a: "Jubilee Club is a limited-membership regional social organization serving individuals and families in the Greater Philadelphia area who share a love for Bengali culture, friendship, sports, and community gatherings. Reach out to jubileeclubphila@gmail.com to inquire about joining."
    },
    {
      q: "How much is annual membership and what does it include?",
      a: "Annual membership is $25 per member per year. Active members receive complimentary admission to our Annual Club Picnic, discounted rates on signature cultural events, priority ticketing, and access to member-exclusive outings like our Camping / Glamping Trip."
    },
    {
      q: "What is the best way to send money for events or membership?",
      a: "For zero-fee processing, we encourage sending event registrations and contributions via Zelle to JubileeClubPhila@gmail.com. Include your name, number of adults and kids, and meal preference (e.g., vegetarian count) in the memo field. Card / Apple Pay / PayPal links can also be enabled directly through our Payments tab."
    },
    {
      q: "Are Jubilee Club dues or contributions tax-deductible?",
      a: "Jubilee Club is registered with the IRS as a 501(c)(7) tax-exempt social club—not a 501(c)(3) public charity. Under IRS rules, dues, event tickets, and voluntary contributions to a 501(c)(7) club are generally not deductible as charitable contributions."
    },
    {
      q: "How can I volunteer for Pujo or cultural events?",
      a: "We warmly welcome volunteers for stage performances, bhog & dining prep, photography, decor, and logistics! Send a quick note via the Contact form on the About Us tab or email jubileeclubphila@gmail.com."
    }
  ]
};
