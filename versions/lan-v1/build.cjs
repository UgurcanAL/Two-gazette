// Builds the Laboratory Animals (Sage) submission from manuscript.txt.
// Citations: {{r:key,key}} -> superscript numbers in order of first citation (Sage Vancouver).
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Footer, PageNumber,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
} = require('docx');

const dir = __dirname;
const FONT = 'Times New Roman';
const SZ = 24; // 12 pt
const DOUBLE = 480;
const tp = JSON.parse(fs.readFileSync(path.join(dir, 'titlepage.json'), 'utf8'));

// ---------- references (Sage Vancouver) ----------
const R = {
  dir: 'European Parliament and Council of the European Union. Directive 2010/63/EU of 22 September 2010 on the protection of animals used for scientific purposes. *Off J Eur Union* 2010; L 276: 33–79.',
  reg2019: 'European Parliament and Council of the European Union. Regulation (EU) 2019/1010 of 5 June 2019 on the alignment of reporting obligations in the field of legislation related to the environment. *Off J Eur Union* 2019; L 170: 115–127.',
  screen: 'European Commission. Screening report Turkey: Chapter 12 – food safety, veterinary and phytosanitary policy. Brussels: European Commission, 2007.',
  council: 'Council of the European Union. Türkiye, https://www.consilium.europa.eu/en/policies/turkiye/ (accessed 18 December 2026).',
  aaalac: 'AAALAC International. Directory of accredited organizations, https://www.aaalac.org/accreditation/directory/directory-of-accredited-organizations-search-result/ (accessed 26 August 2026).',
  felasa: 'FELASA. Education & training, https://felasa.eu/education-training (accessed 26 August 2026).',
  olsson: 'Olsson IAS, Pinto da Silva S, Townend D, et al. Protecting animals and enabling research in the European Union: an overview of development and implementation of Directive 2010/63/EU. *ILAR J* 2017; 57: 347–357.',
  hajosi: 'Hajosi D and Grimm H. Mission impossible accomplished? A European cross-national comparative study on the integration of the harm-benefit analysis into law and policy documents. *PLoS One* 2024; 19: e0297375.',
  grimm2019: 'Grimm H, Olsson IAS and Sandøe P. Harm–benefit analysis – what is the added value? A review of alternative strategies for weighing harms and benefits as part of the assessment of animal research. *Lab Anim* 2019; 53: 17–27.',
  vogt: 'Vogt L, Reichlin TS, Nathues C, et al. Authorization of animal experiments is based on confidence rather than evidence of scientific rigor. *PLoS Biol* 2016; 14: e2000598.',
  milford: 'Milford A, De Clercq E, Louis-Maerten E, et al. How animal ethics committees make decisions – a scoping review of empirical studies. *PLoS One* 2025; 20: e0318570.',
  taylor2018: 'Taylor K. Recommendations to improve the EU non-technical summaries of animal experiments. *ALTEX* 2018; 35: 193–210.',
  taylor2024: 'Taylor K, Weber T and Rego Alvarez L. Have the non-technical summaries of animal experiments in Europe improved? An update. *ALTEX* 2024. DOI: 10.14573/altex.2310181.',
  busquet: 'Busquet F. New European Union statistics on laboratory animal use – what really counts! *ALTEX* 2020; 37: 167–186.',
  mcleod: 'McLeod C and Hobson-West P. Opening up animal research and science–society relations? A thematic analysis of transparency discourses in the United Kingdom. *Public Underst Sci* 2016; 25: 791–806.',
  pound: 'Pound P and Blaug R. Transparency and public involvement in animal research. *Altern Lab Anim* 2016; 44: 167–173.',
  luthi: 'Lüthi N, Rodriguez Perez C, Persson K, et al. Toward transparency on animal experimentation in Switzerland: seven recommendations for the provision of public information in Swiss law. *Animals* 2024; 14: 2154.',
  falkner: 'Falkner G and Treib O. Three worlds of compliance or four? The EU-15 compared to new member states. *J Common Mark Stud* 2008; 46: 293–313.',
  schimmel: 'Schimmelfennig F and Sedelmeier U. Governance by conditionality: EU rule transfer to the candidate countries of Central and Eastern Europe. *J Eur Public Policy* 2004; 11: 661–679.',
  zhelyazkova: 'Zhelyazkova A, Kaya C and Schrama R. Notified and substantive compliance with EU law in enlarged Europe: evidence from four policy areas. *J Eur Public Policy* 2017; 24: 216–238.',
  bovens: 'Bovens M. Analysing and assessing accountability: a conceptual framework. *Eur Law J* 2007; 13: 447–468.',
  golcu: 'Gölcü BM and Aksoy A. Avrupa Birliği ve Türkiye\'de deney hayvanları mevzuatına genel bir bakış [An overview of legislation on the use of experimental animals in the European Union and Turkey]. *Türkiye Klinikleri J Lab Anim* 2017; 1: 56–62.',
  demirel: 'Demirel B and Uluköy G. Hayvan refahı bakış açısı ile bilimsel çalışmalarda sucul omurgalı canlıların kullanımının mevzuat açısından incelenmesi [A legislative evaluation of the use of aquatic vertebrates in scientific research from an animal welfare perspective]. *Mediterr Fish Aquac Res* 2025; 8: 105–127.',
  erdogan2026: 'Erdoğan Boz B and Başağaç Gül RT. A study on ethical review processes of local ethics committees for animal experimentation in Türkiye. *Account Res* 2026; 33: 2487502.',
  erdoganposter: 'Erdoğan Boz B and Başağaç Gül RT. Türkiye\'de düzenlenen deney hayvanı kullanım sertifikası eğitimlerinin rakamsal analizi [A numerical analysis of laboratory animal use certificate trainings held in Türkiye]. Poster, 5th National Congress of Laboratory Animal Science, İstanbul, 14 September 2023.',
  koc: 'Koç Gültekin A. Evaluation of the regulatory structure of local animal experiments ethics committees at universities with faculties of veterinary medicine in Turkey. *Anim Health Prod Hyg* 2025; 14: 31–39.',
  law5199: 'Türkiye. Hayvanları Koruma Kanunu [Animal Protection Law], Law No. 5199 of 24 June 2004. *Resmî Gazete* No. 25509, 1 July 2004. Consolidated text, https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5199&MevzuatTur=1&MevzuatTertip=5 (accessed 18 December 2026).',
  law5996: 'Türkiye. Veteriner Hizmetleri, Bitki Sağlığı, Gıda ve Yem Kanunu [Law on Veterinary Services, Plant Health, Food and Feed], Law No. 5996 of 11 June 2010. *Resmî Gazete* No. 27610, 13 June 2010. Consolidated text, https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5996.pdf (accessed 28 September 2026).',
  law4982: 'Türkiye. Bilgi Edinme Hakkı Kanunu [Right to Information Law], Law No. 4982 of 9 October 2003. *Resmî Gazete* No. 25269, 24 October 2003.',
  welfare: 'Türkiye. Deneysel ve Diğer Bilimsel Amaçlar İçin Kullanılan Hayvanların Refah ve Korunmasına Dair Yönetmelik [Regulation on the welfare and protection of animals used for experimental and other scientific purposes]. *Resmî Gazete* No. 28141, 13 December 2011, as amended. Consolidated text, https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=15568&MevzuatTur=7&MevzuatTertip=5 (accessed 18 December 2026).',
  ecr: 'Türkiye. Hayvan Deneyleri Etik Kurullarının Çalışma Usul ve Esaslarına Dair Yönetmelik [Regulation on the working procedures and principles of animal experiment ethics committees]. *Resmî Gazete* No. 28914, 15 February 2014. Consolidated text, https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=19404&MevzuatTur=7&MevzuatTertip=5 (accessed 18 December 2026).',
  aquatic: 'Türkiye. Bilimsel Amaçlar İçin Kullanılan Sucul Omurgalı Canlıların Refah ve Korunmasına Dair Yönetmelik [Regulation on the welfare and protection of aquatic vertebrates used for scientific purposes]. *Resmî Gazete* No. 30751, 20 April 2019, as amended 2022 and 2024. Consolidated text, https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=31440&MevzuatTur=7&MevzuatTertip=5 (accessed 18 December 2026).',
  rd53: 'Spain. Real Decreto 53/2013, de 1 de febrero, por el que se establecen las normas básicas aplicables para la protección de los animales utilizados en experimentación y otros fines científicos, incluyendo la docencia. *Boletín Oficial del Estado* No. 34, 8 February 2013. Consolidated text, https://www.boe.es/buscar/act.php?id=BOE-A-2013-1337 (accessed 18 December 2026).',
  hadmek1014: 'Hayvan Deneyleri Merkezi Etik Kurulu (HADMEK). 2010–2014 yılları deney hayvanı kullanımı faaliyet raporu [Activity report on the use of experimental animals 2010–2014]. Ankara: Orman ve Su İşleri Bakanlığı, 2015.',
  hadmek1516: 'Hayvan Deneyleri Merkezi Etik Kurulu (HADMEK). 2015–2016 yılları faaliyet raporu [Activity report 2015–2016]. Ankara: Orman ve Su İşleri Bakanlığı, 2017.',
  hadmek17: 'Hayvan Deneyleri Merkezi Etik Kurulu (HADMEK). 2017 yılı hayvan deneyleri istatistik raporu [Statistical report on animal experiments 2017]. Ankara: Orman ve Su İşleri Bakanlığı, 2018.',
  hadmek1820: 'Hayvan Deneyleri Merkezi Etik Kurulu (HADMEK). 2018–2020 yılları faaliyet raporu [Activity report 2018–2020]. Ankara: Tarım ve Orman Bakanlığı, 2021.',
  hadmekcommittees: 'Hayvan Deneyleri Merkezi Etik Kurulu (HADMEK). Hayvan deneyleri yerel etik kurulları [Local animal experiment ethics committees], https://hadmek.tarimorman.gov.tr/Sayfa/Detay/645 (accessed 18 December 2026).',
  iyte: 'İzmir Yüksek Teknoloji Enstitüsü. İYTE Hayvan Deneyleri Yerel Etik Kurulu Yönergesi [Local animal experiment ethics committee rulebook]. İzmir: İYTE, 2014.',
  medipol: 'İstanbul Medipol Üniversitesi. Hayvan Deneyleri Yerel Etik Kurulu Yönergesi [Local animal experiment ethics committee rulebook], https://www.medipol.edu.tr/sites/default/files/2023-05/hadyek-yonerge.pdf (n.d.).',
  iuc: 'İstanbul Üniversitesi-Cerrahpaşa. Hayvan Deneyleri Yerel Etik Kurulu (İÜC-HADYEK) Yönergesi [Local animal experiment ethics committee rulebook]. İstanbul: İÜC, 2021.',
  deu: 'Dokuz Eylül Üniversitesi. Hayvan Deneyleri Yerel Etik Kurulu Çalışma Usul ve Esasları Yönergesi [Rulebook on the working procedures and principles of the local animal experiment ethics committee], https://tip.deu.edu.tr/wp-content/uploads/2020/07/DEU-HADYEK-YONERGE.doc (n.d.).',
  ibg: 'İzmir Biyotıp ve Genom Merkezi. İBG HADYEK başvuru kılavuzu / IBG-HADYEK application guideline, https://hadyek.ibg.edu.tr/ (n.d.).',
  grimmdussel: 'Grimm H and Dusseldorp M. The (re)turn of the 3Rs: an inquiry into the normative nature of Russell and Burch\'s principles of humane experimental technique. *Lab Anim* 2025; 59: 556–569.',
  izmirli: 'İzmirli S, Aldavood SJ, Yasar A, et al. Introducing ethical evaluation of the use of animals in experiments in the Near East. *Altern Lab Anim* 2010; 38: 331–336.',
  deldir2024: 'European Commission. Commission Delegated Directive (EU) 2024/1262 of 13 March 2024 amending Directive 2010/63/EU as regards the requirements for establishments and for the care and accommodation of animals, and as regards the methods of killing animals, https://eur-lex.europa.eu/eli/dir_del/2024/1262/oj (accessed 18 December 2026).',
};

