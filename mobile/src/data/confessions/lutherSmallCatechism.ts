import { ConfessionDocument } from './types';

const doc: ConfessionDocument = {
  id: 'luther-small-catechism',
  title: "Luther's Small Catechism",
  shortTitle: 'Small Catechism',
  year: 1529,
  tradition: 'Lutheran',
  sourceUrl: 'https://bookofconcord.org/small-catechism/',
  summary:
    "Luther's Small Catechism (1529) was written by Martin Luther as a plain instruction guide for heads of households and parish clergy. It covers the Ten Commandments, Apostles' Creed, Lord's Prayer, Baptism, Confession, and the Lord's Supper — each with a question-and-answer format. It remains the foundational catechism of Lutheran churches worldwide and is included in the Book of Concord (1580).",
  sections: [
    { ref: 'Part 1', title: 'The Ten Commandments', summary: 'Luther presents each of the Ten Commandments with a simple explanation of what God forbids and commands. The key teaching is that we should fear and love God so that we do not sin against our neighbor. Luther\'s exposition emphasizes the positive duty behind each commandment — not merely avoiding wrong but actively doing what is right and helpful to others. The commandments reveal sin and drive us to see our need for grace.' },
    { ref: 'Part 2', title: 'The Apostles\' Creed', summary: 'Luther explains the Creed in three articles. The First Article (God the Father): God has made me and all creatures, given me my body, soul, eyes, ears, and all my members — out of fatherly, divine goodness and mercy. The Second Article (God the Son): Jesus Christ has redeemed me, a lost and condemned person, purchased and won me from sin, death, and the power of the devil — not with gold or silver but with his holy, precious blood. The Third Article (Holy Spirit): I cannot by my own reason or strength believe in Jesus Christ or come to him, but the Holy Spirit has called me through the gospel.' },
    { ref: 'Part 3', title: 'The Lord\'s Prayer', summary: 'Luther explains each of the seven petitions of the Lord\'s Prayer. The introduction (Our Father) establishes that prayer is addressed to God as Father on account of Christ. The petitions cover: hallowing God\'s name (right teaching and holy lives), God\'s kingdom coming (the Holy Spirit converting sinners), God\'s will being done (the destruction of the devil\'s work), daily bread (all temporal needs), forgiveness of sins (reciprocal forgiveness), deliverance from temptation, and deliverance from evil. The Doxology ascribes all things to God alone.' },
    { ref: 'Part 4', title: 'Holy Baptism', summary: 'Baptism is not simply water, but water used together with God\'s Word and by God\'s command. It works the forgiveness of sins, delivers from death and the devil, and gives eternal life. This is not accomplished by the water itself, but by the Word of God joined to the water. Faith trusts these words and promises of God. As for infant baptism: children should be brought to Christ and are to be baptized. It is the work of God through the ministry of the church.' },
    { ref: 'Part 5', title: 'Confession and Absolution', summary: 'Confession has two parts: acknowledging sins before God (from whom nothing is hidden) and receiving absolution from the pastor as from God himself. Luther lists the kinds of sins to confess to a pastor — especially those that trouble the conscience. He emphasizes that absolution spoken by the pastor is valid and certain, for it is spoken in Christ\'s stead and by his command, and should not be doubted.' },
    { ref: 'Part 6', title: 'The Lord\'s Supper', summary: 'The Lord\'s Supper is the true body and blood of our Lord Jesus Christ, under the bread and wine, given to eat and drink for us Christians. The benefit of eating and drinking is forgiveness of sins, life, and salvation — these are given through the words "given and shed for you for the forgiveness of sins." Reception worthily means to have faith in these words. The Supper is intended for the troubled conscience, not those who feel no need of it.' },
    { ref: 'Household Table', title: 'Table of Duties', summary: 'Luther appended a "Table of Duties" — a collection of Bible passages for various stations in life: bishops, pastors, and preachers; hearers; civil authorities; subjects; husbands; wives; parents; children; workers; employers; young persons; widows; and Christians in general. The Table reflects Luther\'s doctrine of vocation — that God calls every person to serve him faithfully in their earthly station.' },
  ],
};

export default doc;
