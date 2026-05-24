import 'dotenv/config';
import pool from '../db/client';

// ── Tradition families ────────────────────────────────────────────────────────

const TRADITION_FAMILIES = [
  { name: 'Catholic',                     color: '#8b1a2f', description: 'The Roman Catholic and Eastern Catholic churches, tracing apostolic succession to St. Peter.' },
  { name: 'Anglican',                      color: '#4a2a6a', description: 'Churches in the Anglican Communion and Continuing Anglican movement, rooted in the Church of England.' },
  { name: 'Reformed / Presbyterian',       color: '#1a3a5c', description: 'Churches shaped by John Calvin\'s theology and Presbyterian polity.' },
  { name: 'Pentecostal / Charismatic',     color: '#7a3a0a', description: 'Spirit-empowerment traditions emphasizing the gifts of the Holy Spirit, tongues, and healing.' },
  { name: 'Non-denominational Evangelical', color: '#2a2a2a', description: 'Independent evangelical churches outside formal denominational structures.' },
  { name: 'Restorationist',                color: '#2a3a4a', description: 'Churches seeking to restore New Testament Christianity, rooted in the American Restoration Movement.' },
  { name: 'Mainline Protestant',           color: '#2a3a2a', description: 'Historic mainline denominations with ecumenical ties and progressive theological trajectories.' },
  { name: 'Quaker',                        color: '#3a4a2a', description: 'The Religious Society of Friends tradition, emphasizing the Inner Light and direct experience of God.' },
  { name: 'Baptist',                       color: '#3a2a1a', description: 'Churches affirming believer\'s baptism by immersion, congregational polity, and soul liberty.' },
  { name: 'Methodist',                     color: '#1a4a4a', description: 'Churches in the Wesleyan-Methodist tradition, emphasizing prevenient grace and entire sanctification.' },
];

// ── Denomination seed data ────────────────────────────────────────────────────

