/**
 * denominations.ts — Deep-research denomination profiles
 *
 * Covers every denomination present in the OC church dataset.
 * Each entry includes: tradition, founders, historical overview,
 * schism context, core tenets (plain-language theology), and
 * confessions/standards with descriptions of their actual content.
 */

export interface Confession {
  name: string;
  year: string;
  /** What the document actually teaches */
  description: string;
  /** ID matching ConfessionDocument.id in mobile/src/data/confessions/index.ts */
  documentId?: string;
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
  tradition: string;
  traditionColor: string;
  founded: string;
  founders: string[];
  membership?: string;
  overview: string;
  schism?: SchismInfo;
  notableSchisms?: string[];
  /** Plain-language statements of what the denomination believes */
  coreTenets: string[];
  confessions: Confession[];
  /** Strings from Church.denomination / Church.denominationShort that map here */
  aliases: string[];
}

// ── Tradition colors ──────────────────────────────────────────────────────────
const T = {
  catholic:    '#8b1a2f',
  reformed:    '#1a3a5c',
  anglican:    '#4a2a6a',
  methodist:   '#1a4a4a',
  baptist:     '#3a2a1a',
  pentecostal: '#7a3a0a',
  nonDenom:    '#2a2a2a',
  quaker:      '#3a4a2a',
  restoration: '#2a3a4a',
  mainline:    '#2a3a2a',
};

