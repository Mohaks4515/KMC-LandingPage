import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const universitiesSeed = JSON.parse(
  readFileSync(join(__dirname, 'universities.json'), 'utf8')
);

export const countriesSeed = [
  {
    slug: 'russia',
    name: 'Russia',
    tagline: 'Centuries-old state medical universities with strong clinical training and English-medium programs.',
    introduction:
      'Russia hosts some of the oldest and most respected public medical universities in Eurasia. With 10+ featured institutions across Moscow, Kazan, Ufa, Kursk, Orenburg, Perm, Tver, and Grozny, Indian students benefit from structured clinical rotations, modern simulation labs, and dedicated international student support.',
    whyStudy: [
      'State-funded public medical universities with long academic legacies (dating back to 1755–1972)',
      'English-medium General Medicine (MD/MBBS-equivalent) programs for international cohorts',
      'Extensive multi-hospital clinical bases with high patient inflow',
      'Zero donation or capitation fee admission process through transparent counselling',
      'Established Indian student communities and Indian mess coordination at major campuses',
    ],
    eligibility: [
      'Minimum 50% aggregate in Physics, Chemistry, and Biology in 10+2 (40% for reserved categories as per NMC rules)',
      'Valid NEET-UG qualification required for Indian students intending to practise in India',
      'Minimum age 17 years on or before 31st December of the admission year',
      'Valid Indian passport and medical fitness certificate',
    ],
    requiredDocuments: [
      '10th and 12th standard marksheets and passing certificates',
      'NEET-UG scorecard',
      'Valid passport (minimum 18 months validity recommended)',
      'Passport-size photographs (white background)',
      'Medical fitness and HIV negative certificate (for visa issuance)',
      'Official University Invitation Letter & Visa Application documents',
    ],
    feeStructureNote:
      'Editable Fee Placeholder: Tuition, hostel, and medical insurance fees vary across Russian federal and state medical universities. Request the official university-wise 2026 fee sheet from a KMC Edutech counsellor.',
    hostelAccommodation:
      'University-managed dormitories with 24/7 security, heating for winter months, shared furnished rooms, laundry areas, and access to Indian mess facilities at key partner campuses.',
    studentLifestyle:
      'Major university cities such as Moscow, Kazan, Ufa, Kursk, and Orenburg offer reliable public transit, cultural diversity, winter-ready infrastructure, and active Indian student associations.',
    durationSummary: '6 Years (including clinical training)',
    mediumSummary: 'English / Bilingual clinical exposure',
    faqs: [
      {
        question: 'Is an MBBS-equivalent degree from Russia valid in India?',
        answer:
          'Graduates from WDOMS-listed Russian universities meeting NMC Foreign Medical Graduate Licentiate (FMGL) norms are eligible to appear for the licensing examination (FMGE/NExT) in India.',
      },
      {
        question: 'Are classes taught in English in Russian medical universities?',
        answer:
          'Yes, KMC guides students toward full English-medium programs while basic Russian is taught alongside for clinical patient interaction from year 3 onwards.',
      },
    ],
    heroImage: 'https://kmcedutech.com/wp-content/uploads/2026/04/I.M.-Sechenov-First-Moscow-State-Medical-University.webp',
    order: 1,
  },
  {
    slug: 'georgia',
    name: 'Georgia',
    tagline: 'European-standard medical education in Tbilisi, Batumi, and Kutaisi with full English instruction.',
    introduction:
      'Georgia has emerged as a preferred European destination for Indian medical aspirants seeking English-medium MD programs aligned with ECTS/Bologna standards. KMC Edutech features 4 leading public universities in Tbilisi, Batumi, and Kutaisi.',
    whyStudy: [
      'Full 6-year English-medium instruction throughout pre-clinical and clinical years',
      'European Credit Transfer System (ECTS) curriculum alignment',
      'Safe, welcoming cities with mild climate and modern urban connectivity',
      'High focus on USMLE/PLAB/NExT-oriented clinical problem-solving',
    ],
    eligibility: [
      'Minimum 50% in PCB in 10+2 (40% for reserved categories)',
      'Qualified NEET-UG score mandatory for Indian students',
      'Minimum age 17 years in the year of admission',
      'English proficiency demonstrated during university admission interview',
    ],
    requiredDocuments: [
      '10th and 12th transcripts with apostille/verification support',
      'NEET-UG scorecard',
      'Valid passport',
      'University admission interview clearance & offer letter',
      'Financial sponsorship / bank statement and student visa file',
    ],
    feeStructureNote:
      'Editable Fee Placeholder: Georgian state universities maintain transparent semester-wise tuition schedules. Contact KMC Edutech for verified 2026 tuition and living expense estimates.',
    hostelAccommodation:
      'Student hostels and verified private apartments near campuses in Tbilisi, Batumi, and Kutaisi, with Indian tiffin/mess options available.',
    studentLifestyle:
      'Georgia offers European student life, walkable historic neighborhoods, reliable Wi-Fi, mild Black Sea and Caucasus climates, and convenient flight connectivity to India.',
    durationSummary: '6 Years (MD / MBBS Equivalent)',
    mediumSummary: 'English Medium',
    faqs: [
      {
        question: 'Do Georgian medical universities teach completely in English?',
        answer:
          'Yes, the featured MD programs in Georgia are delivered in English for international cohorts, alongside foundational Georgian language sessions for clinical communication.',
      },
    ],
    heroImage: 'https://kmcedutech.com/wp-content/uploads/2026/04/Tbilisi-State-Medical-University.webp',
    order: 2,
  },
  {
    slug: 'kyrgyzstan',
    name: 'Kyrgyzstan',
    tagline: 'Cost-effective Central Asian medical universities with large Indian student cohorts and dedicated support.',
    introduction:
      'Kyrgyzstan is one of the most accessible MBBS abroad destinations for Indian families. With KMC Edutech’s registered presence in Kyrgyzstan and official partnership with Kyrgyz National University, students receive direct on-ground support in Bishkek, Osh, and Jalal-Abad.',
    whyStudy: [
      'Direct KMC Edutech registration and local coordination in Kyrgyzstan',
      'Official exclusive partnership with Kyrgyz National University (as stated on kmcedutech.com)',
      'Budget-friendly tuition and living expenses with zero donation',
      'Dedicated Indian mess and separate boys’ and girls’ hostels with 24x7 security',
    ],
    eligibility: [
      '50% aggregate in PCB in 10+2 (40% for reserved categories)',
      'Valid NEET qualification',
      'Minimum age 17 years by 31st December of admission year',
    ],
    requiredDocuments: [
      '10th & 12th marksheets',
      'NEET-UG qualification scorecard',
      'Valid passport',
      'Passport photographs & medical certificate',
      'E-visa & invitation documentation coordinated by KMC',
    ],
    feeStructureNote:
      'Editable Fee Placeholder: Kyrgyzstan offers some of the most affordable annual tuition and hostel packages. Request the latest verified fee chart from KMC Edutech.',
    hostelAccommodation:
      'Separate boys and girls hostels with wardens, CCTV security, Wi-Fi, and home-style Indian mess facilities managed with local KMC coordinators.',
    studentLifestyle:
      'Short flight duration from Delhi (~3.5 hours), welcoming local culture, affordable daily living, and large Indian medical student communities in Bishkek and Osh.',
    durationSummary: '6 Years (including internship)',
    mediumSummary: 'English Medium',
    faqs: [
      {
        question: 'How does KMC support students in Kyrgyzstan after arrival?',
        answer:
          'KMC provides airport pickup, hostel allocation, Indian mess setup, SIM/registration assistance, and 5+1 year local coordinator support for students and parents.',
      },
    ],
    heroImage: 'https://kmcedutech.com/wp-content/uploads/2026/04/Kyrgyz-National-University.webp',
    order: 3,
  },
  {
    slug: 'kazakhstan',
    name: 'Kazakhstan',
    tagline: 'Modern Central Asian medical hubs in Almaty, Astana, Semey, and Aktobe with simulation-led training.',
    introduction:
      'Kazakhstan combines modern urban infrastructure with globally ranked universities like Al-Farabi Kazakh National University, KazNMU, and Astana Medical University. KMC Edutech holds official registration in Kazakhstan to assist students seamlessly.',
    whyStudy: [
      'Modern medical simulation centers and multi-specialty teaching hospitals',
      'Globally ranked national universities in Almaty and Astana',
      'Officially registered KMC support structure and transparent admission processing',
      'Short direct flight connectivity from New Delhi to Almaty',
    ],
    eligibility: [
      '50% PCB in 10+2 (40% for reserved categories)',
      'Valid NEET-UG score',
      'Age 17+ by December 31 of admission year',
    ],
    requiredDocuments: [
      '10th and 12th certificates',
      'NEET scorecard',
      'Valid passport',
      'Medical clearance & invitation/visa paperwork',
    ],
    feeStructureNote:
      'Editable Fee Placeholder: Confirm 5-year vs 6-year program structure (per latest NMC guidelines including internship) and official annual fees with our counselling desk.',
    hostelAccommodation:
      'Modern university hostels in Almaty, Astana, Semey, and Aktobe with heating, study rooms, and Indian dining arrangements.',
    studentLifestyle:
      'Almaty and Astana offer clean urban transit, vibrant multicultural student campuses, and safe residential neighborhoods.',
    durationSummary: '5–6 Years (verify NMC internship alignment during counselling)',
    mediumSummary: 'English Medium',
    faqs: [
      {
        question: 'Which cities in Kazakhstan have featured KMC partner universities?',
        answer:
          'Featured institutions are located in Almaty (KazNMU, Al-Farabi, Caspian), Astana (AMU), Semey (Semey Medical University), and Aktobe (West Kazakhstan Marat Ospanov Medical University).',
      },
    ],
    heroImage: 'https://kmcedutech.com/wp-content/uploads/2026/04/Kazakh-National-Medical-University.webp',
    order: 4,
  },
  {
    slug: 'uzbekistan',
    name: 'Uzbekistan',
    tagline: 'Rapidly growing medical education hub in Tashkent, Samarkand, Bukhara, and Fergana.',
    introduction:
      'Uzbekistan features respected historic medical universities such as Samarkand State Medical University (founded 1930) and Tashkent Medical Academy alongside affordable living costs and culturally warm hospitality for Indian students.',
    whyStudy: [
      'Established state medical universities in Tashkent, Samarkand, Bukhara, and Fergana',
      'English-medium instruction with structured FMGE/NExT-oriented academic support',
      'Culturally familiar cuisine, hospitable communities, and short travel time from India',
      'Transparent, donation-free admission pathway',
    ],
    eligibility: [
      'Minimum 50% in PCB in 10+2 (40% for reserved categories)',
      'NEET-UG qualification mandatory',
      'Age 17+ in the admission year',
    ],
    requiredDocuments: [
      '10th and 12th marksheets',
      'NEET scorecard',
      'Passport & photographs',
      'Medical fitness documents and visa invitation',
    ],
    feeStructureNote:
      'Editable Fee Placeholder: Tuition and hostel charges vary between Tashkent, Samarkand, Bukhara, and Fergana. Request our official Uzbekistan fee comparison sheet.',
    hostelAccommodation:
      'On-campus student hostels with separate wings, security, and Indian mess arrangements.',
    studentLifestyle:
      'Rich Silk Road heritage, low cost of living, safe campuses, and convenient direct flights from Delhi to Tashkent.',
    durationSummary: '6 Years (including clinical internship)',
    mediumSummary: 'English Medium',
    faqs: [
      {
        question: 'Is Indian food easily available in Uzbekistan?',
        answer:
          'Yes, KMC coordinates Indian mess facilities at partner hostels in Tashkent, Samarkand, Bukhara, and Fergana, alongside widely available vegetarian and familiar local foods.',
      },
    ],
    heroImage: 'https://kmcedutech.com/wp-content/uploads/2026/04/Samarkand-State-Medical-University.webp',
    order: 5,
  },
  {
    slug: 'nepal',
    name: 'Nepal',
    tagline: 'Closest cultural, dietary, and medical curriculum alignment to India across Kathmandu, Lalitpur, Dang, and Jumla.',
    introduction:
      'Nepal offers an MBBS curriculum, textbook ecosystem, disease profile, and clinical environment remarkably similar to India—with zero visa requirement for Indian citizens and direct cultural familiarity.',
    whyStudy: [
      'Curriculum and clinical disease spectrum closely aligned with Indian MBBS & NExT/FMGE',
      'No passport/visa barriers for Indian citizens (valid Indian ID/passport accepted per norms)',
      'Renowned public academies including IOM (Tribhuvan University), Patan Academy, NAMS, Karnali, and Rapti',
      'Familiar Indian-subcontinent climate, food, and language comfort',
    ],
    eligibility: [
      '50% aggregate in PCB in 10+2',
      'NEET-UG qualification + Medical Education Commission (MEC) Nepal entrance/matching norms as applicable',
      'Minimum age 17 years',
    ],
    requiredDocuments: [
      '10th and 12th marksheets & migration/character certificates',
      'NEET-UG scorecard and MEC eligibility documentation',
      'Valid Indian Passport / Citizenship ID',
      'Passport photographs',
    ],
    feeStructureNote:
      'Editable Fee Placeholder: Nepal MBBS fees are regulated under Nepal Medical Education Commission norms. Consult KMC Edutech for updated installment schedules.',
    hostelAccommodation:
      'Campus hostels and supervised residential facilities in Kathmandu, Lalitpur, Dang, and Jumla with familiar food.',
    studentLifestyle:
      'Seamless cultural transition, proximity to Indian families, and high clinical exposure in busy tertiary teaching hospitals.',
    durationSummary: '5.5 Years (4.5 years academics + 1 year internship)',
    mediumSummary: 'English Medium',
    faqs: [
      {
        question: 'Do Indian students need a student visa for MBBS in Nepal?',
        answer:
          'Indian citizens do not require a traditional visa to study in Nepal, though MEC entrance/registration and valid identity/academic documents are mandatory.',
      },
    ],
    heroImage: 'https://kmcedutech.com/wp-content/uploads/2026/04/Institute-of-Medicine.webp',
    order: 6,
  },
];

