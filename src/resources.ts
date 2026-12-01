import { topicLinks } from './topic-links'
import type { Topic } from './syllabus'

export type Link = { label: string; url: string }
const youtube = (id: string) => 'https://www.youtube.com/playlist?list=' + id
const watch = (id: string) => 'https://www.youtube.com/watch?v=' + id
const gateOverflow = (path: string) => 'https://gateoverflow.in/exam/' + path

type Course = { primary: Link; alternate: Link; practice: Link }

function course(lecture: string, alternate: string, test: string): Course {
  return {
    primary: { label: 'Subject lecture playlist', url: youtube(lecture) },
    alternate: { label: 'NPTEL lectures', url: youtube(alternate) },
    practice: { label: 'GATE Overflow subject test', url: gateOverflow(test) },
  }
}

const courses: Record<string, Course> = {
  digital: course('PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm', 'PL803563859BF7ED8C', '33/go2017-digital-1'),
  coa: course('PLG9aCp4uE-s0xddCBjwMDnEVyc523WbA2', 'PLgHucKw979AvcnTpPNZMZyORdL5HvTr9m', '46/computer-architecture'),
  c: course('PLbE3-5DBkMUkATaUFgDIpBDbfnym0qvsQ', 'PLEAYkSg4uSQ2k6GwNhpgSHodGT8wfvgwu', '39/go2017-programming-1'),
  programming: course('PLIC0AxWOdm5BvHpI_AtPqqjoADnSqcYgp', 'PLBF3763AF2E1C572F', '52/data-structure-set-2'),
  algorithms: course('PLAXnLdrLnQpRcveZTtD644gM9uzYqJCwr', 'PL7DC83C6B3312DF1E', '37/go2017-algorithms-1'),
  toc: course('PLC36xJgs4dxGvebewU4z2CZYo-8nB93E7', 'PLbRMhDVUMngcwWkzVTm_kFH6JW4JCtAUM', '48/theory-of-computation'),
  compiler: course('PLEbnTDJUr_IcPtUXFy2b1sGRPsLFMghhS', 'PL54i8TI-dREaHgsBFNalWnz-bC9CZkOBb', '47/compiler-design'),
  os: course('PLG9aCp4uE-s17rFjWM8KchGlffXgOzzVP', 'PLyqSpQzTE6M9SYI5RqwFYtFYab94gJpWk', '32/go2017-os-1'),
  databases: course('PLG9aCp4uE-s0bu-I8fgDXXhVLO4qVROGy', 'PL-wVMhlYPDDkRQ0XrQ8IuslSiAWPpSfuJ', '50/database-systems'),
  networks: course('PLC36xJgs4dxHT-TxTy3U1slr5RaBJGaLd', 'PLbRMhDVUMngf-peFloB7kyiA40EptH1up', '49/computer-networks'),
  math: course('PLgMDNELGJ1Ca7hpEIYtWvMXKcTx88OD2O', 'PLgMDNELGJ1Ca7hpEIYtWvMXKcTx88OD2O', '438/discrete-mathematics-propositional-logic-test-1'),
  aptitude: {
    primary: { label: 'Anjali’s aptitude resource walkthrough', url: watch('IADuDzccEOI') },
    alternate: { label: 'Anjali’s aptitude resource walkthrough', url: watch('IADuDzccEOI') },
    practice: { label: 'General Aptitude test', url: gateOverflow('36/go2017-aptitude-1') },
  },
}

const mathLectures: Record<string, string> = {
  logic: 'PLIPZ2_p3RNHillKxh1_iFeZhy9MftHeWW',
  sets: 'PLIPZ2_p3RNHjHnhdkPWFAlcizVQJ8w4TX',
  'algebraic-structures': 'PLIPZ2_p3RNHhXves0XVa8d5O6F4rUi3KR',
  'graph-theory': 'PLIPZ2_p3RNHjQoj0k-BlI9zXE0QKdl-lI',
  combinatorics: 'PLIPZ2_p3RNHgm_UqwqckMxM68HS4BkjYY',
  'linear-algebra': 'PLIPZ2_p3RNHhGLQ1ZT37KLpBMAD90CM4_',
  calculus: 'PLEAYkSg4uSQ0q9CDkHkJGdUTQOgH1DLDj',
  probability: 'PLhLZ_zxDsyOIKbQfKFM05BLYRhUZ7JP-M',
}