// ---------- citation numbering ----------
const order = [];
function num(key) {
  if (!R[key]) throw new Error('missing ref ' + key);
  let i = order.indexOf(key);
  if (i < 0) { order.push(key); i = order.length - 1; }
  return i + 1;
}
function label(keys) {
  const ns = [...new Set(keys.map(num))].sort((a, b) => a - b);
  const out = []; let i = 0;
  while (i < ns.length) {
    let j = i;
    while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
    if (j - i >= 2) out.push(`${ns[i]}–${ns[j]}`);
    else for (let k = i; k <= j; k++) out.push(String(ns[k]));
    i = j + 1;
  }
  return out.join(',');
}

function runs(text, size = SZ) {
  const out = [];
  const re = /\{\{r:([^}]+)\}\}/g;
  let last = 0, m;
  const plain = (t) => t.split(/(\*[^*]+\*)/).filter(Boolean).forEach((p) => {
    if (p.startsWith('*') && p.endsWith('*')) out.push(new TextRun({ text: p.slice(1, -1), italics: true, size, font: FONT }));
    else out.push(new TextRun({ text: p, size, font: FONT }));
  });
  while ((m = re.exec(text))) {
    plain(text.slice(last, m.index));
    out.push(new TextRun({ text: label(m[1].split(',').map((k) => k.trim())), superScript: true, size, font: FONT }));
    last = re.lastIndex;
  }
  plain(text.slice(last));
  return out;
}

