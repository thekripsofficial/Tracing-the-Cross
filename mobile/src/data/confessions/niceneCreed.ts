import { ConfessionDocument } from './types';

const doc: ConfessionDocument = {
  id: 'nicene-creed',
  title: 'Nicene Creed',
  shortTitle: 'Nicene Creed',
  year: 381,
  tradition: 'Ecumenical',
  sourceUrl: 'https://www.ccel.org/creeds/nicene.creed.html',
  summary:
    "Adopted at the Councils of Nicaea (325) and Constantinople (381) to define Trinitarian orthodoxy against Arianism. Affirms that the Son is fully God — of the same substance (homoousios) as the Father — and fully human. Used in worship by Catholic, Orthodox, Anglican, Lutheran, Reformed, and most liturgical Protestant traditions.",
  sections: [
    {
      ref: 'Full Text',
      title: 'The Nicene Creed',
      summary: `We believe in one God, the Father almighty, maker of heaven and earth, of all things visible and invisible. We believe in one Lord Jesus Christ, the only Son of God, eternally begotten of the Father, God from God, Light from Light, true God from true God, begotten, not made, of one Being with the Father. Through him all things were made. For us and for our salvation he came down from heaven: by the power of the Holy Spirit he became incarnate from the Virgin Mary, and was made man. For our sake he was crucified under Pontius Pilate; he suffered death and was buried. On the third day he rose again in accordance with the Scriptures; he ascended into heaven and is seated at the right hand of the Father. He will come again in glory to judge the living and the dead, and his kingdom will have no end. We believe in the Holy Spirit, the Lord, the giver of life, who proceeds from the Father and the Son. With the Father and the Son he is worshiped and glorified. He has spoken through the Prophets. We believe in one holy catholic and apostolic Church. We acknowledge one baptism for the forgiveness of sins. We look for the resurrection of the dead, and the life of the world to come. Amen.`,
    },
    {
      ref: 'Background',
      title: 'Historical Background & the Filioque',
      summary: `The Council of Nicaea (325 AD) was called to settle the Arian controversy — Arius taught that the Son was the greatest of God's creatures and there was a time when he was not. The Council declared the Son homoousios (of the same substance) with the Father. The Council of Constantinople (381 AD) expanded the creed to affirm the full divinity of the Holy Spirit. The Western addition of "and the Son" (filioque) to the article on the Spirit's procession — inserted at Toledo (589 AD) — became the primary doctrinal divide between Eastern Orthodoxy and Western Christianity, a controversy that contributed to the Great Schism of 1054 and remains unresolved.`,
    },
  ],
};

export default doc;