const mathAlternates: Record<string, Link> = {
  combinatorics: { label: 'Recurrence relations playlist', url: youtube('PLIPZ2_p3RNHhhTH0o1JBMgscMUvxs4E_4') },
  'linear-algebra': { label: 'NPTEL Linear Algebra', url: youtube('PLFW6lRTa1g80fZ1giRbqbe_XdXPdkkyqY') },
  calculus: { label: 'Khan Academy Calculus 1', url: 'https://www.khanacademy.org/math/calculus-1' },
  probability: { label: 'NPTEL Probability', url: youtube('PLyqSpQzTE6M_JcleDbrVyPnE0PixKs2JE') },
}

const aptitudeLectures: Record<string, Link> = {
  verbal: { label: 'Verbal ability · GATE Wallah', url: watch('XMd2vdGheNk') },
  quantitative: { label: 'Percentages · GATE Wallah', url: watch('GtoT2IINc8U') },
  analytical: { label: 'Logical reasoning · GATE Wallah', url: watch('6nN3Uiim9EM') },
  spatial: { label: 'Spatial aptitude · GATE Wallah', url: watch('Sdm4k-gVLKg') },
}

const mathTests: Record<string, string> = {
  logic: '601/go-classes-2025-weekly-quiz-5-propositional-logic',
  sets: '605/go-classes-2025-weekly-quiz-8-set-theory',
  'algebraic-structures': '191/set-theory-%26-algebra-gate2020-previous-gate-1',
  'graph-theory': '69/graph-theory-previous-gate-1',
  combinatorics: '193/combinatorics-gate2020-previous-gate-1',
  'linear-algebra': '68/linear-algebra-previous-gate-1',
  calculus: '164/calculus-gate2020-previous-gate-1',
  probability: '67/probability-previous-gate-1',
}

const reviewPlaylists: Record<string, string> = {
  os: 'PLIPZ2_p3RNHixlIaarIXGPy-eggJQMxd_',
  coa: 'PLG9aCp4uE-s2qCKKu2XD3zDK-NFEvE91n',
  networks: 'PLIPZ2_p3RNHim3NUSNOb7ffyhaE5MSkmE',
  compiler: 'PLIPZ2_p3RNHjy3eH_qRImIs5dVUTpr9ga',
  toc: 'PLIPZ2_p3RNHhXeEdbXsi34ePvUjL8I-Q9',
  programming: 'PLG9aCp4uE-s3Rs4AjzG0VcXQCggmOJJ6W',
  algorithms: 'PLIPZ2_p3RNHjUCHdJp-_soSSmhgmO4i0T',
  databases: 'PLIPZ2_p3RNHh3otU-TnAK-GkqrvvOO33C',
}

export const sourceNotes: Link = { label: 'GATE CS reading library', url: 'https://static.gatecsmastery.com/study/' }
export const pyqBook: Link = { label: 'GATE Overflow PYQ books', url: 'https://github.com/GATEOverflow/GO-PDFs/releases/tag/gatecse-2025' }
export const resourceAuthor: Link = { label: 'Anjali’s resource guide', url: 'https://www.youtube.com/@anjc24' }
export const mockResources: Link[] = [
  { label: 'Official GATE 2027 mock links', url: 'https://gate2027.iitm.ac.in/mock_test_links' },
  { label: 'GATE Overflow full-length mock', url: gateOverflow('70/go-17-mock-1') },
  { label: 'GATE CS 2024 Set 1 as a mock', url: gateOverflow('594/gate-cse-2024-set-1-original-paper') },
  { label: 'GATE CS 2024 Set 2 as a mock', url: gateOverflow('595/gate-cse-2024-set-2-original-paper') },
]

export function resourcesFor(topic: Topic) {
  const id = topic.id
  const key = id === 'c-programming' || id === 'recursion' ? 'c' : topic.subject.id
  const selected = courses[key]
  const video = mathLectures[id]
    ? { label: topic.title + ' playlist', url: youtube(mathLectures[id]) }
    : aptitudeLectures[id] ?? selected.primary
  const alternate = mathAlternates[id] ?? selected.alternate
  const review = reviewPlaylists[key]
  return {
    video,
    videos: [video, alternate, ...(review ? [{ label: 'Revision and PYQ solutions playlist', url: youtube(review) }] : [])]
      .filter((link, index, links) => links.findIndex(candidate => candidate.url === link.url) === index),
    notes: topicLinks[id].notes,
    pyqs: topicLinks[id].pyqs,
    practice: mathTests[id] ? { label: topic.title + ' test', url: gateOverflow(mathTests[id]) } : selected.practice,
  }
}