const DENOMINATIONS = [
  {
    slug: 'roman-catholic',
    name: 'Roman Catholic Church',
    tradition_family: 'Catholic',
    founded: '1st century AD',
    founders: ['Jesus Christ (apostolic foundation)', 'Apostle Peter — first Bishop of Rome'],
    membership: '~1.34 billion worldwide',
    overview: 'The Roman Catholic Church is the world\'s largest Christian body, tracing its institutional origin to the Apostle Peter and the unbroken line of popes from the first century to the present. Catholic doctrine holds that Scripture and Sacred Tradition together form the single deposit of divine revelation, both interpreted authoritatively by the Church\'s Magisterium under the Pope. The Church\'s sacramental system — seven sacraments through which grace is conveyed — lies at the heart of Catholic worship. The Second Vatican Council (1962–65) modernized the liturgy, affirmed religious liberty, and opened ecumenical dialogue.',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [
      'Eastern Orthodox (Great Schism, 1054) — dispute over papal primacy and the Filioque addition to the Nicene Creed',
      'Protestant Reformation (1517) — Martin Luther\'s challenge to indulgences and papal authority; led to Lutheran, Reformed, and Anglican churches',
      'Anglican Church (1534) — Henry VIII\'s break with Rome over his divorce from Catherine of Aragon',
    ],
    core_tenets: [
      { heading: 'Papal Authority', body: 'The Pope is the visible head of the Church; when speaking ex cathedra he is preserved from error (papal infallibility, defined 1870)' },
      { heading: 'Scripture & Tradition', body: 'Scripture and Sacred Tradition are equally authoritative sources of divine revelation, entrusted to the Magisterium for interpretation' },
      { heading: 'Seven Sacraments', body: 'Salvation is mediated through the Church and its seven sacraments — Baptism, Eucharist, Confirmation, Reconciliation, Anointing of the Sick, Holy Orders, and Matrimony' },
      { heading: 'Transubstantiation', body: 'At Mass the bread and wine truly become the Body and Blood of Christ — the "source and summit" of Christian life' },
      { heading: 'Justification', body: 'Justification involves both God\'s forgiveness and the interior renewal of the believer — a cooperative process of grace and human response' },
      { heading: 'Marian Doctrines', body: 'Mary is Theotokos (God-bearer), ever-virgin, conceived without original sin (Immaculate Conception), and assumed bodily into heaven' },
      { heading: 'One True Church', body: 'The Church is one, holy, catholic, and apostolic — subsisting fully in the Roman Catholic Church' },
      { heading: 'Purgatory', body: 'The faithful who die in God\'s grace but imperfectly purified undergo purification before entering heaven; the living can aid them through prayer and Mass' },
    ],
    communion_term: 'Closed Communion',
    communion_access: 'Baptized Catholics in a state of grace',
    baptism_view: 'Sacramental — baptism regenerates and initiates; infant baptism is the norm',
    polity: 'Episcopal (hierarchical, with the Pope at the head)',
    worship_style: 'Liturgical — the Mass follows a fixed rite; Ordinary Form (Novus Ordo) and Extraordinary Form (Traditional Latin Mass)',
  },

  {
    slug: 'episcopal',
    name: 'The Episcopal Church',
    tradition_family: 'Anglican',
    founded: '1789 (Anglican roots: 1534)',
    founders: ['William White — first Presiding Bishop', 'Samuel Seabury — first consecrated American bishop (1784)'],
    membership: '~1.6 million US members',
    overview: 'Anglicanism began when Henry VIII broke from Rome in 1534, but its theological character was shaped by Thomas Cranmer, who produced the Book of Common Prayer and steered the Church of England toward Protestant doctrine while retaining Catholic liturgy and episcopal order. After American independence the church reorganized and adopted the name "Episcopal." The Anglican tradition occupies a "via media" — maintaining apostolic succession from the Catholic tradition while affirming justification by faith and the supreme authority of Scripture from the Protestant tradition.',
    schism_from: 'Roman Catholic Church (via Church of England)',
    schism_year: '1534',
    schism_reason: 'King Henry VIII sought an annulment; Pope Clement VII refused. Parliament passed the Act of Supremacy (1534), making the English monarch Supreme Head of the Church of England.',
    notable_schisms: [
      'Anglican Church in North America / ACNA (2009) — conservative congregations left over LGBTQ+ ordination and same-sex blessings',
      'Reformed Episcopal Church (1873) — evangelical Episcopalians left over High Church ritualism',
    ],
    core_tenets: [
      { heading: 'Three-Legged Stool', body: 'Scripture is the supreme rule of faith; Tradition and Reason serve as aids — the framework associated with Richard Hooker' },
      { heading: 'Historic Creeds', body: 'The Apostles\' and Nicene Creeds define the boundaries of Christian faith; all baptized persons assenting to them are members of the one Church' },
      { heading: 'Two Sacraments', body: 'Holy Baptism (full initiation into the Body of Christ) and Holy Eucharist (Christ truly present under the forms of bread and wine)' },
      { heading: 'Apostolic Succession', body: 'Bishops stand in an unbroken line of laying-on-of-hands from the apostles, guaranteeing the validity of orders and sacraments' },
      { heading: 'Via Media', body: 'Neither Roman Catholic nor continental Protestant — a distinctly Anglican synthesis valuing both Word and Sacrament, Scripture and Tradition' },
      { heading: 'Full Inclusion', body: 'The Episcopal Church affirms LGBTQ+ ordination (since 2003) and same-sex marriage (since 2015)' },
    ],
    communion_term: 'Open to Baptized Christians',
    communion_access: 'All baptized Christians are welcome at the table',
    baptism_view: 'Sacramental — baptism fully initiates into the Body of Christ; infants are baptized',
    polity: 'Episcopal (bishops, priests, deacons in apostolic succession; governed by General Convention)',
    worship_style: 'Liturgical — Book of Common Prayer (1979) with Rite I (traditional) and Rite II (contemporary)',
  },

  {
    slug: 'anglican-catholic',
    name: 'Anglican Catholic Church',
    tradition_family: 'Anglican',
    founded: '1977',
    founders: ['Bishops consecrated at the Denver Consecration: Albert Chambers, Mark Pae, Francisco Pagtakhan'],
    membership: 'Small — several thousand US members across multiple jurisdictions',
    overview: 'The Anglican Catholic Church is one of the principal "Continuing Anglican" bodies that emerged from the 1977 Congress of St. Louis, when approximately 1,700–2,000 clergy and laity departed from the Episcopal Church in response to the 1976 approval of women\'s ordination to the priesthood. The Congress produced the Affirmation of St. Louis, affirming traditional Anglican doctrine and rejecting theological liberalism. Continuing Anglicans preserve the 1928 Book of Common Prayer and the traditional three-fold ministry with ordination reserved to men.',
    schism_from: 'The Episcopal Church (ECUSA)',
    schism_year: '1977',
    schism_reason: 'The 1976 General Convention approved the ordination of women to the priesthood, which traditionalists viewed as a departure from apostolic order. The Congress of St. Louis produced the Affirmation of St. Louis and consecrated new bishops for a continuing traditional jurisdiction.',
    notable_schisms: [],
    core_tenets: [
      { heading: '1928 Prayer Book', body: 'The 1928 Book of Common Prayer as the standard of liturgy and doctrine — the 1979 revision is rejected as theologically compromised' },
      { heading: 'Male-Only Orders', body: 'Apostolic succession requires male bishops; women\'s ordination is considered invalid and a break with universal Christian tradition' },
      { heading: 'Classical Anglicanism', body: 'Classical Anglican doctrine as expressed in the 39 Articles and the Affirmation of St. Louis' },
      { heading: 'Two Sacraments', body: 'Baptism and Holy Eucharist with Christ truly present in the Eucharist' },
    ],
    communion_term: 'Open to Baptized Christians',
    communion_access: 'All baptized Christians are welcome',
    baptism_view: 'Sacramental — follows the 1928 BCP baptismal rite; infant baptism is practiced',
    polity: 'Episcopal (bishops in apostolic succession; independent jurisdiction)',
    worship_style: 'Liturgical — 1928 Book of Common Prayer, traditional Elizabethan-style language',
  },

  {
    slug: 'pcusa',
    name: 'Presbyterian Church (USA)',
    tradition_family: 'Reformed / Presbyterian',
    founded: '1983 (reunion); American Presbyterianism from 1706',
    founders: [
      'John Calvin (1509–1564) — theological founder of the Reformed tradition',
      'John Knox (c. 1514–1572) — founder of the Church of Scotland',
      'Francis Makemie (1658–1708) — organized first American presbytery, Philadelphia 1706',
    ],
    membership: '~1.1 million US members',
    overview: 'The Presbyterian Church (USA) is the largest Presbyterian denomination in the United States, formed by the 1983 reunion of the northern UPCUSA and the southern PCUS — bodies divided since 1861 over slavery. Its theological lineage runs through John Calvin\'s Geneva, emphasizing God\'s absolute sovereignty, double predestination, and covenant theology. The PCUSA\'s Book of Confessions is unique in binding officers to a diverse range of confessional documents spanning four centuries.',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [
      'Presbyterian Church in America / PCA (1973) — conservatives left the southern PCUS over theological liberalism',
      'Evangelical Presbyterian Church / EPC (1981) — left PCUSA over liberalism',
      'ECO: A Covenant Order of Evangelical Presbyterians (2012) — departed after PCUSA approved LGBTQ+ ordination in 2011',
    ],
    core_tenets: [
      { heading: 'Sola Scriptura', body: 'Scripture alone is the supreme rule of faith, interpreted within the Church through its historic confessions' },
      { heading: "God's Sovereignty", body: "God decreed from eternity who would be saved — not based on foreseen faith but solely on God's free choice (election)" },
      { heading: 'Total Depravity', body: 'The Fall corrupted every faculty of human nature; no one seeks God apart from His regenerating grace' },
      { heading: 'Justification by Faith', body: 'God declares sinners righteous on the basis of Christ\'s righteousness credited to them — not on the basis of their own works' },
      { heading: 'Covenant Theology', body: 'God governs all history through covenants — the Covenant of Works with Adam and the Covenant of Grace fulfilled in Christ' },
      { heading: 'Presbyterian Polity', body: 'Governed by elected ruling elders and teaching elders in a hierarchy of session, presbytery, synod, and General Assembly' },
      { heading: 'Full Inclusion', body: 'Women\'s ordination since 1956; LGBTQ+ ordination since 2011; same-sex marriage permitted since 2014' },
    ],
    communion_term: 'Fenced Table',
    communion_access: 'All who profess faith in Jesus Christ as Lord and Savior',
    baptism_view: 'Sacramental sign of the covenant — infants of believers are baptized as covenant members',
    polity: 'Presbyterian (representative hierarchy of session, presbytery, synod, General Assembly)',
    worship_style: 'Reformed liturgy — Word-centered, with Scripture reading, preaching, prayer, and sacraments',
  },

  {
    slug: 'pca',
    name: 'Presbyterian Church in America',
    tradition_family: 'Reformed / Presbyterian',
    founded: '1973, Birmingham, Alabama',
    founders: [
      'Morton Smith (first Stated Clerk)',
      'G. Aiken Taylor (editor of Presbyterian Journal)',
    ],
    membership: '~400,000 US members in ~1,900 churches',
    overview: 'The Presbyterian Church in America was formed in 1973 when approximately 260 conservative congregations departed the southern Presbyterian Church in the United States under the slogan "Continuing Church." The PCA maintains strict subscription to the Westminster Standards, complementarian polity (only men may serve as elders), and biblical inerrancy. It has been a major force in American urban church planting, particularly through Tim Keller and Redeemer Presbyterian Church in Manhattan.',
    schism_from: 'Presbyterian Church in the United States (PCUS — the southern church)',
    schism_year: '1973',
    schism_reason: 'Conservative PCUS ministers objected to perceived drift from the Westminster Standards, participation in liberal ecumenical councils, and advocacy for women\'s ordination.',
    notable_schisms: [],
    core_tenets: [
      { heading: 'Westminster Standards', body: 'Strict subscription to the Westminster Confession and Catechisms as containing the system of doctrine taught in Scripture' },
      { heading: 'Biblical Inerrancy', body: 'The original manuscripts of Scripture are without error in all that they affirm — including history and science as well as theology' },
      { heading: 'TULIP', body: 'Total Depravity, Unconditional Election, Limited Atonement, Irresistible Grace, Perseverance of the Saints' },
      { heading: 'Complementarianism', body: 'The office of ruling elder and teaching elder (pastor) is restricted to qualified men' },
      { heading: 'Covenant Theology', body: 'The unity of Scripture found in the progressive unfolding of God\'s covenant of grace fulfilled in Christ' },
      { heading: 'Infant Baptism', body: 'Baptism is the covenant sign for children of believers, corresponding to Old Testament circumcision' },
    ],
    communion_term: 'Fenced Table',
    communion_access: 'Those who profess faith in Christ and are members of an evangelical church in good standing',
    baptism_view: 'Covenant sign — infants of believers are baptized; only one baptism recognized',
    polity: 'Presbyterian (representative; complementarian — male elders only)',
    worship_style: 'Reformed — expository preaching, psalms and hymns, sacraments; regulative principle of worship',
  },

  {
    slug: 'eco-presbyterian',
    name: 'ECO: A Covenant Order of Evangelical Presbyterians',
    tradition_family: 'Reformed / Presbyterian',
    founded: '2012',
    founders: ['John Crosby (founding moderator)', 'Formed by departing PCUSA congregations and pastors'],
    membership: '~200+ congregations, primarily large formerly-PCUSA churches',
    overview: 'ECO was formed in 2012 as an evangelical alternative to the Presbyterian Church (USA), after the PCUSA opened ordination to sexually active gay and lesbian persons. ECO gives more autonomy to local congregations than the PCUSA model while preserving connectional accountability through covenantal relationships. Many of ECO\'s congregations are large, influential evangelical churches.',
    schism_from: 'Presbyterian Church (USA)',
    schism_year: '2012',
    schism_reason: 'The PCUSA 2011 General Assembly removed the "fidelity and chastity" requirement for ordination, effectively opening ordination to sexually active gay and lesbian persons.',
    notable_schisms: [],
    core_tenets: [
      { heading: 'Scripture', body: 'The authority and sufficiency of Scripture as the inspired Word of God for faith and practice' },
      { heading: 'Reformed Doctrine', body: 'The doctrines of grace in the Reformed tradition, as summarized in the Westminster Confession of Faith' },
      { heading: 'Covenantal Ecclesiology', body: 'The local congregation is embedded in a web of mutual accountability and support with other congregations' },
      { heading: 'Traditional Sexual Ethics', body: 'Marriage is the covenantal union of one man and one woman; ordination requires fidelity to these standards' },
      { heading: 'Generous Orthodoxy', body: 'Theologically serious without being contentious on secondary matters; allows flexibility on women\'s ordination' },
    ],
    communion_term: 'Fenced Table',
    communion_access: 'All who trust in Jesus Christ as Lord and Savior',
    baptism_view: 'Covenant sign — infants of believers are baptized; follows Westminster Standards',
    polity: 'Presbyterian (modified — greater local church autonomy than PCUSA)',
    worship_style: 'Contemporary evangelical — Word-centered with modern music and accessible preaching',
  },

  {
    slug: 'assemblies-of-god',
    name: 'Assemblies of God',
    tradition_family: 'Pentecostal / Charismatic',
    founded: 'April 2–12, 1914 — Hot Springs, Arkansas',
    founders: [
      'Eudorus N. Bell (first general superintendent)',
      'Howard Goss',
      'William J. Seymour (spiritual progenitor via Azusa Street Revival, 1906)',
    ],
    membership: '~69 million worldwide; ~3.3 million US',
    overview: 'The Assemblies of God is the world\'s largest Pentecostal denomination, tracing its spiritual origins to the Azusa Street Revival of 1906 — a multi-year outpouring of the Holy Spirit at a former livery stable on Azusa Street in Los Angeles, led by William J. Seymour. The revival\'s hallmark — speaking in tongues as the initial physical evidence of being "baptized in the Holy Spirit" — spread rapidly across racial lines, sparking the worldwide Pentecostal movement.',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [],
    core_tenets: [
      { heading: 'Salvation', body: 'Jesus Christ\'s atoning death and bodily resurrection are the sole basis for forgiveness; anyone who repents and trusts Christ is born again' },
      { heading: 'Spirit Baptism', body: 'A definite experience subsequent to conversion in which the believer is empowered for witness, with speaking in tongues as the initial physical evidence (Acts 2:4)' },
      { heading: 'Divine Healing', body: 'Physical healing is provided in the atonement of Christ; God heals today in answer to prayer and anointing with oil' },
      { heading: 'Arminian Soteriology', body: "God's saving grace is not irresistible — humans genuinely choose to accept or reject Christ; genuine believers can fall away" },
      { heading: 'Biblical Authority', body: 'The Bible is the inspired, infallible, authoritative Word of God — the all-sufficient rule for faith and practice' },
      { heading: 'Premillennialism', body: 'The Second Coming is personal, premillennial, and imminent; believers will be caught up at the Rapture before the Great Tribulation' },
    ],
    communion_term: 'Open Communion',
    communion_access: 'All who have received Jesus Christ as personal Savior',
    baptism_view: "Ordinance — believer's baptism by immersion following conversion; a public declaration of faith",
    polity: 'Cooperative fellowship (churches are autonomous but voluntarily affiliated with the AG)',
    worship_style: 'Contemporary Pentecostal — energetic praise, congregational singing, prayer for healing, expectation of the Spirit\'s movement',
  },

  {
    slug: 'calvary-chapel',
    name: 'Calvary Chapel',
    tradition_family: 'Non-denominational Evangelical',
    founded: '1965, Costa Mesa, California',
    founders: ['Chuck Smith (1927–2013)'],
    membership: '~1,500 affiliated churches worldwide',
    overview: 'Calvary Chapel began in 1965 when Chuck Smith took over a struggling congregation of 25 in Costa Mesa. In the late 1960s Smith embraced the hippie counterculture, teaching the Bible in plain language and baptizing thousands in the Pacific Ocean. Calvary Chapel is theologically unique in occupying a "middle ground" on the Holy Spirit — affirming that tongues and healing continue while rejecting the Pentecostal teaching that tongues are required evidence of Spirit baptism.',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [
      'Vineyard USA (1982–83) — John Wimber\'s focus on signs and wonders conflicted with Chuck Smith\'s more cautious theology; Wimber\'s congregations formed the Association of Vineyard Churches',
    ],
    core_tenets: [
      { heading: 'Expository Teaching', body: 'Verse-by-verse, book-by-book preaching through entire books of the Bible is the primary model for all teaching' },
      { heading: 'Word & Spirit Balance', body: 'Spiritual gifts (including tongues and healing) continue today, but tongues are not required evidence of Spirit baptism' },
      { heading: 'Biblical Inerrancy', body: 'The Bible is the inspired, inerrant Word of God — the final authority for Christian life and doctrine' },
      { heading: 'Premillennialism', body: 'Pre-tribulational, pre-millennial eschatology — Christ will rapture the Church before a literal seven-year Great Tribulation' },
      { heading: 'Pastor-Led Governance', body: 'Decentralized — no bishops or denominational authority; each senior pastor leads under God' },
    ],
    communion_term: 'Open Communion',
    communion_access: 'All who believe in and have received Jesus Christ',
    baptism_view: "Ordinance — believer's baptism by immersion; water baptism is a public declaration after conversion",
    polity: 'Congregational (pastor-led; no denominational authority over local churches)',
    worship_style: 'Contemporary — contemporary Christian music (Calvary birthed Maranatha! Music), expository preaching, casual setting',
  },

  {
    slug: 'nondenominational-evangelical',
    name: 'Non-denominational Evangelical',
    tradition_family: 'Non-denominational Evangelical',
    founded: 'Emerged prominently in the mid-20th century',
    founders: [
      'Billy Graham (1918–2018) — mass evangelism, trans-denominational evangelical coalition',
      'Bill Hybels — Willow Creek Community Church (1975), Church Growth movement',
      'Rick Warren — Saddleback Church (1980), Purpose Driven model',
    ],
    membership: 'Largest growing segment of American Christianity — tens of millions',
    overview: 'Non-denominational evangelical churches are independent congregations affirming Protestant evangelicalism — the final authority of Scripture, personal conversion, Christ\'s substitutionary atonement, and the obligation to evangelize — while rejecting formal denominational affiliation. The Church Growth movement of the 1970s–90s made the megachurch with contemporary worship, professional programming, and seeker sensitivity the dominant model.',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [],
    core_tenets: [
      { heading: 'Biblical Authority', body: 'The Bible is the inspired, authoritative Word of God — the final rule for faith and practice; most affirm inerrancy or infallibility' },
      { heading: 'Personal Conversion', body: 'Every person must individually repent and place saving faith in Jesus Christ\'s atoning death and bodily resurrection to be born again' },
      { heading: 'Sola Fide', body: 'Salvation is by grace alone through faith alone in Christ alone — not earned by works, sacraments, or church membership' },
      { heading: 'Great Commission', body: 'Making disciples of all nations through evangelism, baptism, and teaching is the Church\'s primary task' },
      { heading: 'Theological Diversity', body: 'Ranges from Reformed to Arminian; charismatic expression varies widely — some cessationist, others fully charismatic' },
    ],
    communion_term: 'Open Communion',
    communion_access: 'All who have trusted in Jesus Christ as Lord and Savior',
    baptism_view: "Ordinance — believer's baptism by immersion after conversion, required for church membership at most non-denom churches",
    polity: 'Congregational / elder-led (varies widely; most are staff-led megachurches or elder-led congregations)',
    worship_style: 'Contemporary — modern music, casual atmosphere, accessible expository or topical preaching',
  },

  {
    slug: 'restoration-movement',
    name: 'Christian Church (Restoration Movement)',
    tradition_family: 'Restorationist',
    founded: 'c. 1804–1832, American frontier',
    founders: [
      'Barton W. Stone (1772–1844) — Springfield Presbytery, Kentucky',
      'Thomas Campbell (1763–1854) — Declaration and Address, 1809',
      'Alexander Campbell (1788–1866) — Bethany, Virginia',
    ],
    membership: '~3 million US (all streams combined)',
    overview: 'The Restoration Movement began on the American frontier when Barton W. Stone and the Campbells called Christians to abandon human creeds and restore the New Testament pattern of the Church. The movement eventually fractured into three streams: Churches of Christ (no instruments, no missionary societies), Christian Churches/Churches of Christ (independent evangelical, uses instruments), and Disciples of Christ (mainline, ecumenical).',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [
      'Churches of Christ (c. 1906 formal split) — opposed instrumental music in worship and missionary societies as unscriptural',
      'Disciples of Christ (1968 restructure) — moved toward mainline ecumenism and connectionalism',
    ],
    core_tenets: [
      { heading: 'No Creed but Christ', body: '"No creed but Christ, no book but the Bible" — anti-creedalism and primitivism as the basis for Christian unity' },
      { heading: 'Restorationism', body: 'The New Testament church is the pattern all Christians should follow; accumulated traditions are rejected' },
      { heading: 'Baptism for Remission', body: 'Baptism by immersion of a believing, repentant adult is for the remission of sins — not merely a symbol after salvation' },
      { heading: 'Weekly Communion', body: 'The Lord\'s Supper is observed every Sunday as the centerpiece of worship — a memorial to Christ\'s death' },
      { heading: 'Congregational Polity', body: 'Each local church is self-governing under Christ with no denominational authority; churches cooperate voluntarily' },
    ],
    communion_term: 'Open Table',
    communion_access: 'All baptized believers are welcome; the Table is central and observed weekly',
    baptism_view: "Baptism by immersion for the remission of sins — believers' baptism required; understood as an act of obedient faith, not a work",
    polity: 'Congregational (each church is autonomous; no hierarchy or denominational authority)',
    worship_style: 'Contemporary evangelical — contemporary music, expository preaching, weekly communion',
  },

  {
    slug: 'ucc-disciples',
    name: 'United Church of Christ / Disciples of Christ',
    tradition_family: 'Mainline Protestant',
    founded: 'UCC: 1957 | Disciples: organized 1832',
    founders: [
      'UCC: merger of Congregational Christian Churches and Evangelical and Reformed Church',
      'Disciples: Barton W. Stone and Alexander Campbell',
    ],
    membership: 'UCC: ~780,000 | Disciples: ~370,000',
    overview: 'The United Church of Christ was formed in 1957 by the union of the Congregational Christian Churches (heirs of New England Puritanism) and the Evangelical and Reformed Church. Both bodies are theologically progressive: they ordain women and openly LGBTQ+ persons, support social justice advocacy, and take a non-creedal approach — "no creed but Christ" — that allows wide theological diversity.',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [],
    core_tenets: [
      { heading: 'God Is Still Speaking', body: 'Revelation is ongoing; the Church must continue to discern God\'s call rather than freezing theology at any historical moment' },
      { heading: 'No Binding Creed', body: '"The UCC acknowledges as its sole Head, Jesus Christ." No confessional test is imposed; theological diversity is welcomed' },
      { heading: 'Full Inclusion', body: 'Women, LGBTQ+ persons, and all regardless of background are fully welcome in leadership; the UCC ordained its first openly gay minister in 1972' },
      { heading: 'Social Gospel', body: 'The gospel demands engagement with systemic injustice — civil rights, economic justice, environmental stewardship, and anti-war causes' },
      { heading: 'Congregational Polity', body: 'Each local church is autonomous; no bishop or synod can impose decisions on a congregation' },
    ],
    communion_term: 'Open Communion',
    communion_access: 'All are welcome at the table — no restrictions on participation',
    baptism_view: 'Varies by congregation — infant baptism or believer\'s baptism; understood as sacrament or ordinance depending on tradition',
    polity: 'Congregational (fully autonomous local churches; connectionnal associations for cooperation)',
    worship_style: 'Varies widely — from traditional liturgical to contemporary; strong emphasis on social justice themes',
  },

  {
    slug: 'evangelical-friends',
    name: 'Evangelical Friends Church',
    tradition_family: 'Quaker',
    founded: 'Religious Society of Friends: 1650s, England. Evangelical Friends: mid-1800s',
    founders: [
      'George Fox (1624–1691) — founder of the Religious Society of Friends',
      'Margaret Fell (1614–1702) — "Mother of Quakerism," organizer of early Friends',
    ],
    membership: '~150,000 US; ~400,000 worldwide',
    overview: 'George Fox experienced a direct encounter with Christ in 1647 and began preaching that every person could have immediate, unmediated access to God through the "Inner Light." American Quakerism fractured in the 1820s–1830s between liberal Hicksites and evangelical Orthodox Friends. The evangelical branch increasingly adopted pastoral ministry, congregational singing, and programmed worship — the "Friends Church" model.',
    schism_from: 'Orthodox Quakers (broader Friends tradition)',
    schism_year: '1827',
    schism_reason: 'The Hicksite Separation divided American Quakers: Elias Hicks emphasized the Inner Light above Scripture and doctrine, while Orthodox Friends insisted on evangelical Protestant doctrine. The evangelical branch further evolved through the 19th century, adopting pastoral ministry and hymnody.',
    notable_schisms: [],
    core_tenets: [
      { heading: 'Inner Light', body: 'Christ is present within every human being; evangelical Friends interpret this as the Holy Spirit illuminating Scripture' },
      { heading: 'Evangelical Orthodoxy', body: 'Full authority of Scripture; Christ\'s atoning death and bodily resurrection; justification by faith; the new birth' },
      { heading: 'No Required Sacraments', body: 'Water baptism and the Lord\'s Supper are understood spiritually — all of life is sacramental; outward rites are not necessary means of grace' },
      { heading: 'Peace Testimony', body: 'Friends have historically been pacifists; evangelical Friends hold this as a personal conviction rather than a binding denominational requirement' },
      { heading: 'Priesthood of All Believers', body: 'Historically no ordained clergy; evangelical Friends now have pastors but emphasize the gifts of all members' },
    ],
    communion_term: 'No Sacraments Practiced',
    communion_access: 'No outward sacraments observed — all of life is the Lord\'s Supper; communion with Christ is inward and spiritual',
    baptism_view: 'No water baptism practiced — Spirit baptism is inward; water is not necessary for the work of grace',
    polity: 'Congregational (Monthly Meeting, Quarterly Meeting, Yearly Meeting; consensus-based decision-making)',
    worship_style: 'Programmed evangelical — pastoral preaching, contemporary music, congregational prayer; some retain periods of open waiting worship',
  },

  {
    slug: 'baptist',
    name: 'Baptist',
    tradition_family: 'Baptist',
    founded: 'c. 1609, Amsterdam',
    founders: [
      'John Smyth (c. 1570–1612) — first English Baptist, baptized himself and his congregation',
      'Thomas Helwys (c. 1575–1616) — founded the first Baptist church on English soil (Spitalfields, London, 1612)',
    ],
    membership: 'Baptist World Alliance: ~50 million baptized members globally; SBC alone: ~13 million',
    overview: 'Baptist churches trace their origin to English Separatists who fled to Amsterdam. John Smyth concluded from Scripture that infant baptism was without biblical warrant and baptized himself and his congregation in 1609. Thomas Helwys returned to England and wrote the first English argument for complete religious liberty, for which he was imprisoned and died. "Baptist" covers an enormous theological spectrum today, from the conservative Southern Baptist Convention to the progressive American Baptist Churches USA.',
    schism_from: null,
    schism_year: null,
    schism_reason: null,
    notable_schisms: [
      'Southern Baptist Convention (1845) — split from the Triennial Convention over slavery and the appointment of slaveholder missionaries',
      'American Baptist Churches USA (northern continuation after 1845 split)',
    ],
    core_tenets: [
      { heading: "Believer's Baptism", body: 'Only those who have personally confessed faith in Christ should be baptized; infant baptism is rejected as without New Testament warrant' },
      { heading: 'Baptism by Immersion', body: 'The believer\'s full immersion pictures death to the old life and resurrection to new life in Christ (Romans 6:4)' },
      { heading: 'Congregational Polity', body: 'The local church is the highest human authority under Christ; no bishop or convention can impose decisions on a congregation' },
      { heading: 'Soul Competency', body: 'Every individual has the right and responsibility to interpret Scripture and stand before God without priestly mediation' },
      { heading: 'Religious Liberty', body: 'Baptists were among the earliest advocates for separation of church and state; coerced faith is not genuine faith' },
      { heading: 'Sola Scriptura', body: 'Scripture alone is the final authority for faith and practice — no creed, tradition, or church council stands above it' },
    ],
    communion_term: 'Open to Believers',
    communion_access: 'Baptized believers who have professed faith in Christ (some churches close to members only)',
    baptism_view: "Believer's baptism by immersion — the New Testament pattern; a public declaration of faith, not a sacrament conveying grace",
    polity: 'Congregational (each church is fully self-governing; conventions and associations are voluntary)',
    worship_style: 'Varies widely — from traditional hymn-based services to contemporary praise worship; strong emphasis on preaching',
  },

  {
    slug: 'american-baptist',
    name: 'American Baptist Churches USA',
    tradition_family: 'Baptist',
    founded: '1814 as Triennial Convention; current name 1972',
    founders: [
      'Luther Rice (1783–1836) — organizer of the first national Baptist missionary body',
      'Adoniram Judson (1788–1850) — first American foreign missionary (Burma)',
    ],
    membership: '~1.3 million US',
    overview: 'American Baptist Churches USA is the moderate-to-liberal wing of American Baptist Christianity, the organizational continuation of the northern Baptist body after the 1845 split over slavery. ABCUSA affirms local church autonomy so strongly that congregations hold widely varying positions on social issues; it is a member of both the Baptist World Alliance and the National Council of Churches.',
    schism_from: 'Triennial Convention (General Missionary Convention of the Baptist Denomination)',
    schism_year: '1845',
    schism_reason: 'Southern Baptists sought to appoint slaveholder James E. Reeve as a missionary; the Triennial Convention\'s mission boards declined. Southern Baptists formed the Southern Baptist Convention, leaving the northern body to continue without them.',
    notable_schisms: [],
    core_tenets: [
      { heading: 'Biblical Authority', body: 'The Scriptures are the authoritative Word of God for faith and practice — interpreted by each congregation with freedom of conscience' },
      { heading: "Believer's Baptism", body: 'Baptism by immersion of believers as the New Testament pattern' },
      { heading: 'Congregational Polity', body: 'Each church is fully autonomous; ABCUSA provides resources and relationships but cannot impose decisions on congregations' },
      { heading: 'Religious Liberty', body: 'A long Baptist tradition championed since Roger Williams founded Providence, Rhode Island in 1636' },
      { heading: 'Theological Diversity', body: 'Individual congregations hold varying views on LGBTQ+ inclusion; ABCUSA respects local autonomy on contested questions' },
    ],
    communion_term: 'Open to Believers',
    communion_access: 'All who profess faith in Jesus Christ are welcome at the table',
    baptism_view: "Believer's baptism by immersion — the New Testament pattern; not required for salvation but for church membership",
    polity: 'Congregational (autonomous congregations; regional associations and national body for cooperation)',
    worship_style: 'Varied — traditional to contemporary; preaching-centered; strong social justice emphasis in many congregations',
  },

  {
    slug: 'ame',
    name: 'African Methodist Episcopal Church',
    tradition_family: 'Methodist',
    founded: '1816, Philadelphia, Pennsylvania',
    founders: [
      'Richard Allen (1760–1831) — born enslaved, purchased his freedom, became the AME\'s first bishop',
      'Absalom Jones (1746–1818) — co-leader of the walkout from St. George\'s Methodist Church',
    ],
    membership: '~3.5 million members in 7,000+ churches',
    overview: 'The African Methodist Episcopal Church is the oldest independent Protestant denomination founded by African Americans, established in 1816 — forty-five years before the Civil War. Richard Allen, born enslaved in Philadelphia in 1760, purchased his freedom and became a Methodist preacher. He and Absalom Jones walked out of St. George\'s Methodist Church in 1787 when white ushers physically dragged Jones from his knees during prayer. Allen won a landmark Pennsylvania Supreme Court case securing Bethel\'s independence and founded the AME.',
    schism_from: 'Methodist Episcopal Church',
    schism_year: '1816',
    schism_reason: 'Racial segregation within the Methodist Episcopal Church — physically segregated worship, denial of full ordination rights for Black ministers, and refusal to grant Black congregations self-governance.',
    notable_schisms: [],
    core_tenets: [
      { heading: "Wesleyan Grace", body: "God's grace is prevenient (available to all before conversion), justifying (forgiving sin through faith), and sanctifying (progressively making believers holy)" },
      { heading: 'Arminian Soteriology', body: 'Salvation is freely offered to all; God does not predetermine who will be saved; believers can fall from grace' },
      { heading: 'Entire Sanctification', body: 'After justification, believers can experience a "second blessing" purifying the heart from the root of sin — enabling perfect love toward God and neighbor' },
      { heading: 'Social Gospel', body: 'The liberation of the oppressed is integral to the gospel; the AME\'s history is inseparable from the freedom struggle of African Americans' },
      { heading: "Women's Ordination", body: 'Women have been ordained as itinerant elders (full clergy) since 1960; the first female bishop was consecrated in 2000' },
    ],
    communion_term: 'Open Communion',
    communion_access: 'All Christians are welcome at the table',
    baptism_view: 'Sacrament — both infant and believer\'s baptism practiced; sprinking, pouring, or immersion are all valid',
    polity: 'Episcopal (connectional hierarchy of bishops, annual conferences, general conference, and local congregations)',
    worship_style: 'Varies — traditional Black church worship (expressive preaching, gospel music, call-and-response) to contemporary; Spirit-centered',
  },
];

