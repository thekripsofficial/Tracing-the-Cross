/**
 * denominations.ts — Historical profiles for every denomination
 * represented in the Orange County church dataset.
 *
 * Each entry covers: tradition, founders, origins, schism context (if any),
 * confessions/standards, and theological distinctives.
 */

export interface Confession {
  name: string;
  year: string;
  description: string;
}

export interface SchismInfo {
  from: string;
  year: string;
  reason: string;
}

export interface DenominationData {
  id: string;
  name: string;
  shortName: string;
  /** Broad theological family label */
  tradition: string;
  traditionColor: string;
  founded: string;
  founders: string[];
  /** 3–5 sentence overview */
  overview: string;
  /** If this body was formed by splitting from another */
  schism?: SchismInfo;
  /** Notable groups that split away from this body */
  notableSchisms?: string[];
  confessions: Confession[];
  distinctives: string[];
  /** Church or denomination strings that map to this entry */
  aliases: string[];
}

// ── Tradition color palette ───────────────────────────────────────────────────
const T = {
  catholic:       '#8b1a2f',
  reformed:       '#1a3a5c',
  lutheran:       '#2a4a1a',
  anglican:       '#4a2a6a',
  methodist:      '#1a4a4a',
  baptist:        '#3a2a1a',
  pentecostal:    '#7a3a0a',
  nonDenom:       '#2a2a2a',
  quaker:         '#3a4a2a',
  restoration:    '#2a3a4a',
};

// ── Denomination data ─────────────────────────────────────────────────────────

