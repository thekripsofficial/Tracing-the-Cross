import { ConfessionDocument } from './types';

const doc: ConfessionDocument = {
  id: 'apostles-creed',
  title: "Apostles' Creed",
  shortTitle: "Apostles' Creed",
  year: 390,
  tradition: 'Ecumenical',
  sourceUrl: 'https://www.ccel.org/creeds/apostles.creed.html',
  summary:
    "The oldest and most universal summary of Christian faith. Used across Roman Catholic, Eastern Orthodox, Anglican, Lutheran, Reformed, and most Protestant traditions. It affirms the Trinity, the incarnation, crucifixion, resurrection, ascension, and final judgment.",
  sections: [
    {
      ref: 'Full Text',
      title: "The Apostles' Creed",
      summary: `I believe in God, the Father almighty, Creator of heaven and earth. I believe in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.`,
    },
    {
      ref: 'Background',
      title: 'Historical Background',
      summary: `The Apostles' Creed developed from early baptismal formulas used in the church at Rome. Its present form was fixed by approximately the 7th century. It is structured in three articles — the Father and creation, Jesus Christ (his person, death, resurrection, and return), and the Holy Spirit and the Church. The phrase "he descended into hell" is interpreted variously: Christ's full endurance of God's wrath, a literal descent to the realm of the dead, or a summary of his suffering. Its simplicity makes it the most broadly accepted statement of Christian faith.`,
    },
  ],
};

export default doc;