const DENOMINATIONS: DenominationData[] = [

  // ── Roman Catholic ──────────────────────────────────────────────────────────
  {
    id: 'roman-catholic',
    name: 'Roman Catholic Church',
    shortName: 'Roman Catholic',
    tradition: 'Catholic',
    traditionColor: T.catholic,
    founded: '1st century AD',
    founders: ['Jesus Christ (apostolic foundation)', 'Apostle Peter — first Bishop of Rome'],
    membership: '~1.34 billion worldwide',
    overview:
      'The Roman Catholic Church is the world\'s largest Christian body, tracing its institutional origin to the Apostle Peter and the unbroken line of popes from the first century to the present. ' +
      'Catholic doctrine holds that Scripture and Sacred Tradition together form the single deposit of divine revelation, both interpreted authoritatively by the Church\'s Magisterium (teaching office) under the Pope. ' +
      'The Church\'s sacramental system — seven sacraments through which grace is conveyed — lies at the heart of Catholic worship and spirituality. ' +
      'The 16th-century Protestant Reformation challenged Catholic authority, spurring the Council of Trent (1545–1563), which defined Catholic doctrine sharply against Protestant objections and launched the Counter-Reformation. ' +
      'The Second Vatican Council (1962–65) modernized the liturgy, affirmed religious liberty, and opened ecumenical dialogue, while maintaining the Church\'s doctrinal core.',
    notableSchisms: [
      'Eastern Orthodox (Great Schism, 1054) — dispute over papal primacy and the Filioque ("and the Son") addition to the Nicene Creed',
      'Protestant Reformation (1517) — Martin Luther\'s challenge to indulgences and papal authority; led to Lutheran, Reformed, and Anglican churches',
      'Anglican Church (1534) — Henry VIII\'s break with Rome over his divorce from Catherine of Aragon',
    ],
    coreTenets: [
      'The Pope (Bishop of Rome) is the visible head of the Church, possessing supreme authority over faith and morals; when speaking ex cathedra he is preserved from error (papal infallibility, defined 1870)',
      'Scripture and Sacred Tradition are equally authoritative sources of divine revelation, both entrusted to the Church\'s Magisterium for authoritative interpretation',
      'Salvation is mediated through the Church and its seven sacraments — Baptism, Eucharist, Confirmation, Reconciliation, Anointing of the Sick, Holy Orders, and Matrimony',
      'The Eucharist is the "source and summit" of Christian life; at Mass the bread and wine truly become the Body and Blood of Christ (transubstantiation)',
      'Justification involves both God\'s forgiveness and the interior renewal of the believer — a cooperative process of grace and human response over a lifetime',
      'Mary is Theotokos (God-bearer), ever-virgin, was conceived without original sin (Immaculate Conception, 1854), and was assumed bodily into heaven (Assumption, 1950)',
      'The Church is one, holy, catholic, and apostolic — subsisting fully in the Roman Catholic Church while elements of sanctification exist in other Christian communities',
      'Purgatory: the faithful who die in God\'s grace but still imperfectly purified undergo a purification before entering heaven; the living can aid them through prayer and Mass',
    ],
    confessions: [
      {
        name: 'Catechism of the Catholic Church',
        year: '1992',
        description: 'The comprehensive modern statement of Catholic doctrine in four parts: (1) the Creed — what Catholics believe; (2) the Sacraments — how Catholics celebrate; (3) the Commandments — how Catholics live; (4) the Lord\'s Prayer — how Catholics pray. Promulgated by Pope John Paul II as the authoritative reference for all Catholic teaching.',
      },
      {
        name: 'Decrees of the Council of Trent',
        year: '1545–1563',
        description: 'The Council that defined Catholic doctrine against the Protestant Reformation. Key decrees: Scripture and Tradition are equal sources of revelation (against sola scriptura); justification involves both forgiveness and interior renewal (against Luther\'s imputed righteousness alone); all seven sacraments were instituted by Christ and confer grace; the Latin Vulgate is the authoritative biblical text.',
      },
      {
        name: 'First Vatican Council — Pastor Aeternus',
        year: '1870',
        description: 'Defined papal infallibility: when the Pope speaks ex cathedra — formally defining a doctrine of faith or morals for the whole Church — he is preserved from error by the Holy Spirit. Also affirmed papal jurisdiction over the entire Church.',
      },
      {
        name: 'Second Vatican Council — Lumen Gentium & Dei Verbum',
        year: '1964–1965',
        description: 'Lumen Gentium redefined the Church as "the People of God" and described other Christians as partially sharing in the Church. Dei Verbum reaffirmed Scripture and Tradition as co-equal sources of revelation while encouraging deeper biblical scholarship. Together these documents shaped the modern Catholic Church\'s self-understanding and ecumenical posture.',
      },
    ],
    aliases: ['Roman Catholic', 'Catholic', 'Roman Catholic Church', 'Roman Catholic Diocese of Orange'],
  },

  // ── Episcopal ────────────────────────────────────────────────────────────────
  {
    id: 'episcopal',
    name: 'The Episcopal Church',
    shortName: 'Episcopal',
    tradition: 'Anglican',
    traditionColor: T.anglican,
    founded: '1789 (Anglican roots: 1534)',
    founders: ['William White — first Presiding Bishop', 'Samuel Seabury — first consecrated American bishop (1784)'],
    membership: '~1.6 million US members',
    overview:
      'Anglicanism began when Henry VIII broke from Rome in 1534, but its theological character was shaped by Thomas Cranmer, who produced the Book of Common Prayer and steered the Church of England toward a Protestant doctrine while retaining Catholic liturgy and episcopal order. ' +
      'After American independence the church reorganized without royal oversight, adopting a constitution in 1789 and the name "Episcopal" to distinguish itself from the English establishment. ' +
      'The Anglican tradition deliberately occupies a "via media" (middle way) — maintaining apostolic succession and sacramental worship from the Catholic tradition while affirming justification by faith and the supreme authority of Scripture from the Protestant tradition. ' +
      'Richard Hooker\'s (1554–1600) framework of Scripture, Tradition, and Reason as three authorities in dynamic conversation remains foundational. ' +
      'In recent decades the Episcopal Church has moved decisively in a progressive direction, consecrating the first openly gay bishop (Gene Robinson, 2003) and authorizing same-sex marriage (2015), triggering the 2009 formation of the conservative Anglican Church in North America (ACNA).',
    schism: {
      from: 'Roman Catholic Church (via Church of England)',
      year: '1534',
      reason: 'King Henry VIII sought an annulment of his marriage to Catherine of Aragon; Pope Clement VII refused. Parliament passed the Act of Supremacy (1534), making the English monarch Supreme Head of the Church of England. Theological reformation followed under Cranmer.',
    },
    notableSchisms: [
      'Anglican Church in North America / ACNA (2009) — conservative congregations left over LGBTQ+ ordination, same-sex blessings, and the 2003 consecration of openly gay bishop Gene Robinson',
      'Reformed Episcopal Church (1873) — evangelical Episcopalians left over High Church ritualism; joined ACNA in 2009',
    ],
    coreTenets: [
      'Scripture is the supreme rule of faith; Tradition and Reason serve as aids for interpreting it — the "three-legged stool" associated with Richard Hooker',
      'The historic creeds (Apostles\' and Nicene) define the boundaries of Christian faith; all baptized persons who assent to them are members of the one Church',
      'Two sacraments ordained by Christ: Holy Baptism (full initiation into the Body of Christ) and Holy Eucharist (Christ truly present under the forms of bread and wine)',
      'Apostolic succession — bishops stand in an unbroken line of laying-on-of-hands from the apostles, guaranteeing the validity of orders and sacraments',
      'Salvation is by grace through faith; justification is God\'s act of forgiveness, understood in dialogue with Catholic, Lutheran, and Reformed traditions',
      'The via media: neither Roman Catholic nor continental Protestant, but a distinctly Anglican synthesis valuing both Word and Sacrament, Scripture and Tradition',
      'The Episcopal Church affirms the full inclusion of LGBTQ+ persons: ordination to all orders (since 1976 for women, 2003 for gay persons) and blessing/marriage of same-sex couples (2015)',
    ],
    confessions: [
      {
        name: 'Book of Common Prayer (BCP)',
        year: '1549 / revised 1662 / American edition 1979',
        description: 'The liturgical constitution of Anglican worship, first compiled by Thomas Cranmer. Contains the orders for Morning and Evening Prayer, Holy Eucharist, Baptism, Confirmation, Marriage, Burial, and the Psalter. The 1979 American BCP revised the eucharistic theology toward a more Catholic understanding of the Eucharist and added Rite I (traditional) and Rite II (contemporary) orders of service. Anglicans are said to believe what they pray — the BCP is therefore the primary doctrinal document of the tradition.',
      },
      {
        name: '39 Articles of Religion',
        year: '1563 / adopted by American church 1801',
        documentId: 'thirty-nine-articles',
        description: 'The Reformation-era doctrinal formulary of Anglicanism, affirming: Scripture\'s sufficiency for salvation (Article 6); justification by faith alone (Article 11); only two sacraments ordained by Christ — Baptism and the Lord\'s Supper (Article 25); rejection of transubstantiation, purgatory, and the invocation of saints (Articles 22, 28, 31). The American church received them with modifications but they carry less binding weight than in other Anglican provinces.',
      },
      {
        name: 'Chicago-Lambeth Quadrilateral',
        year: '1888',
        description: 'Four conditions Anglicanism proposes as the basis for Christian unity: (1) the Holy Scriptures as the rule of faith; (2) the Apostles\' and Nicene Creeds; (3) two sacraments — Baptism and Eucharist, using Christ\'s words and elements; (4) the historic episcopate (bishops in apostolic succession). Used as the framework for Anglican ecumenical conversations.',
      },
    ],
    aliases: ['Episcopal Church (ECUSA)', 'Episcopal', 'The Episcopal Church', 'Anglican', 'ECUSA'],
  },

  // ── Anglican Catholic Church ─────────────────────────────────────────────────
  {
    id: 'anglican-catholic',
    name: 'Anglican Catholic Church',
    shortName: 'Anglican Catholic',
    tradition: 'Continuing Anglican',
    traditionColor: T.anglican,
    founded: '1977',
    founders: ['Bishops consecrated at the Denver Consecration: Albert Chambers, Mark Pae, Francisco Pagtakhan'],
    membership: 'Small — several thousand US members across multiple jurisdictions',
    overview:
      'The Anglican Catholic Church is one of the principal "Continuing Anglican" bodies that emerged from the 1977 Congress of St. Louis, when approximately 1,700–2,000 clergy and laity departed from the Episcopal Church (ECUSA) in response to the 1976 approval of women\'s ordination to the priesthood. ' +
      'The Congress produced the Affirmation of St. Louis, a comprehensive statement of traditional Anglican doctrine rejecting both women\'s ordination and what participants regarded as theological liberalism spreading through ECUSA. ' +
      'Continuing Anglicans preserve the 1928 American Book of Common Prayer, classical Anglican doctrine rooted in the 39 Articles, and the traditional three-fold ministry of bishops, priests, and deacons — with ordination reserved to men. ' +
      'The movement fragmented rapidly into competing jurisdictions due to disputes over episcopal authority and jurisdiction; the Anglican Catholic Church is one of the larger surviving bodies.',
    schism: {
      from: 'The Episcopal Church (ECUSA)',
      year: '1977',
      reason: 'The 1976 General Convention of ECUSA approved the ordination of women to the priesthood and episcopate, which traditionalists viewed as a departure from the apostolic order of the Church. The Congress of St. Louis in September 1977 produced the Affirmation of St. Louis and consecrated new bishops for a continuing traditional Anglican jurisdiction.',
    },
    coreTenets: [
      'The 1928 Book of Common Prayer as the standard of liturgy and doctrine — the 1979 revision is rejected as theologically compromised',
      'Apostolic succession requires male bishops in an unbroken line from the apostles; women\'s ordination is considered invalid and a break with universal Christian tradition',
      'Classical Anglican doctrine as expressed in the 39 Articles of Religion and the Affirmation of St. Louis',
      'The Creeds (Apostles\', Nicene, Athanasian) as the rule of faith',
      'Two dominical sacraments — Baptism and Holy Eucharist — with Christ truly present in the Eucharist',
      'Marriage defined as the lifelong union of one man and one woman; opposition to same-sex unions',
    ],
    confessions: [
      {
        name: 'Affirmation of St. Louis',
        year: '1977',
        description: 'The founding charter of the Continuing Anglican movement. Affirms classical Anglican faith: the authority of Scripture and Tradition, the creeds, the historic episcopate with male-only ordination, the two dominical sacraments, and Christian marriage as between a man and woman. Explicitly rejects women\'s ordination and the revisions of the 1979 BCP.',
      },
      {
        name: 'Book of Common Prayer (1928 American edition)',
        year: '1928',
        description: 'The liturgical standard of Continuing Anglicanism, retained against the 1979 revision. Preserves traditional Elizabethan-style language and a eucharistic theology the 1928 revisers considered appropriately Anglican.',
      },
      {
        name: '39 Articles of Religion',
        year: '1563',
        documentId: 'thirty-nine-articles',
        description: 'The Reformation doctrinal articles affirming Protestant convictions (Scripture\'s sufficiency, justification by faith, rejection of transubstantiation and purgatory) alongside Catholic order (bishops, sacraments, creeds). Continuing Anglicans hold these as binding standards.',
      },
    ],
    aliases: ['Anglican Catholic Church', 'Continuing Anglican', 'Anglican Catholic'],
  },

  // ── Presbyterian Church (USA) ────────────────────────────────────────────────
  {
    id: 'pcusa',
    name: 'Presbyterian Church (USA)',
    shortName: 'PCUSA',
    tradition: 'Reformed (Presbyterian)',
    traditionColor: T.reformed,
    founded: '1983 (reunion); American Presbyterianism from 1706',
    founders: [
      'John Calvin (1509–1564) — theological founder of the Reformed tradition',
      'John Knox (c. 1514–1572) — founder of the Church of Scotland',
      'Francis Makemie (1658–1708) — organized first American presbytery, Philadelphia 1706',
    ],
    membership: '~1.1 million US members (declining from peak of ~4.2 million in 1965)',
    overview:
      'The Presbyterian Church (USA) is the largest Presbyterian denomination in the United States, formed by the 1983 reunion of the northern UPCUSA and the southern PCUS — bodies that had been divided since 1861 over slavery. ' +
      'Its theological lineage runs through John Calvin\'s Geneva, where Calvin systematized Protestant doctrine in his Institutes of the Christian Religion (1536), emphasizing God\'s absolute sovereignty, double predestination, and the covenant as the organizing principle of redemptive history. ' +
      'John Knox brought Calvinist ecclesiology to Scotland in 1560, establishing a church governed by elected elders (presbyters) rather than bishops — the pattern American Presbyterians carried. ' +
      'The PCUSA\'s Book of Confessions is unique among mainline denominations in binding officers to a diverse range of confessional documents spanning four centuries. ' +
      'From the 1970s onward the PCUSA moved progressively on social issues: ordaining women (1956), affirming LGBTQ+ ordination (2011), and redefining marriage in the constitution (2014), each step triggering conservative departures.',
    notableSchisms: [
      'Presbyterian Church in America / PCA (1973) — conservatives left the southern PCUS over theological liberalism before the 1983 reunion',
      'Evangelical Presbyterian Church / EPC (1981) — left PCUSA over liberalism; allows women\'s ordination but holds conservative theology',
      'ECO: A Covenant Order of Evangelical Presbyterians (2012) — departed after PCUSA approved LGBTQ+ ordination in 2011',
    ],
    coreTenets: [
      'Scripture alone (sola scriptura) is the supreme rule of faith and practice, though interpreted within the community of the Church through its historic confessions',
      'God\'s absolute sovereignty: God decreed from eternity who would be saved (election) and who would not (reprobation) — not based on foreseen faith but solely on God\'s free choice',
      'Total Depravity: the Fall corrupted every faculty of human nature; no one seeks God or can respond to the gospel apart from God\'s regenerating grace',
      'Justification by faith alone (sola fide): God declares sinners righteous on the basis of Christ\'s righteousness credited to them — not on the basis of their own works or moral improvement',
      'Covenant theology: God governs all of history through covenants — the Covenant of Works with Adam and the Covenant of Grace inaugurated after the Fall and fulfilled in Christ',
      'Presbyterian polity: the Church is governed by elected ruling elders (lay) and teaching elders (pastors) in a representative hierarchy of session, presbytery, synod, and General Assembly',
      'Two sacraments: Baptism (including infants of believers as covenant members) and the Lord\'s Supper (Christ spiritually present by faith, not physically present in the elements)',
      'The PCUSA affirms women\'s ordination to all offices and LGBTQ+ ordination (since 2011); same-sex marriage is permitted under its constitution (since 2014)',
    ],
    confessions: [
      {
        name: 'Westminster Confession of Faith',
        year: '1647',
        documentId: 'westminster-confession',
        description: 'The theological masterpiece of English Puritanism, produced by 151 ministers and laymen meeting at Westminster Abbey during the English Civil War. Chapters cover: the authority and sufficiency of Scripture; the Trinity; God\'s eternal decrees (election and reprobation); creation and providence; the Fall and original sin; the covenant of grace; Christ\'s person and offices; justification, adoption, and sanctification; the Church, Word, and sacraments; and the final judgment. The WCF remains the most comprehensive and precise statement of Reformed theology ever produced.',
      },
      {
        name: 'Westminster Shorter Catechism',
        year: '1647',
        documentId: 'westminster-shorter-catechism',
        description: 'A companion to the Confession in 107 questions and answers intended for children and new converts. Opens with the famous Q&A: "What is the chief end of man? Man\'s chief end is to glorify God and to enjoy him forever." Summarizes law, grace, the sacraments, and the Lord\'s Prayer in accessible form. Memorized by generations of Reformed and Presbyterian children.',
      },
      {
        name: 'Heidelberg Catechism',
        year: '1563',
        documentId: 'heidelberg-catechism',
        description: 'Commissioned by Elector Frederick III of the Palatinate, the Heidelberg Catechism is the most warmly devotional of the Reformed confessions. Its 129 questions are organized around three themes drawn from Romans: human misery (sin and guilt), redemption in Christ, and gratitude (the Christian life). Begins: "What is your only comfort in life and in death? That I am not my own, but belong — body and soul, in life and in death — to my faithful Savior, Jesus Christ."',
      },
      {
        name: 'Barmen Declaration',
        year: '1934',
        description: 'Written primarily by Karl Barth and adopted by the Confessing Church in Germany, the Barmen Declaration rejected the German Christian movement\'s subordination of the Church to Nazi ideology. Its first thesis: "Jesus Christ, as he is attested for us in Holy Scripture, is the one Word of God which we have to hear… We reject the false doctrine, as though the Church could and would have to acknowledge as a source of its proclamation, apart from and besides this one Word of God, still other events and powers." Adopted into the PCUSA\'s Book of Confessions as a model of prophetic witness.',
      },
      {
        name: 'Confession of 1967',
        year: '1967',
        description: 'The first new confession written by an American Presbyterian body, organized around the theme of reconciliation. Addressed contemporary issues including race relations, poverty, and international conflict as areas where the Church must proclaim the gospel of reconciliation. Its controversial section on biblical authority — describing Scripture as the "normative witness" to God\'s self-revelation rather than directly revealed — sparked decades of debate about biblical inerrancy within the PCUSA.',
      },
    ],
    aliases: ['Presbyterian Church (USA)', 'PCUSA', 'PC(USA)', 'Presbyterian Church in the USA'],
  },

  // ── Presbyterian Church in America ──────────────────────────────────────────
  {
    id: 'pca',
    name: 'Presbyterian Church in America',
    shortName: 'PCA',
    tradition: 'Reformed (Presbyterian)',
    traditionColor: T.reformed,
    founded: '1973, Birmingham, Alabama',
    founders: [
      'Morton Smith (first Stated Clerk)',
      'G. Aiken Taylor (editor of Presbyterian Journal, instrumental in the founding)',
    ],
    membership: '~400,000 US members in ~1,900 churches',
    overview:
      'The Presbyterian Church in America was formed in December 1973 when approximately 260 theologically conservative congregations departed the southern Presbyterian Church in the United States (PCUS) under the slogan "Continuing Church" — claiming they were preserving authentic Presbyterianism rather than departing from it. ' +
      'The PCA maintains strict subscription to the Westminster Standards, complementarian polity (only men may serve as ruling or teaching elders), and a conservative position on biblical inerrancy. ' +
      'It has been a major force in American urban church planting, particularly through the work of Tim Keller and Redeemer Presbyterian Church in Manhattan (founded 1989), which inspired the City to City network of urban Reformed congregations worldwide. ' +
      'Korean-American Presbyterian congregations in the US often affiliate with the PCA, bringing the legacy of the conservative Korean Reformed tradition.',
    schism: {
      from: 'Presbyterian Church in the United States (PCUS — the southern church)',
      year: '1973',
      reason: 'Conservative PCUS ministers objected to: perceived drift from the Westminster Standards; participation in the theologically liberal National Council and World Council of Churches; advocacy for the ordination of women; and the direction of theological education at denomination seminaries. The founding charter declared commitment to "the Bible as the inerrant Word of God" and the Westminster Standards.',
    },
    coreTenets: [
      'Strict subscription to the Westminster Confession and Catechisms as containing the system of doctrine taught in Scripture',
      'Biblical inerrancy: the original manuscripts of Scripture are without error in all that they affirm — including history and science as well as theology',
      'The doctrines of grace (TULIP): Total Depravity, Unconditional Election, Limited Atonement (particular redemption), Irresistible Grace, Perseverance of the Saints',
      'Complementarianism: the office of ruling elder and teaching elder (pastor) is restricted to qualified men; women may serve in other ministry roles',
      'Covenant theology: the unity of Scripture is found in the progressive unfolding of God\'s covenant of grace, from the Fall through Abraham, Moses, and David, fulfilled in the new covenant in Christ',
      'Infant baptism as the covenant sign for children of believers, corresponding to Old Testament circumcision',
      'The Lord\'s Supper as a means of grace in which Christ is spiritually but truly present to the faith of believers — neither transubstantiation nor bare memorialism',
    ],
    confessions: [
      {
        name: 'Westminster Confession of Faith',
        year: '1647',
        documentId: 'westminster-confession',
        description: 'The PCA requires its officers to vow to "sincerely receive and adopt" the Westminster Confession as containing the system of doctrine taught in Holy Scripture. The WCF defines Scripture\'s authority and sufficiency, God\'s sovereign decrees of election and reprobation, the covenant of grace, justification by faith alone, the visible Church and its sacraments, and Christian liberty. The PCA uses the original 1647 text, including chapters on civil magistracy, unlike the PCUSA\'s edited version.',
      },
      {
        name: 'Westminster Larger & Shorter Catechisms',
        year: '1647',
        documentId: 'westminster-shorter-catechism',
        description: 'Required alongside the Confession for PCA officers. The Larger Catechism (196 questions) provides detailed theological and ethical instruction, including extensive treatment of the Ten Commandments and the Lord\'s Prayer. The Shorter Catechism (107 questions) is widely used for congregational instruction and children\'s education.',
      },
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
    founders: ['John Crosby (founding moderator)', 'Formed by departing PCUSA congregations and pastors'],
    membership: '~200+ congregations, primarily large formerly-PCUSA churches',
    overview:
      'ECO was formed in 2012 as an explicitly evangelical alternative to the Presbyterian Church (USA), after the PCUSA General Assembly\'s 2011 vote to remove the "fidelity and chastity" standard for ordained officers — effectively opening ordination to sexually active gay and lesbian persons. ' +
      'Its name reflects its commitments: an "Eco-system" of covenantal community, a commitment to "Order" through Presbyterian polity, and an identity as a body of "Evangelical Presbyterians." ' +
      'ECO intentionally structures itself to give more autonomy to local congregations than the PCUSA model, while preserving a connectional accountability through covenantal relationships. ' +
      'Many of ECO\'s congregations are large, influential evangelical churches — including St. Andrew\'s Presbyterian in Newport Beach — that brought significant resources and leadership when they departed PCUSA.',
    schism: {
      from: 'Presbyterian Church (USA)',
      year: '2012',
      reason: 'The PCUSA 2011 General Assembly approved Amendment 10-A, removing the "fidelity within the covenant of marriage between a man and a woman, or chastity in singleness" requirement for ordination. This change was ratified by a majority of presbyteries and took effect July 10, 2011. Congregations holding to a traditional sexual ethic formed ECO as an evangelical Presbyterian alternative.',
    },
    coreTenets: [
      'The authority and sufficiency of Scripture as the inspired Word of God for faith and practice',
      'The doctrines of grace in the Reformed tradition, as summarized in the Westminster Confession of Faith',
      'A "covenantal" ecclesiology: the local congregation is embedded in a web of mutual accountability and support with other congregations and pastors',
      'Traditional Christian sexual ethics: marriage is the covenantal union of one man and one woman; sexual intimacy belongs within marriage; ordination requires fidelity to these standards',
      'The Church\'s mission of making disciples and transforming communities through the gospel',
      'A "generous orthodoxy" that is theologically serious without being contentious on secondary matters — ECO allows some flexibility on issues like women\'s ordination that divide evangelical Presbyterians',
    ],
    confessions: [
      {
        name: 'Westminster Confession of Faith',
        year: '1647',
        documentId: 'westminster-confession',
        description: 'ECO holds the Westminster Confession as its primary confessional standard. Officers affirm the Westminster Standards as "containing the system of doctrine taught in Holy Scripture," with a focus on the doctrines of grace, covenant theology, and the two sacraments.',
      },
      {
        name: 'ECO Essential Tenets',
        year: '2012',
        description: 'A brief summary of ECO\'s core theological commitments: the authority of Scripture; the Lordship of Jesus Christ; justification by grace through faith; the ecumenical creeds as the rule of faith; Reformed distinctive doctrines; the covenant community as the context for Christian life; and the traditional Christian sexual ethic. Officers covenant to these tenets at ordination.',
      },
    ],
    aliases: ['ECO: A Covenant Order of Evangelical Presbyterians', 'ECO Presbyterian', 'ECO'],
  },

  // ── Assemblies of God ────────────────────────────────────────────────────────
  {
    id: 'assemblies-of-god',
    name: 'Assemblies of God',
    shortName: 'Assemblies of God',
    tradition: 'Pentecostal',
    traditionColor: T.pentecostal,
    founded: 'April 2–12, 1914 — Hot Springs, Arkansas',
    founders: [
      'Eudorus N. Bell (first general superintendent)',
      'Howard Goss',
      'D.C.O. Opperman',
      'William J. Seymour (spiritual progenitor via Azusa Street Revival, 1906)',
    ],
    membership: '~69 million worldwide; ~3.3 million US',
    overview:
      'The Assemblies of God is the world\'s largest Pentecostal denomination, tracing its spiritual origins to the Azusa Street Revival of 1906 — a multi-year outpouring of the Holy Spirit at a former livery stable on Azusa Street in Los Angeles, led by William J. Seymour, a Black Holiness preacher. ' +
      'The revival\'s hallmark — speaking in tongues as the initial physical evidence of being "baptized in the Holy Spirit" — spread rapidly across racial lines, sparking the worldwide Pentecostal movement. ' +
      'About 300 ministers gathered in Hot Springs in 1914 to form a cooperative fellowship, adopting the Statement of Fundamental Truths in 1916. ' +
      'The AG is theologically Arminian: salvation is freely offered to all, believers can fall away from grace, and the Christian life involves an ongoing battle to maintain saving faith. ' +
      'It operates as one of the world\'s most active missionary organizations, with over 3,500 missionaries in 190 countries.',
    coreTenets: [
      'Salvation: Jesus Christ\'s atoning death and bodily resurrection are the sole basis for forgiveness; anyone who repents and trusts Christ is born again by the Holy Spirit',
      'Baptism in the Holy Spirit: a definite experience subsequent to conversion in which the believer is empowered for witness and service, with speaking in tongues as the initial physical evidence (Acts 2:4)',
      'Divine healing: physical healing is provided in the atonement of Christ (Isaiah 53:4–5); God heals today in answer to prayer and anointing with oil (James 5:14–15)',
      'The Baptism in the Holy Spirit is distinct from sanctification — it is a crisis experience of empowerment, not a "second blessing" of entire sanctification (against Wesleyan Holiness theology)',
      'Arminian soteriology: God\'s saving grace is not irresistible — humans genuinely choose to accept or reject Christ; genuine believers can fall away and lose salvation',
      'The Bible is the inspired, infallible, authoritative Word of God — the all-sufficient rule for faith and practice',
      'The Second Coming of Christ is personal, premillennial, and imminent; believers will be caught up to meet Christ at the Rapture before the Great Tribulation',
      'Speaking in tongues also functions as a spiritual gift (1 Corinthians 12–14) for edification, prayer, and prophecy — distinct from the tongues of Acts 2 as initial evidence',
    ],
    confessions: [
      {
        name: 'Statement of Fundamental Truths',
        year: '1916',
        documentId: 'ag-fundamental-truths',
        description: '16 essential doctrines adopted at the AG\'s second General Council: (1) Scriptures Inspired; (2) The One True God (Trinity); (3) The Deity of the Lord Jesus Christ; (4) The Fall of Man; (5) The Salvation of Man; (6) The Ordinances of the Church (Baptism in water, Lord\'s Supper); (7) The Baptism in the Holy Ghost; (8) The Initial Physical Evidence of the Baptism in the Holy Ghost — specifically formulated against the "Oneness" Pentecostals who denied the Trinity; (9) Sanctification; (10) The Church and Its Mission; (11) The Ministry; (12) Divine Healing; (13) The Blessed Hope (Rapture); (14) The Millennial Reign of Christ; (15) The Final Judgment; (16) The New Heavens and the New Earth.',
      },
    ],
    aliases: ['Assemblies of God', 'AG', 'Assemblies of God (AG)', 'Pentecostal'],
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
    membership: '~1,500 affiliated churches worldwide',
    overview:
      'Calvary Chapel began in 1965 when Chuck Smith, a former Foursquare Gospel pastor, took over a struggling congregation of 25 in Costa Mesa, California. ' +
      'In the late 1960s Smith embraced the hippie counterculture that other churches rejected — teaching the Bible in plain language to young people in bare feet, baptizing them by the thousands in the Pacific Ocean. ' +
      'This Jesus Movement ministry exploded: by the early 1970s thousands were coming weekly, and a loose network of "Calvary Chapel" churches had formed across the country. ' +
      'Calvary Chapel is theologically unique in occupying what Chuck Smith called a "middle ground" on the Holy Spirit — affirming that tongues and healing continue while rejecting the Pentecostal teaching that tongues are required evidence of Spirit baptism. ' +
      'It has no formal denominational structure; each church is autonomous under its own pastor, related to others only by affinity and the shared Calvary Chapel Distinctives.',
    notableSchisms: [
      'Vineyard USA (1982–83) — John Wimber\'s focus on signs, wonders, and power healing conflicted with Chuck Smith\'s complementary but more cautious theology; Wimber\'s congregations left to form the Association of Vineyard Churches',
    ],
    coreTenets: [
      'The Bible is the inspired, inerrant Word of God — the final authority for Christian life and doctrine; all teaching must flow from careful, consecutive exposition of Scripture',
      'Verse-by-verse, book-by-book expository preaching through entire books of the Bible is the primary model for teaching — not topical series or felt-need programming',
      'A "balanced" position on the Holy Spirit: spiritual gifts (including tongues and healing) continue in the Church today, but tongues are not required evidence of Spirit baptism',
      'Pre-tribulational, pre-millennial eschatology: Christ will return to rapture the Church before a literal seven-year Great Tribulation, then reign on earth for 1,000 years',
      'Mildly Calvinist soteriology: humans are fallen and helpless in sin, salvation is entirely God\'s gift — but without adopting the full five-point TULIP framework',
      'Decentralized, pastor-led governance: no bishops or denominational authority over local churches; the senior pastor\'s authority under God is primary',
      'Cultural accessibility: contemporary music (Calvary birthed contemporary Christian music through Maranatha! Music), casual worship settings, and language ordinary people can understand',
    ],
    confessions: [
      {
        name: 'Calvary Chapel Distinctives',
        year: 'c. 1990s (informal)',
        documentId: 'calvary-chapel-distinctives',
        description: 'A document by Chuck Smith outlining what makes Calvary Chapel churches distinctive: (1) thorough expository teaching through entire books of the Bible; (2) a balance between the Word and Spirit — taking seriously both the authority of Scripture and the present work of the Holy Spirit; (3) a non-charismatic position on tongues as required evidence; (4) an emphasis on prophecy and the imminence of Christ\'s return; (5) an irenic spirit that avoids unnecessary controversy. Not a creed in the formal sense but the practical theological framework all affiliated churches share.',
      },
    ],
    aliases: ['Calvary Chapel', 'Calvary Chapel Association'],
  },

  // ── Non-denominational Evangelical ──────────────────────────────────────────
  {
    id: 'nondenominational-evangelical',
    name: 'Non-denominational Evangelical',
    shortName: 'Non-denom Evangelical',
    tradition: 'Non-denominational Evangelical',
    traditionColor: T.nonDenom,
    founded: 'Emerged prominently in the mid-20th century',
    founders: [
      'Billy Graham (1918–2018) — mass evangelism, trans-denominational evangelical coalition',
      'Bill Hybels (b. 1951) — Willow Creek Community Church (1975), Church Growth movement',
      'Rick Warren (b. 1954) — Saddleback Church (1980), Purpose Driven model',
    ],
    membership: 'Largest growing segment of American Christianity — tens of millions',
    overview:
      'Non-denominational evangelical churches are independent congregations that affirm the core convictions of Protestant evangelicalism — the final authority of Scripture, the necessity of personal conversion, Christ\'s substitutionary atonement, and the obligation to evangelize — while rejecting formal denominational affiliation. ' +
      'The movement draws from 18th-century revivalism (Jonathan Edwards, George Whitefield, John Wesley), the 19th-century Holiness movement, 20th-century Fundamentalism, and the post-WWII neo-evangelical coalition built by Billy Graham, Carl Henry, and others. ' +
      'The Church Growth movement of the 1970s–90s — associated with Peter Wagner, Bill Hybels\'s Willow Creek (1975), and Rick Warren\'s Saddleback (1980) — made the megachurch with contemporary worship, professional programming, and seeker sensitivity the dominant model. ' +
      'Non-denominational churches typically write their own doctrinal statements affirming evangelical essentials, adopt elder-led or staff-led governance, and are highly pragmatic in methods while being broadly orthodox in theology.',
    coreTenets: [
      'The Bible is the inspired, authoritative Word of God — the final rule for faith and practice; most non-denom evangelical churches affirm either inerrancy (the original manuscripts are without error) or infallibility (Scripture is trustworthy in all it affirms for salvation and Christian living)',
      'Personal conversion: every person must individually repent of sin and place saving faith in Jesus Christ\'s atoning death and bodily resurrection to be born again and receive eternal life',
      'Salvation is by grace alone through faith alone in Christ alone (the three solas of the Reformation) — not earned by works, sacraments, church membership, or moral effort',
      'The Great Commission (Matthew 28:18–20) is the Church\'s primary task: making disciples of all nations through evangelism, baptism, and teaching',
      'The Holy Spirit indwells every believer at conversion; charismatic expression varies widely from congregation to congregation — some are fully cessationist, others are "open but cautious," others are fully charismatic',
      'Theologically diverse: ranges from Reformed (Calvinist) to Arminian to broadly "mere evangelical" on issues like predestination, election, and free will',
    ],
    confessions: [
      {
        name: 'Locally Adopted Statement of Faith',
        year: 'Varies',
        description: 'Non-denominational churches write their own doctrinal statements rather than adopting historic confessions. Most affirm: the Trinity; the full humanity and full divinity of Jesus Christ; the physical resurrection and ascension; salvation by grace through faith; the bodily return of Christ; and the authority of Scripture. These statements vary in detail and binding force.',
      },
      {
        name: 'Lausanne Covenant',
        year: '1974',
        description: 'Not a binding confession but a broadly held touchstone for evangelical identity. Produced at the International Congress on World Evangelization (Lausanne, Switzerland) convened by Billy Graham, it affirms: Scripture\'s unique authority; the uniqueness of Christ as the only way of salvation; the urgency of global evangelism; and the social responsibility of the Church. Signed by nearly 2,400 evangelical leaders from 150 nations.',
      },
    ],
    aliases: [
      'Non-denominational Evangelical',
      'Non-denom',
      'Non-denominational',
      'Independent Evangelical',
      'Non-denominational Charismatic',
      'Non-denominational / Restoration Movement',
    ],
  },

  // ── Restoration Movement ─────────────────────────────────────────────────────
  {
    id: 'restoration-movement',
    name: 'Christian Church (Restoration Movement)',
    shortName: 'Restoration Movement',
    tradition: 'Restorationist',
    traditionColor: T.restoration,
    founded: 'c. 1804–1832, American frontier',
    founders: [
      'Barton W. Stone (1772–1844) — Springfield Presbytery, Kentucky',
      'Thomas Campbell (1763–1854) — Declaration and Address, 1809',
      'Alexander Campbell (1788–1866) — Bethany, Virginia',
    ],
    membership: 'Restoration Movement streams combined: ~3 million US (all streams)',
    overview:
      'The Restoration Movement began on the American frontier when Barton W. Stone and the Campbells independently called Christians to abandon human creeds and restore the New Testament pattern of the Church. ' +
      'Stone\'s "Last Will and Testament of the Springfield Presbytery" (1804) dissolved his presbytery with the declaration "We will…sink into union with the Body of Christ at large." The Campbells\' "Declaration and Address" (1809) proposed "Where the Bible speaks, we speak; where the Bible is silent, we are silent" as the basis for Christian unity. ' +
      'The movement eventually fractured into three streams: Churches of Christ (no instruments in worship, no missionary societies — conservative and separatist); Christian Churches/Churches of Christ (independent evangelical, uses instruments); and the Disciples of Christ (mainline, ecumenical). ' +
      'Eastside Christian Church (Anaheim) represents the independent Christian Churches stream — broadly evangelical, instrumental, and congregationally governed.',
    coreTenets: [
      '"No creed but Christ, no book but the Bible, no law but love, no name but the divine" — the founding motto expressing primitivism and anti-creedalism',
      'Restorationism: the New Testament church is the pattern all Christians should follow in doctrine, worship, and governance, rather than inheriting accumulated traditions',
      'Baptism by immersion for the remission of sins: Acts 2:38 is understood as teaching that immersion of a believing, repentant adult is necessary for forgiveness — not merely a symbol after salvation (though this is debated within streams)',
      'The Lord\'s Supper is observed every Sunday as the centerpiece of worship — a memorial to Christ\'s death and a proclamation of his return',
      'Congregational polity: each local church is self-governing under Christ with no denominational authority; churches cooperate voluntarily',
      'Christian unity: the movement began as a unity movement — its founders hoped that abandoning human creeds and returning to Scripture alone would unite all Christians',
    ],
    confessions: [
      {
        name: 'No Formal Creed',
        year: '—',
        description: '"No creed but Christ" — the Restoration Movement explicitly rejects binding human confessions as tests of fellowship, viewing them as the source of division. The New Testament itself is the sole written standard.',
      },
      {
        name: 'Declaration and Address',
        year: '1809',
        description: 'Thomas Campbell\'s founding document. Thesis: "The Church of Christ upon earth is essentially, intentionally, and constitutionally one." Proposes that Christians unify by taking "the Scriptures alone for their rule of faith and practice" and abandoning "all human opinions" as terms of communion. Its 13 propositions became the philosophical foundation for the Restoration Movement.',
      },
      {
        name: 'Last Will and Testament of the Springfield Presbytery',
        year: '1804',
        description: 'Barton W. Stone\'s declaration dissolving his presbytery. Key clause: "We will that this body die, be dissolved, and sink into union with the Body of Christ at large; for there is but one body, and one Spirit, even as we are called in one hope of our calling." Urged all to take the Bible alone as their guide rather than any human organization.',
      },
    ],
    aliases: [
      'Non-denominational / Restoration Movement',
      'Restoration Movement',
      'Christian Church',
      'Churches of Christ',
      'Christian Churches and Churches of Christ',
    ],
  },

  // ── UCC / Disciples ──────────────────────────────────────────────────────────
  {
    id: 'ucc-disciples',
    name: 'United Church of Christ / Disciples of Christ',
    shortName: 'UCC / Disciples',
    tradition: 'Mainline Protestant',
    traditionColor: T.mainline,
    founded: 'UCC: 1957 | Disciples: organized 1832',
    founders: [
      'UCC: merger of Congregational Christian Churches and Evangelical and Reformed Church',
      'Disciples of Christ: Barton W. Stone and Alexander Campbell (see Restoration Movement)',
    ],
    membership: 'UCC: ~780,000 | Disciples: ~370,000',
    overview:
      'The United Church of Christ was formed in 1957 by the union of the Congregational Christian Churches (heirs of New England Puritanism and English Congregationalism) and the Evangelical and Reformed Church (German Reformed and Evangelical Synod traditions). ' +
      'This made the UCC the first major American denominational merger across different polity traditions. ' +
      'The Disciples of Christ developed from the Restoration Movement but moved toward a more progressive, connectionsal structure, eventually joining the ecumenical mainline. ' +
      'Both bodies are theologically progressive: they ordain women and openly LGBTQ+ persons, support social justice advocacy, and take a non-creedal approach — "no creed but Christ" — that allows wide theological diversity. ' +
      'A congregation dually affiliated with both affirms the traditions of Puritan covenant theology, German Reformed confessionalism, and Restoration primitivism within a broadly inclusive, justice-oriented faith.',
    coreTenets: [
      '"God is still speaking" (UCC motto) — revelation is ongoing; the Church must continue to discern God\'s call in every generation rather than freezing theology at any historical moment',
      'No binding creed: "The United Church of Christ acknowledges as its sole Head, Jesus Christ." No confessional test is imposed; theological diversity is a feature, not a bug',
      'Full inclusion: women, LGBTQ+ persons, and all regardless of race or background are fully welcome in leadership; the UCC ordained its first openly gay minister in 1972',
      'Social gospel: the gospel demands engagement with systemic injustice — the UCC has led advocacy on civil rights, economic justice, environmental stewardship, and anti-war causes',
      'Congregational polity: each local church is autonomous; no bishop or synod can impose decisions on a congregation',
      'Baptism and the Lord\'s Supper as sacraments/ordinances, understood variously across congregations from memorial to sacramental',
    ],
    confessions: [
      {
        name: 'Preamble to the UCC Constitution',
        year: '1957',
        description: 'The founding charter of the UCC. Affirms Jesus Christ as sole Head of the Church while explicitly declining to bind members to any creed beyond this. The Preamble acknowledges "the faith of the Christian Church expressed in the ancient creeds and reclaimed in the basic insights of the Protestant Reformers" — without making any of these tests of fellowship.',
      },
      {
        name: 'Basis of Union (Evangelical and Reformed / Congregational Christian)',
        year: '1947',
        description: 'The document enabling the 1957 merger. Committed the new church to "freedom of conscience inherent in the gospel" while affirming the Lordship of Christ and the authority of Scripture.',
      },
      {
        name: 'No Binding Creed (Disciples of Christ)',
        year: '—',
        description: 'The Disciples tradition: the New Testament is the only creed. Disciples hold weekly communion and baptize by immersion, but unlike Churches of Christ do not make these boundary markers for fellowship or salvation.',
      },
    ],
    aliases: [
      'United Church of Christ / Disciples of Christ (dual affiliation)',
      'United Church of Christ',
      'UCC',
      'Disciples of Christ',
      'Christian Church (Disciples of Christ)',
    ],
  },

  // ── Evangelical Friends ───────────────────────────────────────────────────────
  {
    id: 'evangelical-friends',
    name: 'Evangelical Friends Church',
    shortName: 'Friends / Quaker',
    tradition: 'Quaker (Evangelical)',
    traditionColor: T.quaker,
    founded: 'Religious Society of Friends: 1650s, England. Evangelical Friends: mid-1800s',
    founders: [
      'George Fox (1624–1691) — founder of the Religious Society of Friends',
      'Margaret Fell (1614–1702) — "Mother of Quakerism," organizer of early Friends',
    ],
    membership: 'Friends Church (Evangelical Friends International): ~150,000 US; ~400,000 worldwide',
    overview:
      'George Fox, a shoemaker\'s apprentice from Leicestershire, experienced a direct encounter with Christ in 1647 and began preaching that every person could have immediate, unmediated access to God through the "Inner Light" — the direct illumination of Christ in the heart. ' +
      'Fox rejected ordained clergy, church buildings, liturgy, and the sacraments as unnecessary human inventions that stood between the soul and God. ' +
      'Early Quakers suffered severe persecution in England for refusing to swear oaths, pay tithes, or doff hats to magistrates. William Penn\'s "Holy Experiment" established Pennsylvania as a Quaker haven in 1681. ' +
      'American Quakerism fractured in the 1820s–1830s between the liberal Hicksites and the evangelical Orthodox Friends. The evangelical branch increasingly adopted pastoral ministry, congregational singing, and programmed worship — the "Friends Church" model. ' +
      'Friends Church Yorba Linda, with ~4,000 weekly attendees, is one of the largest Quaker congregations in the world and exemplifies the evangelical Friends tradition: contemporary worship, pastoral preaching, and biblical authority.',
    schism: {
      from: 'Orthodox Quakers (broader Friends tradition)',
      year: '1827–1828',
      reason: 'The Hicksite Separation divided American Quakers: Elias Hicks emphasized the Inner Light above Scripture and doctrine, while Orthodox Friends insisted on evangelical Protestant doctrine and the authority of Scripture. The evangelical branch further evolved through the 19th century, adopting pastoral ministry and hymnody that traditionalist "unprogrammed" Friends rejected.',
    },
    coreTenets: [
      'The Inner Light: Christ is present within every human being, accessible without clergy or ritual — the foundational Quaker conviction, interpreted evangelically as the Holy Spirit illuminating Scripture',
      'Evangelical Friends affirm: the full authority of Scripture as the Word of God; Christ\'s atoning death and bodily resurrection; justification by faith; the new birth by the Spirit',
      'No required sacraments: water baptism and the Lord\'s Supper are understood spiritually — all of life is sacramental, and outward rites are not necessary means of grace (Friends are the most consistent non-sacramental tradition in Western Christianity)',
      'The peace testimony: Friends have historically been pacifists, refusing military service; evangelical Friends hold this as a personal conviction rather than a binding denominational requirement',
      'Priesthood of all believers taken to its logical extreme: historically no ordained clergy at all; evangelical Friends now have pastors but emphasize the gifts of all members',
      'Social witness: Quakers have historically led movements for the abolition of slavery (John Woolman), women\'s rights (Lucretia Mott), prison reform, and humanitarian relief (American Friends Service Committee)',
    ],
    confessions: [
      {
        name: 'No Formal Creed (classic Quaker position)',
        year: '—',
        description: 'George Fox taught that creeds and confessions become idols that replace living faith with dead orthodoxy. The only creed is the living Christ himself. Evangelical Friends qualify this by affirming biblical authority — the Scriptures are the supreme written standard, but no human summary of Scripture is binding.',
      },
      {
        name: 'Richmond Declaration of Faith',
        year: '1887',
        description: 'Adopted by the Five Years Meeting (now Friends United Meeting), this evangelical Quaker document affirms orthodox Protestant doctrine within the Friends tradition: the divine inspiration and authority of Scripture; the Incarnation and atoning work of Christ; justification by faith; regeneration by the Holy Spirit; the resurrection and return of Christ. It does not require water baptism or communion as ordinances.',
      },
    ],
    aliases: [
      'Friends Southwest (Evangelical Quaker)',
      'Friends (Quaker)',
      'Evangelical Friends',
      'Friends Church',
      'Quaker',
      'Friends Southwest',
    ],
  },

  // ── Baptist ──────────────────────────────────────────────────────────────────
  {
    id: 'baptist',
    name: 'Baptist',
    shortName: 'Baptist',
    tradition: 'Baptist',
    traditionColor: T.baptist,
    founded: 'c. 1609, Amsterdam',
    founders: [
      'John Smyth (c. 1570–1612) — first English Baptist, baptized himself and his congregation',
      'Thomas Helwys (c. 1575–1616) — founded the first Baptist church on English soil (Spitalfields, London, 1612)',
    ],
    membership: 'Baptist World Alliance: ~50 million baptized members globally; SBC alone: ~13 million',
    overview:
      'Baptist churches trace their origin to English Separatists who fled to Amsterdam in the early 17th century. John Smyth concluded from Scripture that infant baptism was without biblical warrant and baptized himself and then his congregation of adult believers in 1609 — the first modern Baptist baptism. ' +
      'Thomas Helwys returned to England and founded the first Baptist church on English soil in 1612, writing the first English argument for complete religious liberty for all people — for which he was imprisoned and died. ' +
      'Two streams emerged early: General Baptists (Arminian — Christ died for all people generally) and Particular Baptists (Calvinist — Christ died for the elect particularly). ' +
      'Baptists spread explosively through colonial America and the Great Awakenings, becoming one of the largest Protestant families. ' +
      '"Baptist" covers an enormous theological spectrum today, from the conservative Southern Baptist Convention (inerrantist, complementarian) to the progressive American Baptist Churches USA.',
    coreTenets: [
      'Believer\'s baptism: only those who have personally confessed faith in Christ should be baptized; infant baptism is not found in the New Testament and is therefore rejected',
      'Baptism by immersion: the Greek word baptizō means to immerse; sprinkling and pouring do not constitute valid baptism — the believer\'s full immersion in water pictures death to the old life and resurrection to new life in Christ (Romans 6:4)',
      'Congregational polity: the local church is the highest human authority under Christ; no bishop, synod, or convention can impose decisions on a congregation; each church calls its own pastor and governs itself',
      'Soul competency (or soul liberty): every individual has the right and responsibility to interpret Scripture and stand before God without priestly or ecclesiastical mediation',
      'Religious liberty: Baptists were among the earliest and most consistent advocates for the separation of church and state, arguing that coerced faith is not genuine faith',
      'The priesthood of all believers: every Christian has direct access to God through Christ without human priestly intermediaries',
      'Sola scriptura: Scripture alone is the final authority for faith and practice — no creed, tradition, or church council stands above it',
    ],
    confessions: [
      {
        name: 'First London Baptist Confession',
        year: '1644',
        description: 'The earliest confession of Particular (Calvinist) Baptists. Affirms Reformed doctrine — election, particular atonement, justification by faith — while insisting on believer\'s baptism and congregational independence. Drafted to demonstrate that Baptists were not Anabaptists (who rejected civil government) and to gain a degree of toleration.',
      },
      {
        name: 'Second London Baptist Confession',
        year: '1689',
        documentId: 'second-london-confession',
        description: 'A detailed Calvinist confession closely following the Westminster Confession of Faith, adapted to Baptist distinctives — replacing infant baptism with believer\'s baptism and presbyterian polity with congregational polity. Used as the standard for Reformed Baptists today.',
      },
      {
        name: 'New Hampshire Confession',
        year: '1833',
        description: 'A moderately Calvinist confession widely used by 19th and 20th century American Baptists, including the Southern Baptist Convention until the adoption of the Baptist Faith and Message. Affirms Scripture\'s authority, the Trinity, human depravity, redemption through Christ\'s death, salvation through faith and repentance, and believer\'s baptism.',
      },
    ],
    aliases: ['Baptist', 'General Baptist', 'Independent Baptist'],
  },

  // ── American Baptist ─────────────────────────────────────────────────────────
  {
    id: 'american-baptist',
    name: 'American Baptist Churches USA',
    shortName: 'American Baptist',
    tradition: 'Baptist (Mainline)',
    traditionColor: T.baptist,
    founded: '1814 as Triennial Convention; current name 1972',
    founders: [
      'Luther Rice (1783–1836) — organizer of the first national Baptist missionary body',
      'Adoniram Judson (1788–1850) — first American foreign missionary (Burma); his conversion to Baptist views sparked the need for a Baptist missions organization',
    ],
    membership: '~1.3 million US',
    overview:
      'American Baptist Churches USA is the moderate-to-liberal wing of American Baptist Christianity, the organizational continuation of the northern Baptist body after the 1845 split. ' +
      'Adoniram and Ann Judson, originally Congregationalists, converted to Baptist views while sailing to Burma in 1812 — studying the Greek New Testament and concluding that immersion was correct. ' +
      'Luther Rice returned to America to organize Baptist support, resulting in the Triennial Convention (1814) — America\'s first national Baptist body for foreign missions. ' +
      'When Southern Baptists split in 1845 over slavery (the Triennial Convention refused to appoint a slaveholder as a missionary), the northern body continued and eventually became the American Baptist Convention, renamed ABCUSA in 1972. ' +
      'ABCUSA affirms local church autonomy so strongly that congregations hold widely varying positions on social issues; it is a member of both the Baptist World Alliance and the National Council of Churches.',
    schism: {
      from: 'Triennial Convention (General Missionary Convention of the Baptist Denomination)',
      year: '1845',
      reason: 'Slaveholding Southern Baptist churches sought to appoint slaveholder James E. Reeve as a missionary; the Triennial Convention\'s mission boards declined on the grounds that slaveholding was inconsistent with the character required of missionaries. Southern Baptists responded by forming the Southern Baptist Convention, leaving the northern body to continue without them.',
    },
    coreTenets: [
      'Biblical authority: the Scriptures are the authoritative Word of God for faith and practice — interpreted by each congregation and believer with freedom of conscience',
      'Believer\'s baptism by immersion as the New Testament pattern',
      'Congregational polity: each church is fully autonomous; ABCUSA provides resources and relationships but cannot impose decisions on congregations',
      'Religious liberty and separation of church and state — Baptists have championed these since Roger Williams founded Providence, Rhode Island in 1636',
      'Theological diversity: individual congregations hold varying views on LGBTQ+ inclusion; some affirm it, others do not — ABCUSA respects local autonomy on such questions',
      'Social engagement: a long tradition of addressing systemic injustice, rooted in the abolitionist convictions that shaped the northern Baptist body',
    ],
    confessions: [
      {
        name: 'No Nationally Binding Confession',
        year: '—',
        description: 'ABCUSA upholds the historic Baptist principle that Scripture alone — not any human confession — is the binding rule for faith and practice. Local churches adopt their own statements of faith. The New Hampshire Confession (1833) has historically influenced many ABCUSA congregations.',
      },
    ],
    aliases: ['American Baptist Churches USA', 'American Baptist', 'ABCUSA', 'ABC-USA'],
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
      'Richard Allen (1760–1831) — born enslaved, purchased his freedom, became the AME\'s first bishop',
      'Absalom Jones (1746–1818) — co-leader of the walkout from St. George\'s, later founded St. Thomas\' African Episcopal Church',
    ],
    membership: '~3.5 million members in 7,000+ churches',
    overview:
      'The African Methodist Episcopal Church is the oldest independent Protestant denomination founded by African Americans, established in 1816 — a full forty-five years before the Civil War — as an act of radical ecclesial self-determination. ' +
      'Richard Allen, who had been born enslaved in Philadelphia in 1760, purchased his freedom in 1780 and became a Methodist preacher. He and his congregation worshipped at St. George\'s Methodist Episcopal Church until, in 1787, white ushers physically dragged Allen\'s fellow worshipper Absalom Jones from his knees during prayer, insisting he move to the segregated gallery. ' +
      'The entire Black contingent walked out. Allen founded Bethel Church on land he owned, won a landmark Pennsylvania Supreme Court case in 1816 securing Bethel\'s independence from Methodist control, and convened the founding AME General Conference that same year. ' +
      'The AME has been a central institution of African American spiritual, intellectual, and civic life — founding Wilberforce University (1856), the first university owned and operated by Black Americans, and playing decisive roles in abolitionism, Reconstruction, and the Civil Rights Movement.',
    schism: {
      from: 'Methodist Episcopal Church',
      year: '1816',
      reason: 'Racial segregation within the Methodist Episcopal Church — physically segregated worship, denial of full ordination rights for Black ministers, and refusal to grant Black congregations self-governance — led Richard Allen to establish a denomination in which African Americans could worship, lead, and govern themselves in dignity.',
    },
    coreTenets: [
      'Wesleyan theology: God\'s grace is prevenient (available to all before conversion), justifying (forgiving sin through faith in Christ), and sanctifying (progressively making believers holy)',
      'Free will and Arminian soteriology: salvation is freely offered to all people; God does not predetermine who will be saved; believers can fall from grace',
      'Entire sanctification (John Wesley\'s teaching): after justification, believers can experience a "second blessing" in which the Holy Spirit purifies the heart from the root of sin — enabling perfect love toward God and neighbor',
      'Connectional polity: the church is governed by a hierarchy of bishops, annual conferences, general conference, and local congregations — all connected in mutual accountability',
      'Social gospel: the liberation of the oppressed is integral to the gospel, not an optional addition to it; the AME\'s history is inseparable from the freedom struggle of African Americans',
      'Ecumenism: the AME is part of the World Methodist Council and the National Council of Churches, committed to Christian unity',
      'Women\'s ordination: women have been ordained as local deacons since 1948 and as itinerant elders (full clergy) since 1960; the first female bishop was consecrated in 2000',
    ],
    confessions: [
      {
        name: '25 Articles of Religion',
        year: '1784 (adapted from Wesley\'s abridgment of the Anglican 39 Articles)',
        description: 'The doctrinal standard shared by all Methodist bodies, reduced by John Wesley from the Anglican 39 Articles to 25 for the American Methodist Episcopal Church. Covers: the Trinity; Christ\'s divine and human natures; the sufficiency of Scripture for salvation; original sin and free will; justification by faith; good works as the fruit of faith (not the basis of salvation); the two sacraments (Baptism and Lord\'s Supper). Wesley removed the Calvinist articles (predestination, particular election) and the articles on the English monarch\'s authority.',
      },
      {
        name: 'AME Church Discipline',
        year: '1817 (updated at each General Conference)',
        description: 'The governing document of the AME Church, containing doctrinal standards, the Social Creed, rules for church government, ministry, and worship. Includes the AME\'s Social Creed — a statement of the denomination\'s commitments to economic justice, civil rights, healthcare, education, and human dignity.',
      },
    ],
    aliases: ['African Methodist Episcopal', 'AME', 'A.M.E.', 'African Methodist Episcopal Church'],
  },

];

// ── Lookup ────────────────────────────────────────────────────────────────────

export function findDenominationsForConfession(documentId: string): DenominationData[] {
  return DENOMINATIONS.filter((d) =>
    d.confessions.some((c) => c.documentId === documentId)
  );
}

export function findDenomination(denominationStr: string): DenominationData | null {
  if (!denominationStr) return null;
  const lower = denominationStr.toLowerCase().trim();
  // Exact alias match first
  const exact = DENOMINATIONS.find((d) =>
    d.aliases.some((a) => a.toLowerCase() === lower)
  );
  if (exact) return exact;
  // Substring match (alias contains the query or vice-versa)
  return (
    DENOMINATIONS.find((d) =>
      d.aliases.some(
        (a) =>
          lower.includes(a.toLowerCase()) ||
          a.toLowerCase().includes(lower)
      )
    ) ?? null
  );
}

export default DENOMINATIONS;