// ── Seed function ─────────────────────────────────────────────────────────────

async function seed() {
  console.log('Seeding tradition families...');

  const familyIdMap = new Map<string, number>();

  for (const tf of TRADITION_FAMILIES) {
    const result = await pool.query(
      `INSERT INTO tradition_families (name, color, description)
       VALUES ($1, $2, $3)
       ON CONFLICT (name) DO UPDATE SET color = EXCLUDED.color, description = EXCLUDED.description
       RETURNING id`,
      [tf.name, tf.color, tf.description]
    );
    familyIdMap.set(tf.name, result.rows[0].id);
    console.log(`  ✓ ${tf.name} (id=${result.rows[0].id})`);
  }

  console.log('\nSeeding denominations...');

  for (const d of DENOMINATIONS) {
    const familyId = familyIdMap.get(d.tradition_family);
    if (!familyId) {
      console.warn(`  ⚠ No family found for: ${d.tradition_family}`);
      continue;
    }

    // Upsert denomination by slug
    await pool.query(
      `INSERT INTO denominations (name, slug, tradition_family_id, founded, founders, membership, overview,
         schism_from, schism_year, schism_reason, notable_schisms, core_tenets,
         communion_term, communion_access, baptism_view, polity, worship_style, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,NOW())
       ON CONFLICT (slug) DO UPDATE SET
         name               = EXCLUDED.name,
         tradition_family_id = EXCLUDED.tradition_family_id,
         founded            = EXCLUDED.founded,
         founders           = EXCLUDED.founders,
         membership         = EXCLUDED.membership,
         overview           = EXCLUDED.overview,
         schism_from        = EXCLUDED.schism_from,
         schism_year        = EXCLUDED.schism_year,
         schism_reason      = EXCLUDED.schism_reason,
         notable_schisms    = EXCLUDED.notable_schisms,
         core_tenets        = EXCLUDED.core_tenets,
         communion_term     = EXCLUDED.communion_term,
         communion_access   = EXCLUDED.communion_access,
         baptism_view       = EXCLUDED.baptism_view,
         polity             = EXCLUDED.polity,
         worship_style      = EXCLUDED.worship_style,
         updated_at         = NOW()`,
      [
        d.name,
        d.slug,
        familyId,
        d.founded,
        d.founders,
        d.membership ?? null,
        d.overview,
        d.schism_from,
        d.schism_year,
        d.schism_reason,
        d.notable_schisms,
        JSON.stringify(d.core_tenets),
        d.communion_term,
        d.communion_access,
        d.baptism_view,
        d.polity,
        d.worship_style,
      ]
    );
    console.log(`  ✓ ${d.name}`);
  }

  console.log('\nDone. Seeded', TRADITION_FAMILIES.length, 'tradition families and', DENOMINATIONS.length, 'denominations.');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