export const testimonialsSeed = [
  {
    name: 'Dr. Mahendra Pratap',
    location: 'Jaisalmer, Rajasthan',
    university: 'Partner Government Medical University',
    country: 'Kyrgyzstan',
    quote:
      'I want to thank KMC Edutech for all support and guidance. They helped us throughout our study time. Special thanks to Dr. Jagdish Choudhary & Mr. Jodharam Bijaraniya for guiding us to a reputed government university.',
    rating: 5,
    order: 1,
  },
  {
    name: 'Dr. Ravi Meena',
    location: 'Jaipur, Rajasthan',
    university: 'Partner Medical University',
    country: 'Russia',
    quote:
      'My parents were unsure about studying MBBS abroad, but KMC Edutech guided us clearly about the no-donation policy, university options, and the full admission journey with complete transparency.',
    rating: 5,
    order: 2,
  },
  {
    name: 'Dr. Farooqui Alfia',
    location: 'Maharashtra',
    university: 'Partner Medical University',
    country: 'Kazakhstan',
    quote:
      'When I wanted to pursue medicine abroad, KMC Edutech gave clear information about recognized international universities, documentation, and hostel life so I could start my MBBS confidently.',
    rating: 5,
    order: 3,
  },
  {
    name: 'Dr. Jhanvee Patidar',
    location: 'Madhya Pradesh',
    university: 'Partner Medical University',
    country: 'Georgia',
    quote:
      'Studying in a new country broadened my perspective. KMC Edutech stayed in touch with our family from initial counselling through campus settlement and clinical semesters.',
    rating: 5,
    order: 4,
  },
];

