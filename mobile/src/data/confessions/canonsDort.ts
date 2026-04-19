import { ConfessionDocument } from './types';

const doc: ConfessionDocument = {
  id: 'canons-of-dort',
  title: 'Canons of Dort',
  shortTitle: 'Canons of Dort',
  year: 1619,
  tradition: 'Reformed',
  sourceUrl: 'https://www.crcna.org/welcome/beliefs/confessions/canons-dort',
  summary:
    'The Canons of Dort (1618–1619) were produced by the Synod of Dort, an international Reformed council convened in Dordrecht to respond to the Arminian Remonstrance of 1610. The Canons are organized around five heads of doctrine (the source of the TULIP acronym): Total depravity, Unconditional election, Limited atonement, Irresistible grace, and Perseverance of the saints. They are one of the Three Forms of Unity in Reformed churches.',
  sections: [
    { ref: 'Head I', title: 'Divine Election and Reprobation', summary: 'Since all have sinned and are under wrath, God would have done no injustice in leaving all to perish. But out of sovereign mercy, God chose a definite number of particular persons in Christ for salvation — not based on any foreseen faith or obedience, but entirely according to his good pleasure. Those not chosen are passed by in God\'s just judgment. The elect are brought to faith and cannot ultimately fall away. Reprobation is the sovereign decision to pass by the non-elect and appoint them to condemnation for their sins.' },
    { ref: 'Head II', title: 'The Death of Christ and Redemption', summary: 'The death of God\'s Son is of infinite worth and value, sufficient to expiate the sins of the whole world. But it was God\'s sovereign will that Christ should efficaciously redeem only the elect — purchasing for them faith and all saving gifts. The promise of the gospel is to be proclaimed to all nations without distinction, and all who believe will receive forgiveness. This double aspect (sufficient for all, efficient for the elect) defines the Reformed doctrine of particular redemption.' },
    { ref: 'Head III–IV', title: 'The Corruption of Man and Conversion', summary: 'Man was originally made good, but the fall resulted in total corruption of nature — man became enslaved to sin, incapable of any saving good. This corruption was passed to all descendants of Adam. Neither the light of nature nor the law can produce saving conversion. The Holy Spirit works regeneration sovereignly and irresistibly — creating new birth in the elect not against their will but by renewing and enabling the will to will what is good. The call of the gospel is external; regeneration is the internal effective call.' },
    { ref: 'Head V', title: 'The Perseverance of the Saints', summary: 'Those whom God calls and regenerates he preserves in faith to the end. They do not fully fall away from grace because God is faithful and renews them by his Spirit. Believers may fall into great sins and suffer the dimming of assurance, but God does not wholly withdraw his Spirit from them. The certainty of their perseverance is grounded not in their own merit or strength but in God\'s election, the intercession of Christ, and the sealing of the Holy Spirit.' },
    { ref: 'Rejection of Errors', title: 'Errors Condemned', summary: 'Each head of doctrine includes a section explicitly rejecting the errors of the Remonstrants (Arminians). The Canons reject: (1) election based on foreseen faith; (2) the atonement as merely making salvation possible for all; (3) the ability of man to cooperate in regeneration; (4) resistible grace as the normal mode; (5) the possibility of the regenerate falling finally from grace. These rejections define the boundaries of confessional Calvinism.' },
  ],
};

export default doc;