const para = (text, opts = {}) => new Paragraph({ alignment: AlignmentType.LEFT, spacing: { line: DOUBLE, after: 0 }, indent: opts.noIndent ? undefined : { firstLine: 567 }, children: runs(text) });
const h1 = (t) => new Paragraph({ keepNext: true, spacing: { before: 240, after: 0, line: DOUBLE }, children: [new TextRun({ text: t, bold: true, size: SZ, font: FONT })] });
const h2 = (t) => new Paragraph({ keepNext: true, spacing: { before: 120, after: 0, line: DOUBLE }, children: [new TextRun({ text: t, italics: true, size: SZ, font: FONT })] });
const labelled = (l, v) => new Paragraph({ spacing: { line: DOUBLE }, children: [new TextRun({ text: l + ' ', bold: true, size: SZ, font: FONT }), ...runs(v)] });

// ---------- tables ----------
const border = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const borders = { top: border, bottom: border, left: border, right: border };
const cell = (t, w, hdr) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, shading: hdr ? { type: ShadingType.CLEAR, color: 'auto', fill: 'E7E6E6' } : undefined, margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: [new Paragraph({ children: runs(t, 20) })] });
const table = (widths, header, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: [new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, widths[i], true)) }), ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i])) }))] });
const captions = [];
const caption = (t) => { captions.push(t); return new Paragraph({ keepNext: true, spacing: { before: 240, after: 120, line: DOUBLE }, children: runs(t) }); };