export const websiteContentSeed = {
  key: 'global',
  companyName: 'KMC Edutech Pvt. Ltd.',
  brandShortName: 'KMC Edutech',
  cinNumber: 'U85303RJ2026PTC111059',
  phone: '+91-7597303597',
  whatsappNumber: '917597303597',
  email: 'egmsedu@gmail.com',
  address: '10, Sukh Vihar, 2nd Floor, Main Gurjar Ki Thadi Chouraha, Jaipur - 302019, Rajasthan, India',
  announcementBanner: {
    text: 'MBBS Abroad Admissions Open — Study in Recognized Medical Universities Across 6 Countries | Zero Donation Guidance',
    isActive: true,
  },
  hero: {
    headline: 'Your Dream of Becoming a Doctor Starts Here.',
    subheadline:
      'Explore global medical education opportunities with expert admission guidance, university selection and dedicated student support.',
    primaryCta: 'Book Free Counselling',
    secondaryCta: 'Explore Destinations',
  },
  stats: [
    {
      label: 'Students Guided (Editable)',
      value: '1,800+',
      note: 'Reported on kmcedutech.com; editable from CRM Settings',
    },
    {
      label: 'Featured Universities',
      value: '35+',
      note: 'Across 6 primary MBBS destinations',
    },
    {
      label: 'Partner Destinations',
      value: '6',
      note: 'Russia, Georgia, Kyrgyzstan, Kazakhstan, Uzbekistan, Nepal',
    },
    {
      label: 'Student Support Ecosystem',
      value: '5+1 Yrs',
      note: 'Counselling through hostel, local support & licensing awareness',
    },
  ],
  leadership: [
    {
      name: 'Dr. Jagdish Choudhary',
      role: 'Director (Abroad Affairs)',
      message:
        'Choosing the right medical university is one of the most important decisions in a student’s life. At KMC, we are committed to providing access to medical universities that offer strong education, practical training, and world-class facilities while paying equal attention to overall student development.',
      image: '',
    },
    {
      name: 'Mr. Jodharam Bijaraniya',
      role: 'Director (India Affairs)',
      message:
        'Medical education offers a wide range of opportunities, and choosing the right path requires proper guidance. At KMC, we focus on empowering students with transparent information, zero donation pressure, and continuous parent-aware support.',
      image: '',
    },
  ],
  about: {
    headline: "We Don't Just Process Admissions. We Build Doctors.",
    overview:
      'KMC Edutech Pvt. Ltd. (CIN: U85303RJ2026PTC111059) is a Jaipur-based international medical education consultancy dedicated to helping Indian MBBS aspirants and their families navigate overseas medical admissions with clarity, transparency, and ongoing care.',
    vision:
      'To empower deserving medical aspirants across India with honest, recognition-aware access to global medical universities without donation pressure or hidden barriers.',
    mission:
      'To provide end-to-end admission guidance—from NEET profile evaluation and university shortlisting to documentation, visa processing, pre-departure travel, hostel coordination, and 5+1 year student support abroad.',
    counsellingApproach:
      'Every family receives profile-based counselling aligned with budget, NEET qualification status, NMC guidelines, medium of instruction, clinical exposure, and safety considerations—never one-size-fits-all sales pitches.',
    supportEcosystem:
      'Our team stays connected beyond admission letters: coordinating airport pickup, separate boys and girls hostel arrangements, Indian mess options, local coordinators abroad, and early FMGE/NExT awareness.',
  },
  services: [
    {
      slug: 'university-selection',
      title: 'University Selection',
      eyebrow: 'Shortlist with clarity',
      shortDescription:
        'Country and university shortlisting based on WDOMS/NMC recognition norms, English medium instruction, city safety, clinical base, and total family budget.',
      fullDescription:
        'Selecting the right university determines your entire 6-year medical education and post-graduation licensing path. Our counsellors evaluate your NEET score, academic marks, climate preference, and financial plan to shortlist verified public medical universities across Russia, Georgia, Kyrgyzstan, Kazakhstan, Uzbekistan, and Nepal.',
      highlights: [
        'Side-by-side comparison across 35+ universities in 6 countries',
        'Verification against WDOMS, WHO, and NMC FMGL eligibility norms',
        'Transparent breakdown of tuition, hostel, and living costs without hidden fees',
      ],
      icon: 'Building2',
    },
    {
      slug: 'admission-processing',
      title: 'Admission Processing',
      eyebrow: 'Step-wise admission',
      shortDescription:
        'Direct application submission, offer letter tracking, and official university invitation coordination with transparent stage-by-stage updates.',
      fullDescription:
        'We handle the complete admission lifecycle directly with university international departments—preparing application dossiers, coordinating eligibility assessments, securing official Admission Confirmation / Invitation Letters, and keeping parents informed at every milestone.',
      highlights: [
        'Zero donation and zero capitation fee policy',
        'Direct university admission dossier submission',
        'Real-time tracking from offer letter to official ministry invitation',
      ],
      icon: 'FileCheck2',
    },
    {
      slug: 'documentation-assistance',
      title: 'Documentation Assistance',
      eyebrow: 'Error-free paperwork',
      shortDescription:
        'Complete checklist management, apostille/attestation coordination, academic translation, and pre-submission document verification.',
      fullDescription:
        'Incomplete or improperly attested documents are the primary cause of admission and visa delays. Our documentation specialists guide families through 10th/12th marksheet verification, MEA apostille, notarized translations, NEET scorecard checks, and passport readiness.',
      highlights: [
        'Country-specific document checklist and timeline tracking',
        'MEA apostille, notarization, and certified translation support',
        'Pre-submission audit to prevent embassy or university rejections',
      ],
      icon: 'FolderCheck',
    },
    {
      slug: 'visa-assistance',
      title: 'Visa Assistance',
      eyebrow: 'Embassy & e-visa guidance',
      shortDescription:
        'End-to-end student visa filing, embassy appointment coordination, sponsorship documentation, and pre-visa interview readiness.',
      fullDescription:
        'Whether applying for a Russian or Georgian embassy visa or Central Asian student e-visas, KMC coordinates invitation matching, medical fitness test guidance, embassy form filing, and mock interview briefings so your travel timeline stays on track.',
      highlights: [
        'Embassy & e-visa dossier preparation and verification',
        'Medical & HIV clearance guidance aligned with host-country rules',
        'Clear tracking from visa submission to passport stamping',
      ],
      icon: 'ShieldCheck',
    },
    {
      slug: 'travel-airport-pickup',
      title: 'Travel & Airport Pickup',
      eyebrow: 'From India to campus',
      shortDescription:
        'Group departure planning, flight coordination, pre-departure orientation, and guaranteed airport reception by local KMC representatives.',
      fullDescription:
        'Traveling abroad for the first time can feel overwhelming for students and parents alike. KMC organizes student departure batches, hosts comprehensive pre-departure briefings on packing, forex, and weather, and ensures local team pickup right at the destination airport.',
      highlights: [
        'Pre-departure orientation for both students and parents',
        'Coordinated student group flights from major Indian airports',
        'Dedicated airport pickup and safe transfer to university hostels',
      ],
      icon: 'PlaneTakeoff',
    },
    {
      slug: 'accommodation-support',
      title: 'Accommodation Support',
      eyebrow: 'Safe hostels & Indian mess',
      shortDescription:
        'Arrangement of safe, separate boys’ and girls’ hostels, wardens, winter heating, local registration, and Indian mess facilities.',
      fullDescription:
        'A comfortable and secure living environment is essential for medical studies. We help students settle into university-approved hostels with 24x7 security, furnished rooms, high-speed internet, and home-style Indian vegetarian and non-vegetarian food options.',
      highlights: [
        'Separate boys’ and girls’ hostel allocations with security',
        'Indian mess coordination for nutritious daily meals',
        'Immediate assistance with local SIM cards, bank accounts & police registration',
      ],
      icon: 'Home',
    },
    {
      slug: 'career-counselling',
      title: 'Career Counselling',
      eyebrow: 'Profile-first guidance',
      shortDescription:
        'Honest NEET & academic evaluation for students and parents before choosing an MBBS abroad pathway, plus FMGE/NExT readiness planning.',
      fullDescription:
        'Before committing to any university, our senior counsellors sit with students and parents to evaluate NEET scores, long-term career goals (India practice via NExT, USMLE, PLAB, or PG abroad), and budget feasibility without any sales pressure.',
      highlights: [
        'One-on-one parent-inclusive counselling sessions (online & Jaipur office)',
        'Clear explanation of NMC regulations and licensing pathways',
        'Honest eligibility review before any financial commitment',
      ],
      icon: 'Compass',
    },
    {
      slug: 'student-support',
      title: 'Student Support',
      eyebrow: '5+1 year care ecosystem',
      shortDescription:
        'Continuous 5+1 year academic, wellness, parent communication, and FMGE/NExT preparation support throughout the medical degree.',
      fullDescription:
        'Our relationship begins—not ends—when classes start. Through local coordinators in host countries and our Jaipur headquarters, KMC provides ongoing academic check-ins, emergency assistance, parent progress updates, and structured FMGE/NExT licensing awareness.',
      highlights: [
        'Dedicated local student coordinators in destination countries',
        'Direct parent support desk for peace of mind back home',
        'Early FMGE / NExT academic planning and peer mentorship',
      ],
      icon: 'HeartHandshake',
    },
  ],
  faqs: [
    {
      question: 'Is an MBBS degree from abroad valid in India?',
      answer:
        'Yes. Universities recommended by KMC Edutech are selected keeping WDOMS listing, WHO recognition, and NMC Foreign Medical Graduate Licentiate (FMGL) eligibility rules in mind. Graduates must clear India’s licensing examination (FMGE/NExT) as per current NMC regulations to practise in India.',
    },
    {
      question: 'Do I need NEET qualification to study MBBS abroad?',
      answer:
        'Yes. Qualifying NEET-UG is mandatory for Indian citizens seeking MBBS admission abroad if they intend to practise medicine in India after graduation.',
    },
    {
      question: 'Does KMC Edutech charge any donation or capitation fee?',
      answer:
        'No. KMC Edutech follows a strict zero-donation policy. Tuition and hostel fees are paid transparently according to university norms.',
    },
    {
      question: 'How does KMC help parents stay confident about student safety and food?',
      answer:
        'We guide students to campuses with separate boys’ and girls’ hostels, 24x7 security, Indian mess facilities, airport pickup, and local coordinators who bridge communication with parents in India.',
    },
    {
      question: 'How does KMC support FMGE / NExT preparation?',
      answer:
        'We guide students on academic discipline from Year 1, connect them with structured licensing-exam study awareness, and prioritize universities with strong English-medium clinical training.',
    },
    {
      question: 'When should I start my MBBS abroad application?',
      answer:
        'Most partner universities have their primary September/October intake. Starting counselling immediately after NEET ensures smooth shortlisting, timely invitation letters, and stress-free visa processing.',
    },
  ],
  blogs: [
    {
      slug: 'mbbs-abroad-after-neet-2026-jaipur-students',
      title: 'MBBS Abroad After NEET 2026: Best Countries for Indian Students',
      excerpt:
        'A clear MBBS abroad after NEET 2026 guide covering country shortlisting, NMC eligibility, required documents, and transparent counselling support.',
      category: 'Admissions Guide',
      publishedAt: '2026-05-19',
      readTime: '6 min read',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/students-in-group.webp',
      content:
        'Choosing MBBS abroad after NEET requires looking beyond marketing brochures. Students and parents should evaluate WDOMS listing, duration alignment with NMC rules, English-medium continuity across clinical years, hostel safety, Indian food availability, and total 6-year cost without hidden charges. Across Russia, Georgia, Kyrgyzstan, Kazakhstan, Uzbekistan, and Nepal, each destination serves a distinct student profile and budget.',
    },
    {
      slug: 'russia-vs-georgia-mbbs-abroad-choose-destination',
      title: 'Russia vs Georgia for MBBS Abroad: How to Choose the Right Destination',
      excerpt:
        'Compare Russia and Georgia for MBBS abroad through recognition, language, city life, clinical exposure, and student profile fit.',
      category: 'Country Comparison',
      publishedAt: '2026-05-19',
      readTime: '5 min read',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/04/I.M.-Sechenov-First-Moscow-State-Medical-University.webp',
      content:
        'Both Russia and Georgia host internationally respected medical universities. Russia stands out for centuries-old state medical institutions, massive teaching hospital networks, and budget-friendly public tuition. Georgia appeals to students seeking European ECTS curriculum alignment, mild winters, and USMLE/PLAB-style problem-based learning.',
    },
    {
      slug: 'documents-required-mbbs-abroad-admission-checklist-2026',
      title: 'Documents Required for MBBS Abroad Admission: Complete 2026 Checklist',
      excerpt:
        'A practical 2026 MBBS abroad document checklist for Indian students covering academics, NEET, passport, apostille, and visa paperwork.',
      category: 'Documentation',
      publishedAt: '2026-05-19',
      readTime: '4 min read',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/useducenter-about.webp',
      content:
        'Preparing documents early prevents last-minute embassy bottlenecks. Keep ready your 10th & 12th marksheets, NEET-UG scorecard, valid passport (with 18+ months validity), passport-size photos, medical fitness & HIV reports, and sponsor bank statements where required for visa filing.',
    },
    {
      slug: 'student-life-abroad-mbbs-hostel-food-safety-parent-support',
      title: 'Student Life Abroad for MBBS: Hostel, Indian Food, Safety & Parent Support',
      excerpt:
        'How Indian students adapt smoothly to medical campuses abroad with structured hostels, Indian mess, and local coordinator networks.',
      category: 'Student Life',
      publishedAt: '2026-05-19',
      readTime: '5 min read',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/06/kmc-about-us-1024x1024.webp',
      content:
        'For parents, safety and nutrition matter just as much as academics. At KMC partner destinations, students reside in secured hostels with separate boys’ and girls’ wings, Indian mess meals, local coordinators for medical or banking errands, and open parent communication channels throughout the 5+1 year journey.',
    },
    {
      slug: 'mbbs-abroad-budget-planning-without-donation-questions',
      title: 'MBBS Abroad Budget Planning Without Donation: Questions Families Should Ask',
      excerpt:
        'A parent-friendly guide to planning your 6-year MBBS budget transparently without donation pressure or surprise add-ons.',
      category: 'Financial Planning',
      publishedAt: '2026-05-19',
      readTime: '5 min read',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/cta-banner-doc.webp',
      content:
        'Always ask for an itemized year-by-year breakdown covering tuition fees, hostel accommodation, medical insurance, visa extension charges, and monthly food/living expenses. Avoid consultancies promising undisclosed discounts or rushing you into non-refundable seat-booking deposits before verifying university recognition.',
    },
  ],
  gallery: [
    {
      title: 'University Campus & Academic Guidance',
      category: 'Seminars',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/students-in-group.webp',
    },
    {
      title: 'Student Counselling & Orientation',
      category: 'Relations',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/06/kmc-about-us-1024x1024.webp',
    },
    {
      title: 'International Medical Relations',
      category: 'Relations',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/62.jpg',
    },
    {
      title: 'Campus Delegation & Partnership Visit',
      category: 'Seminars',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/54.jpg',
    },
    {
      title: 'Medical Student Cohort Abroad',
      category: 'Hostel & Mess',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/indian-doctor.webp',
    },
    {
      title: 'Pre-Departure & Counselling Desk',
      category: 'Airport Glimpse',
      image: 'https://kmcedutech.com/wp-content/uploads/2026/05/useducenter-about.webp',
    },
  ],
  fmgeHeroes: Array.from({ length: 32 }, (_, idx) => ({
    title: `KMC FMGE Qualifier #${idx + 1}`,
    badge: 'FMGE Cleared',
    image: `https://kmcedutech.com/wp-content/uploads/2026/05/fmge-passed-student${idx + 1}.webp`,
  })),
};