const DENOMINATIONS: DenominationData[] = [

  // ── Roman Catholic ──────────────────────────────────────────────────────────
  {
    id: 'roman-catholic',
    name: 'Roman Catholic Church',
    shortName: 'Catholic',
    tradition: 'Catholic',
    traditionColor: T.catholic,
    founded: '1st century AD',
    founders: ['Jesus Christ (apostolic claim)', 'Apostle Peter (first Bishop of Rome)'],
    overview:
      'The Roman Catholic Church is the world\'s largest Christian body, with over 1.3 billion baptized members, tracing its institutional lineage to the Apostle Peter and the early Church. ' +
      'Led by the Bishop of Rome (the Pope), it holds that the Church was founded by Jesus Christ himself and has maintained unbroken apostolic succession through its bishops. ' +
      'Catholic doctrine rests on two complementary pillars: Sacred Scripture and Sacred Tradition, both interpreted authoritatively by the Magisterium. ' +
      'Its sacramental theology, Marian devotion, and hierarchical structure sharply distinguish it from the Protestant traditions that broke away in the 16th century.',
    notableSchisms: [
      'Eastern Orthodox (Great Schism, 1054) — dispute over papal primacy and the Filioque clause',
      'Protestant Reformation (1517) — Martin Luther\'s challenge to indulgences and papal authority',
      'Anglican Church (1534) — Henry VIII\'s break over papal jurisdiction and his divorce',
    ],
    confessions: [
      {
        name: 'Catechism of the Catholic Church',
        year: '1992',
        description: 'The definitive modern statement of Catholic doctrine, covering the Creed, sacraments, moral life, and prayer. Promulgated by Pope John Paul II.',
      },
      {
        name: 'Council of Trent Decrees',
        year: '1545–1563',
        description: 'The Counter-Reformation council that defined Catholic doctrine on Scripture and Tradition, justification, the seven sacraments, and the Latin Vulgate against Protestant challenges.',
      },
      {
        name: 'First Vatican Council',
        year: '1869–1870',
        description: 'Defined the dogma of papal infallibility — that the Pope speaks without error when defining doctrine on faith and morals ex cathedra.',
      },
      {
        name: 'Second Vatican Council (Vatican II)',
        year: '1962–1965',
        description: 'Landmark modernizing council that reformed the liturgy (Mass in vernacular languages), affirmed religious liberty, and opened ecumenical dialogue with other Christians.',
      },
    ],
    distinctives: [
      'Papal authority and infallibility in matters of faith and morals',
      'Seven sacraments: Baptism, Eucharist, Confirmation, Reconciliation, Anointing of the Sick, Holy Orders, Matrimony',
      'Transubstantiation — Christ\'s body and blood truly present in the Eucharist',
      'Apostolic succession through an unbroken line of bishops',
      'Scripture and Tradition as equal sources of revelation',
      'Veneration of Mary (Theotokos, perpetual virginity, Immaculate Conception, Assumption)',
    ],
    aliases: ['Roman Catholic', 'Catholic', 'Roman Catholic Church'],
  },

  // ── Episcopal / Anglican ─────────────────────────────────────────────────────
  {
    id: 'episcopal',
    name: 'The Episcopal Church',
    shortName: 'Episcopal',
    tradition: 'Anglican',
    traditionColor: T.anglican,
    founded: '1789 (Anglican roots: 1534)',
    founders: ['William White (first presiding bishop)', 'Samuel Seabury (first bishop, consecrated 1784)'],
    overview:
      'The Episcopal Church is the American province of the worldwide Anglican Communion, which originated when Henry VIII of England broke from Rome in 1534 over his divorce from Catherine of Aragon. ' +
      'After American independence, clergy and laity reorganized the church free of the English Crown, adopting a constitution in 1789. ' +
      'Anglicanism occupies a deliberate "via media" (middle way) — retaining Catholic-style liturgy, episcopal polity, and apostolic succession while affirming Protestant doctrine. ' +
      'Its authority rests on the three-legged stool of Scripture, Tradition, and Reason, a framework attributed to Richard Hooker (1554–1600).',
    schism: {
      from: 'Roman Catholic Church',
      year: '1534',
      reason: 'King Henry VIII sought an annulment of his marriage to Catherine of Aragon, which Pope Clement VII refused. Parliament passed the Act of Supremacy making the English monarch the Supreme Head of the Church of England, severing ties with Rome.',
    },
    notableSchisms: [
      'Anglican Church in North America / ACNA (2009) — conservative congregations departed over LGBTQ+ ordination and the 2003 consecration of openly gay bishop Gene Robinson',
    ],
    confessions: [
      {
        name: 'Book of Common Prayer',
        year: '1662 / revised 1979 (American)',
        description: 'The liturgical heart of Anglican worship. First compiled by Thomas Cranmer in 1549, it provides the order of service for all sacraments and daily prayer. The 1979 American edition is the current standard.',
      },
      {
        name: '39 Articles of Religion',
        year: '1563 / adopted by American church 1801',
        description: 'The primary doctrinal formulary of Anglicanism, affirming Protestant convictions on Scripture, justification by faith, and the sacraments while rejecting Roman Catholic distinctives.',
      },
      {
        name: 'Chicago-Lambeth Quadrilateral',
        year: '1888',
        description: 'Four conditions for Christian unity: Holy Scripture as rule of faith, the Apostles\' and Nicene Creeds, two sacraments (Baptism and Eucharist), and the historic episcopate.',
      },
    ],
    distinctives: [
      'Via media — middle way between Roman Catholicism and continental Protestantism',
      'Episcopal (bishop-led) governance with apostolic succession',
      'Liturgical worship ordered by the Book of Common Prayer',
      'Authority of Scripture, Tradition, and Reason',
      'LGBTQ+ inclusive: allows ordination (2003) and same-sex marriage (2015)',
      'Broad theological spectrum from Anglo-Catholic to evangelical',
    ],
    aliases: ['Episcopal Church (ECUSA)', 'Episcopal', 'The Episcopal Church', 'Anglican'],
  },

  // ── Anglican Catholic Church ─────────────────────────────────────────────────
  {
    id: 'anglican-catholic',
    name: 'Anglican Catholic Church',
    shortName: 'Anglican Catholic',
    tradition: 'Anglican (Continuing)',
    traditionColor: T.anglican,
    founded: '1977',
    founders: ['Bishops of the Denver Consecration (Albert Chambers, Mark Pae, Francisco Pagtakhan)'],
    overview:
      'The Anglican Catholic Church is one of the "Continuing Anglican" bodies formed at the 1977 Congress of St. Louis, when approximately 2,000 clergy and laity departed from the Episcopal Church following the approval of women\'s ordination. ' +
      'These churches sought to preserve classical Anglican doctrine and liturgy — particularly the 1928 Book of Common Prayer — against what they viewed as theological and liturgical liberalism within ECUSA. ' +
      'The movement is fragmented into multiple jurisdictions but shares a commitment to traditional Anglican faith and practice.',
    schism: {
      from: 'The Episcopal Church (ECUSA)',
      year: '1977',
      reason: 'The Episcopal Church approved the ordination of women to the priesthood in 1976. The Congress of St. Louis produced the Affirmation of St. Louis, outlining traditional Anglican doctrine, and departing congregations formed several continuing Anglican jurisdictions.',
    },
    confessions: [
      {
        name: 'Affirmation of St. Louis',
        year: '1977',
        description: 'The founding doctrinal document of the Continuing Anglican movement, affirming traditional Anglican faith including opposition to women\'s ordination and the 1928 Book of Common Prayer.',
      },
      {
        name: 'Book of Common Prayer (1928)',
        year: '1928',
        description: 'The American Prayer Book in use before the 1979 revision. Continuing Anglicans retained this as their liturgical standard.',
      },
      {
        name: '39 Articles of Religion',
        year: '1563',
        description: 'The historic Protestant doctrinal formulary of Anglicanism, accepted alongside the Prayer Book.',
      },
    ],
    distinctives: [
      'Classical Anglican liturgy (1928 Book of Common Prayer)',
      'Opposes women\'s ordination',
      'Opposes LGBTQ+ blessing and ordination',
      'Affirms the Affirmation of St. Louis (1977)',
      'Maintains apostolic succession through bishops',
      'Fragmented into multiple competing jurisdictions',
    ],
    aliases: ['Anglican Catholic Church', 'Continuing Anglican', 'Anglican Catholic'],
  },

  // ── Presbyterian Church USA ──────────────────────────────────────────────────
  {
    id: 'pcusa',
    name: 'Presbyterian Church (USA)',
    shortName: 'PCUSA',
    tradition: 'Reformed (Presbyterian)',
    traditionColor: T.reformed,
    founded: '1983 (American Presbyterianism: 1706)',
    founders: [
      'John Calvin (theological father, 1509–1564)',
      'John Knox (Church of Scotland, 1560)',
      'Francis Makemie (first American presbytery, 1706)',
    ],
    overview:
      'The Presbyterian Church (USA) is the largest Presbyterian denomination in America, formed in 1983 when the northern United Presbyterian Church in the USA and the southern Presbyterian Church in the United States reunited after 122 years of division rooted in the Civil War. ' +
      'Its theology derives from John Calvin\'s Geneva and the Scottish Reformer John Knox, who modeled the church on Calvin\'s principles of governance by elders (presbyters) rather than bishops. ' +
      'American Presbyterianism arrived with Scots-Irish immigrants; its first presbytery was organized in Philadelphia in 1706 by Francis Makemie. ' +
      'The PCUSA has moved steadily in a progressive direction, permitting ordination of openly gay and lesbian ministers in 2011 and redefining marriage in its constitution in 2014, triggering departures to ECO and the EPC.',
    schism: {
      from: 'Scottish/English Calvinist church tradition',
      year: '1706 (American branch)',
      reason: 'American Presbyterianism formed organically with Scots-Irish immigration, not through a formal schism. The 1861 split into northern and southern denominations over slavery was healed in the 1983 reunification.',
    },
    notableSchisms: [
      'Evangelical Presbyterian Church / EPC (1981) — conservative departure over theological liberalism',
      'Presbyterian Church in America / PCA (1973) — left the southern PCUS over liberalism before the 1983 reunion',
      'ECO: A Covenant Order of Evangelical Presbyterians (2012) — departed over LGBTQ+ ordination',
    ],
    confessions: [
      {
        name: 'Westminster Confession of Faith',
        year: '1647',
        description: 'The foundational Reformed confessional document produced by the Westminster Assembly in London, defining Calvinist doctrine on Scripture, the covenant of grace, election, the church, and the sacraments.',
      },
      {
        name: 'Westminster Larger & Shorter Catechisms',
        year: '1647',
        description: 'Companion documents to the Confession used for Christian education. The Shorter Catechism begins with "What is the chief end of man? — To glorify God and enjoy him forever."',
      },
      {
        name: 'Heidelberg Catechism',
        year: '1563',
        description: 'A beloved German Reformed catechism ordered by Elector Frederick III of the Palatinate. Known for its personal, pastoral tone, opening with "What is your only comfort in life and in death?"',
      },
      {
        name: 'Barmen Declaration',
        year: '1934',
        description: 'Written largely by Karl Barth, this declaration by the German Confessing Church rejected Nazi ideology and the subordination of the church to the state.',
      },
      {
        name: 'Confession of 1967',
        year: '1967',
        description: 'Emphasized reconciliation as the central theme of the gospel and addressed contemporary issues including race, poverty, and international conflict. Controversially modified the Book of Confessions\' approach to biblical authority.',
      },
    ],
    distinctives: [
      'Calvinist soteriology: Total Depravity, Unconditional Election, Limited Atonement, Irresistible Grace, Perseverance of the Saints',
      'Presbyterian polity — governance by elected elders (ruling and teaching)',
      'Covenant theology — the whole of Scripture framed through God\'s covenants with humanity',
      'Westminster Standards as subordinate doctrinal standards',
      'Pedobaptism (infant baptism) as covenant sign',
      'LGBTQ+ affirming: ordination since 2011, marriage redefined 2014',
    ],
    aliases: ['Presbyterian Church (USA)', 'PCUSA', 'PC(USA)', 'Presbyterian'],
  },

  // ── Presbyterian Church in America ──────────────────────────────────────────
  {
    id: 'pca',
    name: 'Presbyterian Church in America',
    shortName: 'PCA',
    tradition: 'Reformed (Presbyterian)',
    traditionColor: T.reformed,
    founded: '1973',
    founders: ['Morton Smith (first stated clerk)', 'Led by conservatives in the southern Presbyterian Church (PCUS)'],
    overview:
      'The Presbyterian Church in America was founded in 1973 when approximately 260 conservative congregations departed from the southern Presbyterian Church (PCUS) over concerns about theological liberalism, the role of women in the church, and participation in the World Council of Churches. ' +
      'It is the second-largest Presbyterian denomination in the US, with nearly 1,900 churches, and holds firmly to the Westminster Standards as its confessional basis. ' +
      'The PCA maintains a complementarian position (men only serve as ruling and teaching elders) and a conservative approach to biblical inerrancy. ' +
      'It has attracted significant evangelical church plants and is known for its urban church planting network (City to City, associated with Tim Keller and Redeemer Presbyterian).',
    schism: {
      from: 'Presbyterian Church in the United States (PCUS / southern)',
      year: '1973',
      reason: 'Conservative PCUS ministers and congregations objected to increasing theological liberalism in the denomination, perceived drift from the Westminster Standards, participation in ecumenical bodies, and the imminent prospect of women\'s ordination.',
    },
    confessions: [
      {
        name: 'Westminster Confession of Faith',
        year: '1647',
        description: 'The primary confessional standard of the PCA. Ministers vow to "sincerely receive and adopt" the Westminster Standards as containing the system of doctrine taught in Scripture.',
      },
      {
        name: 'Westminster Larger & Shorter Catechisms',
        year: '1647',
        description: 'Companion catechisms to the Confession, used for Christian education and membership instruction.',
      },
    ],
    distinctives: [
      'Strict subscription to the Westminster Standards',
      'Complementarian — only men may be ordained as ruling or teaching elders',
      'Biblical inerrancy',
      'Historically conservative on social issues (opposes LGBTQ+ ordination)',
      'Active church planting, especially urban (City to City / Tim Keller network)',
      'Pedobaptism (infant baptism)',
    ],
    aliases: ['Presbyterian Church in America', 'PCA', 'Korean Presbyterian'],
  },

  // ── ECO Presbyterian ─────────────────────────────────────────────────────────
  {
    id: 'eco-presbyterian',
    name: 'ECO: A Covenant Order of Evangelical Presbyterians',
    shortName: 'ECO',
    tradition: 'Reformed (Presbyterian)',
    traditionColor: T.reformed,
    founded: '2012',
    founders: ['Formed by departing PCUSA congregations; John Crosby (founding moderator)'],
    overview:
      'ECO is an evangelical Presbyterian denomination formed in 2012 by congregations and pastors who departed the Presbyterian Church (USA) after it voted in 2011 to remove the requirement of "fidelity within the covenant of marriage between a man and a woman, or chastity in singleness" for ordained officers. ' +
      'ECO describes itself as holding to the "Essential Tenets" of Reformed theology while allowing greater flexibility in governance — giving individual congregations more autonomy than PCUSA\'s more centralized polity. ' +
      'Within its first few years, over 200 PCUSA congregations, many of them large, transferred to ECO.',
    schism: {
      from: 'Presbyterian Church (USA)',
      year: '2012',
      reason: 'The PCUSA General Assembly in 2011 approved Amendment 10-A, removing the fidelity/chastity requirement and opening the door to the ordination of sexually active gay and lesbian persons. Conservative congregations that held to a traditional sexual ethic formed ECO as an alternative evangelical Presbyterian body.',
    },
    confessions: [
      {
        name: 'Westminster Confession of Faith',
        year: '1647',
        description: 'ECO holds the Westminster Confession as its primary confessional standard, though with a lighter subscription model than the PCA.',
      },
      {
        name: 'ECO Essential Tenets',
        year: '2012',
        description: 'A concise summary of the core commitments ECO officers affirm: Scripture\'s authority, the great creeds, Reformed distinctives, and traditional Christian sexual ethics.',
      },
    ],
    distinctives: [
      'Evangelical Reformed theology with the Westminster Confession as standard',
      'Traditional sexual ethics — marriage defined as man and woman',
      'More congregationally flexible governance than PCUSA',
      'Elder-led (Presbyterian) polity',
      'Formed in explicit reaction to PCUSA\'s 2011 progressive shift',
    ],
    aliases: ['ECO: A Covenant Order of Evangelical Presbyterians', 'ECO Presbyterian', 'ECO'],
  },

  // ── Assemblies of God ────────────────────────────────────────────────────────
  {
    id: 'assemblies-of-god',
    name: 'Assemblies of God',
    shortName: 'AG',
    tradition: 'Pentecostal',
    traditionColor: T.pentecostal,
    founded: 'April 1914, Hot Springs, Arkansas',
    founders: [
      'Eudorus N. Bell (first general superintendent)',
      'Howard Goss',
      'D.C.O. Opperman',
      'A.P. Collins',
    ],
    overview:
      'The Assemblies of God is the world\'s largest Pentecostal denomination and one of the largest Protestant denominations overall, with over 69 million adherents in 140 countries. ' +
      'It traces its spiritual roots to the 1906 Azusa Street Revival in Los Angeles, led by William J. Seymour, a Black Holiness preacher whose interracial prayer meetings sparked modern Pentecostalism worldwide. ' +
      'Formally organized in 1914, the AG teaches that "baptism in the Holy Spirit" is a distinct experience from conversion, evidenced initially by speaking in other tongues (glossolalia). ' +
      'It is theologically Arminian (salvation can be rejected or forfeited) and strongly evangelical in its commitment to Scripture, evangelism, and missions.',
    confessions: [
      {
        name: 'Statement of Fundamental Truths',
        year: '1916',
        description: '16 doctrinal affirmations that define AG theology, including the Trinity, salvation, divine healing, Spirit baptism with tongues, and the Second Coming. Adopted at the Hot Springs founding council.',
      },
    ],
    distinctives: [
      'Baptism in the Holy Spirit as a distinct post-conversion experience',
      'Speaking in tongues as initial physical evidence of Spirit baptism',
      'Divine healing as part of the atonement (James 5)',
      'Premillennial, pretribulational eschatology (Rapture before the Great Tribulation)',
      'Arminian soteriology — salvation can be rejected',
      'Strong missions emphasis — among the largest global missionary-sending agencies',
    ],
    aliases: ['Assemblies of God', 'AG', 'Assemblies of God (AG)'],
  },

  // ── Calvary Chapel ───────────────────────────────────────────────────────────
  {
    id: 'calvary-chapel',
    name: 'Calvary Chapel',
    shortName: 'Calvary Chapel',
    tradition: 'Non-denominational Evangelical',
    traditionColor: T.nonDenom,
    founded: '1965, Costa Mesa, California',
    founders: ['Chuck Smith (1927–2013)'],
    overview:
      'Calvary Chapel is a Christian fellowship movement that began in 1965 when Chuck Smith, a former Foursquare pastor, took over a struggling Costa Mesa congregation of 25 people. ' +
      'The church exploded in the late 1960s–70s by reaching the counterculture: hippies, surfers, and young people came to faith by the thousands through Smith\'s informal verse-by-verse Bible teaching, contemporary music, and mass ocean baptisms — the heart of the national "Jesus Movement." ' +
      'The movement grew into a loose network of thousands of churches worldwide sharing common commitments but without a formal denominational structure. ' +
      'Calvary Chapel occupies a deliberate middle ground on the Holy Spirit, affirming spiritual gifts while rejecting what Smith called "the extreme Charismatic position."',
    notableSchisms: [
      'Vineyard USA (1982–83) — John Wimber\'s signs-and-wonders emphasis conflicted with Smith\'s theology; Wimber\'s churches left to form the Association of Vineyard Churches',
    ],
    confessions: [
      {
        name: 'Calvary Chapel Distinctives',
        year: 'c. 1990s',
        description: 'A document by Chuck Smith outlining the movement\'s theological commitments: verse-by-verse teaching, a balanced charismatic position, Calvinist-leaning soteriology, and pre-tribulational premillennialism.',
      },
    ],
    distinctives: [
      'Verse-by-verse, chapter-by-chapter expository Bible teaching',
      'Balanced position on the Holy Spirit — gifts continue but tongues not required',
      'Strong emphasis on biblical prophecy and end-times (pre-trib, pre-millennial)',
      'Informal, culturally accessible worship; contemporary Christian music roots (Maranatha! Music)',
      'Decentralized — each church is independently led; no top-down denominational control',
      'Calvinistic soteriology without hard Calvinist labels',
    ],
    aliases: ['Calvary Chapel', 'Calvary Chapel Association'],
  },

  // ── Non-denominational Evangelical ──────────────────────────────────────────
  {
    id: 'nondenominational-evangelical',
    name: 'Non-denominational Evangelical',
    shortName: 'Non-denom',
    tradition: 'Non-denominational Evangelical',
    traditionColor: T.nonDenom,
    founded: 'Mid–20th century (various streams)',
    founders: [
      'Billy Graham (mass evangelism, 1950s)',
      'Bill Hybels (Willow Creek Church Growth movement, 1975)',
      'Rick Warren (Purpose Driven, 1980)',
    ],
    overview:
      'Non-denominational evangelical churches are the fastest-growing segment of American Christianity, comprising independent congregations that affirm evangelical essentials — biblical authority, personal conversion, substitutionary atonement, and the Great Commission — without formal denominational ties. ' +
      'The movement draws from the Protestant Reformation, the 18th-century Great Awakenings, 20th-century Fundamentalism, and the pragmatic Church Growth movement pioneered by figures like Donald McGavran, Bill Hybels (Willow Creek), and Rick Warren (Saddleback). ' +
      'These churches typically have no creedal obligations beyond a locally written doctrinal statement, adopt contemporary worship styles, and organize around large-scale programming and small groups. ' +
      'They range theologically from Reformed (Calvinist) to broadly Arminian, and in polity from elder-led to pastoral-staff-led models.',
    confessions: [
      {
        name: 'Locally Adopted Doctrinal Statements',
        year: 'Varies by church',
        description: 'Most non-denominational churches adopt their own statement of faith affirming evangelical essentials: the Trinity, the authority of Scripture, salvation by grace through faith, and the physical resurrection of Christ.',
      },
    ],
    distinctives: [
      'No creedal requirement beyond evangelical essentials',
      'Contemporary worship: bands, projected lyrics, casual dress',
      'Emphasis on personal conversion and "accepting Christ"',
      'Large-scale programming: small groups, multisite campuses, online services',
      'Biblical inerrancy or infallibility (varies)',
      'Theologically diverse — from Calvinist to Arminian within a single congregation',
    ],
    aliases: [
      'Non-denominational Evangelical',
      'Non-denominational Charismatic',
      'Non-denom',
      'Independent Evangelical',
    ],
  },

  // ── Restoration Movement ─────────────────────────────────────────────────────
  {
    id: 'restoration-movement',
    name: 'Restoration Movement (Christian Churches)',
    shortName: 'Restoration Movement',
    tradition: 'Restorationist',
    traditionColor: T.restoration,
    founded: 'c. 1804–1832, American frontier',
    founders: [
      'Barton W. Stone (1772–1844)',
      'Alexander Campbell (1788–1866)',
      'Thomas Campbell (1763–1854)',
    ],
    overview:
      'The Restoration Movement began on the American frontier in the early 19th century when Barton W. Stone and the Campbells independently called Christians to abandon denominational creeds and return to the New Testament pattern of the church — "no creed but Christ, no book but the Bible." ' +
      'Stone\'s Kentucky "Last Will and Testament of the Springfield Presbytery" (1804) and the Campbells\' "Declaration and Address" (1809) are its founding documents. ' +
      'The movement eventually split into three streams: Churches of Christ (non-instrumental, conservative), Christian Churches/Churches of Christ (instrumental, independent evangelical), and the Disciples of Christ (mainline-affiliated, liberal). ' +
      'Eastside Christian Church in Anaheim represents the independent Christian Churches stream, which is broadly evangelical and uses contemporary instrumentation.',
    confessions: [
      {
        name: 'No Formal Creed',
        year: '—',
        description: '"No creed but Christ, no book but the Bible, no name but the divine" — the movement\'s founding motto rejects human confessions as binding.',
      },
      {
        name: 'Declaration and Address',
        year: '1809',
        description: 'Thomas Campbell\'s founding document calling for Christian unity on the basis of Scripture alone and rejecting sectarian division.',
      },
    ],
    distinctives: [
      'Restorationism — seeking to reproduce the New Testament church',
      'No binding creed; Scripture alone as the rule of faith and practice',
      'Baptism by immersion for the remission of sins (typically Acts 2:38)',
      'Weekly Lord\'s Supper',
      'Congregational polity',
      'Fragmented: three major streams hold different positions on instruments, cooperation, and theology',
    ],
    aliases: [
      'Non-denominational / Restoration Movement',
      'Restoration Movement',
      'Christian Church',
      'Churches of Christ',
      'Disciples of Christ',
    ],
  },

  // ── United Church of Christ / Disciples ──────────────────────────────────────
  {
    id: 'ucc-disciples',
    name: 'United Church of Christ / Disciples of Christ',
    shortName: 'UCC / Disciples',
    tradition: 'Mainline Protestant',
    traditionColor: T.reformed,
    founded: 'UCC: 1957 | Disciples of Christ: 1832',
    founders: [
      'UCC: merger of Congregational Christian Churches and Evangelical and Reformed Church',
      'Disciples: Barton W. Stone, Alexander Campbell (see Restoration Movement)',
    ],
    overview:
      'The United Church of Christ was formed in 1957 by merging four Protestant bodies with roots in Congregationalism (the Puritan tradition), the German Reformed Church, and the Evangelical Synod. ' +
      'The Disciples of Christ are one of the three streams of the Restoration Movement who developed a more progressive, connectionsal structure. ' +
      'Both bodies occupy the liberal mainline of American Protestantism, affirming full inclusion of LGBTQ+ persons, women\'s ordination, and a non-creedal approach to theology. ' +
      'A dual-affiliated congregation combines membership in both traditions.',
    confessions: [
      {
        name: 'No Binding Creed (UCC)',
        year: '—',
        description: 'The UCC\'s constitution states: "The United Church of Christ acknowledges as its sole Head, Jesus Christ. It acknowledges as kindred in Christ all who share in this confession."',
      },
      {
        name: 'The Preamble to the Constitution (UCC)',
        year: '1957',
        description: 'The UCC\'s founding statement affirming the Lordship of Christ while declining to bind members to any creed, allowing wide theological latitude.',
      },
    ],
    distinctives: [
      'Congregational polity — each local church is autonomous',
      'Full LGBTQ+ inclusion (UCC was the first mainline to ordain openly gay clergy, 1972)',
      'Social justice emphasis',
      'Non-creedal — theology is locally determined',
      'UCC motto: "God is still speaking" (emphasis on ongoing revelation)',
      'Women\'s ordination since 1853 (Congregational predecessor)',
    ],
    aliases: [
      'United Church of Christ / Disciples of Christ (dual affiliation)',
      'United Church of Christ',
      'UCC',
      'Disciples of Christ',
      'Christian Church (Disciples of Christ)',
    ],
  },

  // ── Evangelical Friends (Quakers) ────────────────────────────────────────────
  {
    id: 'evangelical-friends',
    name: 'Evangelical Friends (Quakers)',
    shortName: 'Friends / Quaker',
    tradition: 'Quaker (Evangelical)',
    traditionColor: T.quaker,
    founded: 'c. 1650s, England (Evangelical Friends movement: 1800s)',
    founders: [
      'George Fox (1624–1691) — founder of the Religious Society of Friends',
      'Margaret Fell (1614–1702) — "Mother of Quakerism"',
    ],
    overview:
      'The Religious Society of Friends was founded in mid-17th-century England by George Fox, who rejected ordained clergy, formal sacraments, and church buildings in favor of direct experience of "the Inner Light" — the immediate presence of Christ within every person. ' +
      'Quakerism arrived in America in the 1650s and eventually split in the 19th century between the liberal Hicksite branch (emphasizing the Inner Light over Scripture) and the evangelical Orthodox branch (emphasizing biblical authority and the atonement). ' +
      'Evangelical Friends, organized in Friends Church, conduct "programmed" worship with pastoral preaching and music — quite different from the silent, unprogrammed worship of liberal Friends. ' +
      'Friends Church Yorba Linda, one of the world\'s largest Quaker congregations with over 4,000 attendees, represents this evangelical stream.',
    schism: {
      from: 'Orthodox Quakers (broader Friends movement)',
      year: '1827–1828',
      reason: 'The Hicksite Separation divided American Quakers between Elias Hicks\'s liberal, rationalist approach emphasizing the Inner Light above Scripture, and the Orthodox Friends who insisted on evangelical Protestant doctrine. Further divisions in the 19th century led evangelical Friends to adopt pastoral ministry and programmed worship.',
    },
    confessions: [
      {
        name: 'No Formal Creed (Historic Quaker Position)',
        year: '—',
        description: 'Classic Quakerism rejects binding creeds, holding that each person can access divine truth through the Inner Light. Evangelical Friends qualify this with a commitment to biblical authority.',
      },
      {
        name: 'Richmond Declaration of Faith',
        year: '1887',
        description: 'Adopted by the Five Years Meeting (now Friends United Meeting), this evangelical Quaker declaration affirms orthodox Protestant doctrine — Scripture\'s authority, the atoning work of Christ, justification by faith — within the Friends tradition.',
      },
    ],
    distinctives: [
      'Inner Light — direct access to God\'s presence without clergy or sacraments (historic)',
      'Evangelical Friends: pastoral, programmed worship with preaching and music',
      'No sacraments (traditional) — baptism and communion understood spiritually',
      'Historic peace testimony (pacifism)',
      'Historically: opposition to slavery, women\'s equality (Margaret Fell preached publicly in the 1640s)',
      'Evangelical Friends affirm biblical authority alongside the Inner Light',
    ],
    aliases: [
      'Friends Southwest (Evangelical Quaker)',
      'Friends (Quaker)',
      'Evangelical Friends',
      'Friends Church',
      'Quaker',
    ],
  },

  // ── Baptist ──────────────────────────────────────────────────────────────────
  {
    id: 'baptist',
    name: 'Baptist',
    shortName: 'Baptist',
    tradition: 'Baptist',
    traditionColor: T.baptist,
    founded: 'c. 1609, Amsterdam (English Separatist roots)',
    founders: [
      'John Smyth (c. 1570–1612) — first English Baptist',
      'Thomas Helwys (c. 1575–1616) — founded first Baptist church on English soil (1612)',
    ],
    overview:
      'Baptist churches trace their origins to the English Separatist movement of the early 17th century, when John Smyth and Thomas Helwys broke from both the Church of England and the English Puritan mainstream to form a congregation practicing believer\'s baptism by immersion. ' +
      'Baptist theology insists that only those who have personally professed faith should be baptized — rejecting infant baptism — and that each local congregation is the highest ecclesiastical authority under Christ, with no bishop or synod above it. ' +
      'American Baptists multiplied rapidly through the Great Awakenings and split into northern and southern branches over slavery in 1845. ' +
      'Today "Baptist" encompasses an enormous theological spectrum, from the liberal American Baptist Churches USA to the conservative Southern Baptist Convention.',
    confessions: [
      {
        name: 'First London Baptist Confession',
        year: '1644',
        description: 'The earliest confession of Particular (Calvinist) Baptists, affirming Reformed theology while insisting on believer\'s baptism and congregational independence.',
      },
      {
        name: 'Second London Baptist Confession',
        year: '1689',
        description: 'A detailed Calvinist confession that closely follows the Westminster Confession but substitutes believers\' baptism and congregational polity.',
      },
      {
        name: 'New Hampshire Confession',
        year: '1833',
        description: 'A moderately Calvinist Baptist confession widely used by American Baptist churches in the 19th–20th centuries.',
      },
    ],
    distinctives: [
      'Believer\'s baptism — only professing believers are baptized, by immersion',
      'Congregational polity — the local church is autonomous; no external authority',
      'Soul competency — every individual stands before God without priestly mediation',
      'Religious liberty — Baptists historically championed separation of church and state',
      'Varies: Calvinist (Reformed Baptist) to Arminian (General Baptist)',
      'No bishops; led by pastors and deacons',
    ],
    aliases: ['Baptist', 'American Baptist', 'General Baptist'],
  },

  // ── American Baptist Churches USA ────────────────────────────────────────────
  {
    id: 'american-baptist',
    name: 'American Baptist Churches USA',
    shortName: 'American Baptist',
    tradition: 'Baptist (Mainline)',
    traditionColor: T.baptist,
    founded: '1814 (as Triennial Convention); current name 1972',
    founders: [
      'Luther Rice (1783–1836)',
      'Adoniram Judson (1788–1850) — first American foreign missionary',
    ],
    overview:
      'American Baptist Churches USA is the moderate-to-liberal wing of American Baptist Christianity, tracing its organizational roots to the Triennial Convention formed in 1814 to support the missionary work of Adoniram Judson in Burma. ' +
      'In 1845 the Southern Baptist Convention split away over slavery, leaving the northern body to continue as the American Baptist Convention (renamed ABCUSA in 1972). ' +
      'Unlike the Southern Baptist Convention, ABCUSA affirms women\'s ordination, allows congregational autonomy on LGBTQ+ issues, and is a member of the National Council of Churches. ' +
      'It is notably decentralized — each congregation holds significant autonomy to reach its own positions on contested questions.',
    schism: {
      from: 'Triennial Convention (General Missionary Convention)',
      year: '1845',
      reason: 'Southern Baptist churches formed the Southern Baptist Convention after the Triennial Convention refused to appoint a slaveholder as a missionary. The northern churches continued as the American Baptist Mission Union and later the American Baptist Convention.',
    },
    confessions: [
      {
        name: 'No Binding Confession',
        year: '—',
        description: 'ABCUSA upholds the historic Baptist principle of local church autonomy and does not impose a creedal standard; congregations adopt their own doctrinal statements.',
      },
      {
        name: 'An Explication of the Covenant (various versions)',
        year: 'Various',
        description: 'Churches often use locally written covenants and confessions; the New Hampshire Confession (1833) has historically influenced ABCUSA congregations.',
      },
    ],
    distinctives: [
      'Believer\'s baptism by immersion',
      'Congregational polity with strong local church autonomy',
      'Moderate-to-liberal theological range',
      'Women\'s ordination affirmed nationally',
      'LGBTQ+ inclusion varies by congregation',
      'Member of the Baptist World Alliance and National Council of Churches',
    ],
    aliases: [
      'American Baptist Churches USA',
      'American Baptist',
      'ABCUSA',
      'ABC-USA',
    ],
  },

  // ── African Methodist Episcopal ───────────────────────────────────────────────
  {
    id: 'ame',
    name: 'African Methodist Episcopal Church',
    shortName: 'AME',
    tradition: 'Methodist',
    traditionColor: T.methodist,
    founded: '1816, Philadelphia, Pennsylvania',
    founders: [
      'Richard Allen (1760–1831) — first bishop',
      'Absalom Jones (1746–1818)',
    ],
    overview:
      'The African Methodist Episcopal Church is the oldest independent Protestant denomination founded by African Americans, established in 1816 at Bethel Church in Philadelphia. ' +
      'Its origins trace to 1787, when Richard Allen and Absalom Jones walked out of St. George\'s Methodist Episcopal Church in protest after white ushers physically removed them from seats they had occupied — reserved, without their knowledge, for white congregants. ' +
      'Allen founded Bethel Church, won a landmark court case in 1816 securing Bethel\'s independence, and convened the first AME General Conference that year. ' +
      'The AME Church has been a central institution of African American spiritual, intellectual, and civic life — founding schools and colleges (including Wilberforce University, 1856) and playing a decisive role in abolitionism, Reconstruction, and the Civil Rights Movement.',
    schism: {
      from: 'Methodist Episcopal Church',
      year: '1816',
      reason: 'Racial segregation within the Methodist Episcopal Church — segregated seating, denial of ordination to Black men, and the refusal to grant Black congregations self-governance — led Richard Allen and his congregation to establish an independent denomination.',
    },
    confessions: [
      {
        name: '25 Articles of Religion',
        year: '1784 (adopted from John Wesley)',
        description: 'The doctrinal standard shared by all Methodist bodies, adapted by John Wesley from the Anglican 39 Articles. Covers the Trinity, Christology, Scripture, the sacraments, and salvation.',
      },
      {
        name: 'AME Church Discipline',
        year: '1817 (updated periodically)',
        description: 'The governing document of the AME Church, including doctrinal statements, polity, and social principles.',
      },
    ],
    distinctives: [
      'Episcopally governed — led by bishops in a connectional structure',
      'Wesleyan-Arminian theology: free grace, prevenient grace, sanctification',
      'Historically African American institutional identity and leadership',
      'Strong social gospel tradition: abolitionism, civil rights, community development',
      'Women\'s ordination — women have been ordained as elders since 1948, bishops since 2000',
      'Emphasis on education: AME-affiliated HBCUs include Wilberforce, Morris Brown, Allen University',
    ],
    aliases: ['African Methodist Episcopal', 'AME', 'A.M.E.'],
  },
];

// ── Lookup ────────────────────────────────────────────────────────────────────

/**
 * Find denomination data by matching against the denomination strings
 * stored on Church objects (denomination or denominationShort).
 */
export function findDenomination(denominationStr: string): DenominationData | null {
  if (!denominationStr) return null;
  const lower = denominationStr.toLowerCase();
  return (
    DENOMINATIONS.find((d) =>
      d.aliases.some((a) => a.toLowerCase() === lower)
    ) ||
    DENOMINATIONS.find((d) =>
      d.aliases.some((a) => lower.includes(a.toLowerCase()) || a.toLowerCase().includes(lower))
    ) ||
    null
  );
}

export default DENOMINATIONS;