const STATS = [['2010', '270,307', '55,275'], ['2011', '201,606', '50,035'], ['2012', '173,152', '54,039'], ['2013', '167,634', '30,226'], ['2014', '213,366', '45,894'], ['2015', '386,745', '216,418'], ['2016', '451,914', '249,213'], ['2017', '265,109', '132,498'], ['2018', '236,297', '68,057'], ['2019', '213,641', '76,377'], ['2020', '209,212', '77,435']];
const TABLE_STATS = () => [caption('Table 1. Animals used for scientific purposes in Türkiye, 2010–2020, as reported by HADMEK (figures read from the reports\' charts).{{r:hadmek1014,hadmek1516,hadmek17,hadmek1820}}'), table([1400, 2200, 2200], ['Year', 'Animals used', 'Of which fish'], STATS), new Paragraph({ spacing: { after: 120 }, children: [] })];
const DIV = [
  ['Independence of evaluation and authorisation', 'Competent authority; delegated bodies free of any conflict of interests (arts. 38(4), 59(1)).', 'In-house committee evaluates and authorises; chair and veterinarian are employees; two independent members (one on aquatic committees).', 'Impartiality rests on lay members and central review on appeal.'],
  ['Severe, long-lasting pain', 'Prohibited unless the Member State adopts a provisional measure notified to the Commission (arts. 15(2), 55(3)).', 'Any local committee may allow it case by case; retrospective assessment; no specific notification to the Ministry or HADMEK.', 'A state measure in the Union is a local decision in Türkiye.'],
  ['Aquatic inspection', 'At least one third of users inspected each year (art. 34(3)).', 'Aquatic Regulation omits the one-third floor.', 'Weakest rule for the largest group of animals used.'],
  ['Transparency', 'Summaries submitted for publication in an EU database (art. 43(3)); annual statistics public (art. 54(2)); five-yearly implementation information, including inspections, published (art. 54(1)).', 'Summaries published only if the Ministry creates a database; statistics end in 2020; no duty to publish inspection data; confidentiality provisions.', 'National equivalents of all three duties could be adopted without membership.'],
  ['Personnel', 'Training before any of four functions (art. 23, Annex V).', 'Experience can replace training for managers; doctorate exemption for aquatic work; veterinarian-centred roles.', 'Looser on training, stricter on profession.'],
  ['Sanctions', 'Effective, proportionate and dissuasive (art. 60).', 'Fixed per-animal administrative fines (Laws No. 5996 and 5199); no criminal offence for experimental use.', 'Dissuasive effect uneven across offenders.'],
];
const TABLE_DIV = () => [caption('Table 2. Divergences between Directive 2010/63/EU (as amended) and Turkish law.'), table([1700, 2400, 2700, 1900], ['Issue', 'Directive 2010/63/EU', 'Turkish law', 'Assessment'], DIV), new Paragraph({ spacing: { after: 120 }, children: [] })];