export const sampleLeadsSeed = [
  {
    fullName: 'Aarav Choudhary',
    phone: '9829012341',
    email: 'aarav.choudhary.demo@example.com',
    country: 'Russia',
    neetStatus: 'Qualified',
    neetScore: '438',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Kazan State Medical University',
    message: 'Looking for September 2026 MBBS intake with Indian mess.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Contact Section Enquiry Form',
    status: 'Converted',
    priority: 'High',
    pcbPercentage: '84%',
    followUp: {
      type: 'Video Counselling',
      status: 'Completed',
      notes: 'Conducted parent counselling on Kazan fees & hostel.',
      outcome: 'Confirmed Kazan State Medical University shortlist.',
      offsetDays: -2,
    },
    application: {
      applicationStatus: 'Submitted',
      documentStatus: 'Verified',
      admissionStatus: 'Offer Letter Received',
      remarks: '10th, 12th & NEET verified. Invitation process initiated.',
    },
  },
  {
    fullName: 'Ananya Sharma',
    phone: '9829012342',
    email: 'ananya.sharma.demo@example.com',
    country: 'Georgia',
    neetStatus: 'Qualified',
    neetScore: '482',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Tbilisi State Medical University',
    message: 'Interested in English-medium ECTS program in Tbilisi.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Contact Section Enquiry Form',
    status: 'Converted',
    priority: 'High',
    pcbPercentage: '89%',
    followUp: {
      type: 'Call',
      status: 'Completed',
      notes: 'Reviewed Tbilisi visa timeline & interview checklist.',
      outcome: 'Documents apostilled and submitted.',
      offsetDays: -1,
    },
    application: {
      applicationStatus: 'Invitation Issued',
      documentStatus: 'Apostilled',
      admissionStatus: 'Seat Confirmed',
      remarks: 'Seat confirmed at Tbilisi State Medical University.',
    },
  },
  {
    fullName: 'Rohan Bishnoi',
    phone: '9829012343',
    email: 'rohan.bishnoi.demo@example.com',
    country: 'Kyrgyzstan',
    neetStatus: 'Qualified',
    neetScore: '365',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Kyrgyz National University',
    message: 'Need complete 6-year budget including separate hostel.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Destination: Kyrgyzstan',
    status: 'Counselling Scheduled',
    priority: 'High',
    followUp: {
      type: 'Office Visit',
      status: 'Pending',
      notes: 'Parents visiting Jaipur HQ tomorrow with 12th marksheet.',
      offsetDays: 1,
    },
  },
  {
    fullName: 'Meera Rathore',
    phone: '9829012344',
    email: 'meera.rathore.demo@example.com',
    country: 'Kazakhstan',
    neetStatus: 'Qualified',
    neetScore: '410',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Kazakh National Medical University',
    message: 'Comparing Almaty universities and direct Delhi flights.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Contact Section Enquiry Form',
    status: 'Interested',
    priority: 'Medium',
    followUp: {
      type: 'WhatsApp',
      status: 'Pending',
      notes: 'Share KazNMU vs Astana fee breakdown.',
      offsetDays: 2,
    },
  },
  {
    fullName: 'Yashwant Jat',
    phone: '9829012345',
    email: 'yashwant.jat.demo@example.com',
    country: 'Uzbekistan',
    neetStatus: 'Appearing',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Samarkand State Medical University',
    message: 'Please share Indian mess and FMGE guidance details.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Destination: Uzbekistan',
    status: 'Contacted',
    priority: 'Medium',
    followUp: {
      type: 'Call',
      status: 'Pending',
      notes: 'Follow up with NEET appearing timeline.',
      offsetDays: 3,
    },
  },
  {
    fullName: 'Priyanka Patidar',
    phone: '9829012346',
    email: 'priyanka.patidar.demo@example.com',
    country: 'Nepal',
    neetStatus: 'Qualified',
    neetScore: '512',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Institute of Medicine (Tribhuvan University)',
    message: 'Looking for MEC entrance guidance and Kathmandu options.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Contact Section Enquiry Form',
    status: 'Counselling Completed',
    priority: 'High',
    followUp: {
      type: 'Document Check',
      status: 'Pending',
      notes: 'Collect citizenship/passport and NEET scorecard copy.',
      offsetDays: 1,
    },
  },
  {
    fullName: 'Kabir Malhotra',
    phone: '9829012347',
    email: 'kabir.malhotra.demo@example.com',
    country: 'Russia',
    neetStatus: 'Qualified',
    neetScore: '398',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Bashkir State Medical University',
    message: 'Exploring Ufa clinical exposure and hostel security.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Hero CTA',
    status: 'New',
    priority: 'Medium',
  },
  {
    fullName: 'Sneha Kulkarni',
    phone: '9829012348',
    email: 'sneha.kulkarni.demo@example.com',
    country: 'Georgia',
    neetStatus: 'Appearing',
    qualification: '12th PCB',
    passingYear: '2026',
    preferredUniversity: 'Batumi Shota Rustaveli State University',
    message: 'Want to compare Georgia coastal campus safety and tuition.',
    source: 'Landing Page',
    sourcePage: '/',
    sourceForm: 'Contact Section Enquiry Form',
    status: 'New',
    priority: 'Low',
  },
];