const DECL = [
  ['Acknowledgements', 'The author used Claude (Anthropic), a generative AI tool, for literature searching and screening, reference checking, and drafting and editing the text. The author reviewed the output against the cited sources and takes full responsibility for the content.'],
  ['Ethical considerations', 'Not applicable. The study analysed published legal texts, official reports and literature, and involved no animals or human participants.'],
  ['Consent to participate', 'Not applicable.'],
  ['Consent for publication', 'Not applicable.'],
  ['Declaration of conflicting interest', 'The author declared no potential conflicts of interest with respect to the research, authorship, and/or publication of this article.'],
  ['Funding', 'The author received no financial support for the research, authorship, and/or publication of this article.'],
  ['Data availability', 'All sources analysed are publicly available at the addresses given in the references. No new data were generated.'],
];

// ---------- parse ----------
const src = fs.readFileSync(path.join(dir, 'manuscript.txt'), 'utf8');
const blocks = src.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
const kids = [];
const count = { abstract: 0, body: 0, captions: 0, refs: 0, decl: 0 };
const words = (t) => t.replace(/\{\{r:[^}]+\}\}/g, '').split(/\s+/).filter(Boolean).length;
for (const b of blocks) {
  if (b.startsWith('#TITLE ')) {
    kids.push(new Paragraph({ spacing: { after: 240, line: DOUBLE }, children: [new TextRun({ text: b.slice(7), bold: true, size: 28, font: FONT })] }));
  } else if (b === '#AUTHOR') {
    kids.push(para(`${tp.author}`, { noIndent: true }), para(tp.affiliation, { noIndent: true }), para(`ORCID: ${tp.orcid}`, { noIndent: true }), para(`Corresponding author: ${tp.author}, ${tp.email}`, { noIndent: true }));
  } else if (b.startsWith('#ABSTRACT ')) {
    count.abstract = words(b.slice(10));
    kids.push(h1('Abstract'), para(b.slice(10), { noIndent: true }));
  } else if (b.startsWith('#KEYWORDS ')) {
    kids.push(labelled('Keywords:', b.slice(10)));
  } else if (b === '#TABLE_STATS') kids.push(...TABLE_STATS());
  else if (b === '#TABLE_DIVERGENCES') kids.push(...TABLE_DIV());
  else if (b === '#DECLARATIONS') {
    kids.push(h1('Statements and declarations'));
    for (const [h, t] of DECL) { kids.push(h2(h), para(t, { noIndent: true })); count.decl += words(t); }
  } else if (b.startsWith('### ')) { kids.push(h2(b.slice(4))); count.body += words(b.slice(4)); }
  else if (b.startsWith('## ')) { kids.push(h1(b.slice(3))); count.body += words(b.slice(3)); }
  else { kids.push(para(b.replace(/\n/g, ' '))); count.body += words(b); }
}
kids.push(h1('References'));
order.forEach((k, i) => {
  kids.push(new Paragraph({ spacing: { line: DOUBLE }, indent: { left: 567, hanging: 567 }, children: runs(`${i + 1}.\t${R[k]}`) }));
  count.refs += words(R[k]) + 1;
});
count.captions = captions.reduce((a, c) => a + words(c), 0);
const unused = Object.keys(R).filter((k) => !order.includes(k));

const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], size: SZ, font: FONT })] })] });
const doc = new Document({
  creator: tp.author, title: 'Faithful on paper, unobservable in practice',
  styles: { default: { document: { run: { font: FONT, size: SZ } } } },
  sections: [{ properties: { page: { margin: { top: 2835, bottom: 2835, left: 1701, right: 1701 } } }, footers: { default: footer }, children: kids }],
});
Packer.toBuffer(doc).then((buf) => fs.writeFileSync(path.join(dir, 'Two_Gazettes_LAN_manuscript.docx'), buf));
const total = count.abstract + count.body + count.captions + count.refs;
console.log(JSON.stringify({ ...count, counted_total: total, limit: 5500, references: order.length, unused }, null, 0));
