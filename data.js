/* =========================================================
   Imam Connect — Demo seed data
   All people and institutions below are fictional.
   ========================================================= */
(function () {
  const day = 864e5;
  const now = Date.now();
  const ago = (d) => new Date(now - d * day).toISOString();
  const ahead = (d) => new Date(now + d * day).toISOString().slice(0, 10);

  const inst = (o) => Object.assign({
    role: 'institution', password: 'demo123', status: 'active', verified: true,
    verification: { status: 'approved', note: '', docs: [], requestedAt: ago(60) },
    logo: '', website: '', createdAt: ago(90)
  }, o);
  const ind = (o) => Object.assign({
    role: 'individual', password: 'demo123', status: 'active', verified: true,
    verification: { status: 'approved', note: '', docs: [], requestedAt: ago(50) },
    photo: '', documents: [], saved: [], createdAt: ago(80), openToWork: true
  }, o);

  const users = [
    { id: 'u_admin', role: 'admin', name: 'Platform Administrator', email: 'admin@imamconnect.co.za', password: 'admin123', status: 'active', verified: true, createdAt: ago(200) },

    inst({ id: 'i1', name: 'Masjid as-Salaam Community Centre', email: 'masjid.assalaam@example.com', type: 'Masjid', city: 'Cape Town', area: 'Athlone', province: 'Western Cape', phone: '021 555 0141', address: '14 Klipfontein Road, Athlone, Cape Town', established: '1978', contactPerson: 'Br. Ridwaan Hendricks (Secretary)',
      about: 'Masjid as-Salaam has served the Athlone community for over four decades. Alongside the five daily salah and Jumu\'ah, we run an evening madrasah for 180 learners, weekly tafsir circles, a youth programme and a feeding scheme. Our committee is committed to excellence in religious leadership and community care.' }),
    inst({ id: 'i2', name: 'Darul Ilm Madrasah', email: 'darulilm@example.com', type: 'Madrasah', city: 'Durban', area: 'Overport', province: 'KwaZulu-Natal', phone: '031 555 0182', address: '22 Brickfield Road, Overport, Durban', established: '1995', contactPerson: 'Moulana Ahmed Seedat (Principal)',
      about: 'Darul Ilm is a full-time madrasah and hifz institution offering Qur\'an memorisation, tajweed and foundational Islamic studies to over 300 students. We combine traditional teaching methods with structured progress tracking and parent engagement.' }),
    inst({ id: 'i3', name: 'Al-Huda Islamic School', email: 'alhuda.school@example.com', type: 'Islamic School', city: 'Johannesburg', area: 'Lenasia', province: 'Gauteng', phone: '011 555 0123', address: '9 Nirvana Drive, Lenasia, Johannesburg', established: '2004', website: 'www.alhuda-school.example',
      about: 'Al-Huda Islamic School is an independent, CAPS-aligned school from Grade R to Grade 12, integrating Islamic Studies, Arabic and Qur\'an into a high-quality academic curriculum. We nurture confident, God-conscious young leaders.' }),
    inst({ id: 'i4', name: 'Masjid an-Nur Community Trust', email: 'annur.trust@example.com', type: 'Masjid', city: 'Pretoria', area: 'Laudium', province: 'Gauteng', phone: '012 555 0167', address: '31 Sixth Avenue, Laudium, Pretoria', established: '1969',
      about: 'A central masjid in Laudium hosting daily congregational prayers, Jumu\'ah for over 1,500 congregants, Taraweeh in Ramadan and a busy community programme including nikah services and funeral (janazah) support.' }),
    inst({ id: 'i5', name: 'Baitul Hikmah Institute', email: 'baitulhikmah@example.com', type: 'Islamic Institute', city: 'Gqeberha', area: 'Gelvandale', province: 'Eastern Cape', phone: '041 555 0110', address: '5 Stanford Road, Gelvandale, Gqeberha', established: '2016', verified: false,
      verification: { status: 'pending', note: '', docs: [{ name: 'NPO_Registration_Certificate.pdf', size: 214000 }, { name: 'Board_Resolution_2026.pdf', size: 98000 }], requestedAt: ago(3) },
      about: 'Baitul Hikmah offers part-time and evening courses in Fiqh, Hadith, Aqeedah and Arabic for adults, with a growing alimiyyah preparation stream.' }),
    inst({ id: 'i6', name: 'Ar-Rahmah Hifz Academy', email: 'arrahmah.hifz@example.com', type: 'Hifz Academy', city: 'Pietermaritzburg', area: 'Northdale', province: 'KwaZulu-Natal', phone: '033 555 0199', address: '77 Ottos Bluff Road, Northdale, Pietermaritzburg', established: '2010',
      about: 'A dedicated hifz academy with boarding facilities for 90 boys. Our huffaz graduate with strong retention, tajweed and character. We seek ustadhs who combine mastery with mercy.' }),
    inst({ id: 'i7', name: 'Masjid al-Ihsan', email: 'alihsan.polokwane@example.com', type: 'Masjid', city: 'Polokwane', area: 'Nirvana', province: 'Limpopo', phone: '015 555 0133', address: '3 Mosque Street, Nirvana, Polokwane', established: '1988', verified: false,
      verification: { status: 'none', note: '', docs: [], requestedAt: null },
      about: 'A growing community masjid in Polokwane serving local residents and travellers on the N1.' }),
    inst({ id: 'i8', name: 'Nurul Qur\'an Ta\'limi Centre', email: 'nurulquran@example.com', type: 'Madrasah', city: 'Cape Town', area: 'Mitchells Plain', province: 'Western Cape', phone: '021 555 0177', address: '41 AZ Berman Drive, Mitchells Plain, Cape Town', established: '2001',
      about: 'An afternoon madrasah with separate boys\' and girls\' sections, teaching Qira\'ah, Islamic studies, duas and adab to learners aged 5–16.' }),

    ind({ id: 'p1', name: 'Moulana Yusuf Ebrahim', email: 'yusuf.ebrahim@example.com', headline: 'Imam & Khateeb · Alim (Darul Uloom graduate)', city: 'Durban', province: 'KwaZulu-Natal', phone: '082 555 0101', gender: 'Male', languages: 'English, Urdu, Arabic',
      bio: 'An alim with 12 years of experience serving as imam and khateeb. I lead daily salah, deliver Jumu\'ah khutbahs in English and Arabic, conduct nikahs and janazah, and run weekly tafsir and youth halaqahs. I am passionate about making the masjid a welcoming hub for families and young people.',
      expertise: ['Imamah', 'Khutbah', 'Tafsir', 'Fiqh', 'Nikah & Janazah', 'Youth work'],
      education: [{ qualification: 'Alimiyyah (Dars-e-Nizami)', institution: 'Darul Uloom, Newcastle', year: '2012' }, { qualification: 'Hifz al-Qur\'an', institution: 'Madrasah Taleemuddeen', year: '2005' }],
      experience: [{ role: 'Resident Imam', org: 'Masjid-e-Noor, Durban', years: '2016 – Present', details: 'Lead salah, khutbah, counselling and community programmes.' }, { role: 'Assistant Imam & Teacher', org: 'Masjid Taqwa, Verulam', years: '2012 – 2016', details: 'Taught evening madrasah and led Taraweeh.' }],
      documents: [{ name: 'Alimiyyah_Certificate.pdf', size: 340000 }, { name: 'Hifz_Sanad.pdf', size: 220000 }] }),
    ind({ id: 'p2', name: 'Hafiz Zaid Patel', email: 'zaid.patel@example.com', headline: 'Hafiz · Hifz & Tajweed Teacher', city: 'Johannesburg', province: 'Gauteng', phone: '083 555 0102', gender: 'Male', languages: 'English, Gujarati, Arabic',
      bio: 'Hafiz with ijazah in Hafs \'an Asim. Eight years teaching hifz to boys aged 8–16, with a structured sabaq/sabqi/manzil approach and close parent communication. Have led Taraweeh for 10 consecutive years.',
      expertise: ['Hifz', 'Tajweed', 'Taraweeh', 'Qira\'ah'],
      education: [{ qualification: 'Ijazah in Hafs \'an Asim', institution: 'Madrasah Arabia Islamia, Azaadville', year: '2015' }, { qualification: 'Hifz al-Qur\'an', institution: 'Darul Uloom Zakariyya', year: '2011' }],
      experience: [{ role: 'Hifz Ustadh', org: 'Madrasah Faizul Qur\'an, Lenasia', years: '2017 – Present', details: 'Class of 25 boys; 14 completions to date.' }] }),
    ind({ id: 'p3', name: 'Ustadha Aisha Davids', email: 'aisha.davids@example.com', headline: 'Madrasah Teacher · Qur\'an & Islamic Studies (Girls)', city: 'Cape Town', province: 'Western Cape', phone: '084 555 0103', gender: 'Female', languages: 'English, Afrikaans, Arabic',
      bio: 'Experienced madrasah teacher focusing on young girls\' Qur\'an reading, tajweed, duas and Islamic manners. I love creating engaging, age-appropriate lessons and fostering a love for deen in children.',
      expertise: ['Qira\'ah', 'Tajweed', 'Children\'s education', 'Islamic Studies'],
      education: [{ qualification: 'Diploma in Islamic Studies', institution: 'Darul Arqam Ladies College', year: '2014' }, { qualification: 'BEd Foundation Phase', institution: 'CPUT', year: '2018' }],
      experience: [{ role: 'Madrasah Teacher', org: 'Madrasah Tul Huda, Bo-Kaap', years: '2015 – Present', details: 'Teach girls aged 6–12.' }] }),
    ind({ id: 'p4', name: 'Dr. Ismail Moosa', email: 'ismail.moosa@example.com', headline: 'Islamic Studies Lecturer · PhD (Hadith Sciences)', city: 'Pretoria', province: 'Gauteng', phone: '072 555 0104', gender: 'Male', languages: 'English, Arabic',
      bio: 'Academic and teacher of hadith sciences and Islamic jurisprudence. Lectured at tertiary level for 9 years and supervised postgraduate research. I enjoy making classical scholarship accessible to contemporary learners.',
      expertise: ['Hadith', 'Usul al-Fiqh', 'Arabic', 'Curriculum design', 'Research'],
      education: [{ qualification: 'PhD Hadith Sciences', institution: 'International Islamic University', year: '2015' }, { qualification: 'MA Islamic Studies', institution: 'University of Johannesburg', year: '2010' }],
      experience: [{ role: 'Senior Lecturer', org: 'Faculty of Religion (Contract)', years: '2017 – Present', details: 'Hadith, Fiqh and research methodology.' }] }),
    ind({ id: 'p5', name: 'Qari Bilal Adams', email: 'bilal.adams@example.com', headline: 'Muadhin & Qari · Tajweed Instructor', city: 'Cape Town', province: 'Western Cape', phone: '076 555 0105', gender: 'Male', languages: 'English, Afrikaans, Arabic',
      bio: 'A qari with a beautiful, measured adhan, trained in maqamat. Six years as muadhin and tajweed instructor for adults. Available for relocation.',
      expertise: ['Adhan', 'Qira\'ah', 'Maqamat', 'Tajweed'],
      education: [{ qualification: 'Certificate in Qira\'at', institution: 'Darul Qurra, Cape Town', year: '2017' }],
      experience: [{ role: 'Muadhin', org: 'Masjid Rahmaniyyah, Salt River', years: '2019 – Present', details: '' }] }),
    ind({ id: 'p6', name: 'Ustadh Hamza Khan', email: 'hamza.khan@example.com', headline: 'Arabic Language Teacher', city: 'Durban', province: 'KwaZulu-Natal', phone: '079 555 0106', gender: 'Male', languages: 'English, Arabic, Urdu', verified: false,
      verification: { status: 'pending', note: '', docs: [{ name: 'ID_Document.pdf', size: 120000 }, { name: 'Arabic_Diploma.pdf', size: 260000 }], requestedAt: ago(1) },
      bio: 'Teacher of Modern Standard and Classical Arabic for high school and adult learners, trained in Madinah.',
      expertise: ['Arabic', 'Nahw & Sarf', 'High school teaching'],
      education: [{ qualification: 'Diploma in Arabic Language', institution: 'Arabic Language Institute, Madinah', year: '2019' }],
      experience: [{ role: 'Arabic Teacher', org: 'Orient Islamic School', years: '2020 – Present', details: 'Grades 8–12.' }] }),
    ind({ id: 'p7', name: 'Fatima Bham', email: 'fatima.bham@example.com', headline: 'Islamic Studies & Arabic Educator (SACE registered)', city: 'Johannesburg', province: 'Gauteng', phone: '081 555 0107', gender: 'Female', languages: 'English, Arabic',
      bio: 'SACE-registered educator with a passion for integrating Islamic Studies into mainstream schooling. Experienced in lesson planning, assessments and leading departmental moderation.',
      expertise: ['Islamic Studies', 'Arabic', 'Lesson planning', 'Assessment'],
      education: [{ qualification: 'BA Arabic & Islamic Studies', institution: 'University of Johannesburg', year: '2016' }, { qualification: 'PGCE', institution: 'UNISA', year: '2017' }],
      experience: [{ role: 'Islamic Studies Educator', org: 'Crescent Primary, Mayfair', years: '2018 – Present', details: 'Grades 4–7, HOD from 2022.' }] }),
    ind({ id: 'p8', name: 'Moulana Abdur-Rahman Joosub', email: 'abdurrahman.joosub@example.com', headline: 'Khateeb · Youth & Community Speaker', city: 'Gqeberha', province: 'Eastern Cape', phone: '074 555 0108', gender: 'Male', languages: 'English, isiXhosa, Arabic', verified: false,
      verification: { status: 'none', note: '', docs: [], requestedAt: null },
      bio: 'Engaging khateeb and youth speaker with experience in dawah, university MSA programmes and community events. Fluent in isiXhosa.',
      expertise: ['Khutbah', 'Dawah', 'Youth work', 'Public speaking'],
      education: [{ qualification: 'Alimiyyah', institution: 'Darul Uloom Abu Bakr, Port Elizabeth', year: '2018' }],
      experience: [{ role: 'Youth Coordinator', org: 'Muslim Students Association (NMU)', years: '2019 – 2023', details: '' }] })
  ];

  const vac = (o) => Object.assign({ status: 'open', flagged: false, views: 0 }, o);
  const vacancies = [
    vac({ id: 'v1', instId: 'i1', title: 'Resident Imam', category: 'Imam', type: 'Full-time', city: 'Cape Town', province: 'Western Cape', salary: 'R18 000 – R24 000 pm + housing', closing: ahead(24), createdAt: ago(4), views: 212,
      description: 'Masjid as-Salaam seeks a knowledgeable, compassionate and community-minded Resident Imam to lead the five daily salah, deliver Jumu\'ah khutbahs and provide spiritual guidance to our congregation of approximately 800 families.',
      responsibilities: ['Lead the five daily salah and Jumu\'ah', 'Deliver khutbahs in English (Arabic portions as per sunnah)', 'Conduct nikah, janazah and counselling', 'Oversee the evening madrasah curriculum', 'Run weekly tafsir and youth halaqahs'],
      requirements: ['Alimiyyah qualification from a recognised institution', 'Hafiz al-Qur\'an (strongly preferred)', 'Minimum 5 years\' experience as imam or assistant imam', 'Excellent English communication; Afrikaans an advantage', 'Clean criminal record and good character references'] }),
    vac({ id: 'v2', instId: 'i2', title: 'Hifz Teacher (Boys)', category: 'Hafiz & Qur\'an Teacher', type: 'Full-time', city: 'Durban', province: 'KwaZulu-Natal', salary: 'R12 000 – R15 000 pm', closing: ahead(18), createdAt: ago(6), views: 148,
      description: 'We are looking for a dedicated hafiz to teach a full-time hifz class of 20 boys aged 9–14, maintaining high standards of memorisation, retention and tajweed.',
      responsibilities: ['Daily sabaq, sabqi and manzil sessions', 'Track and report student progress', 'Instil adab and love for the Qur\'an', 'Communicate regularly with parents'],
      requirements: ['Hafiz with strong retention', 'Sound tajweed (ijazah an advantage)', 'At least 3 years\' hifz teaching experience', 'Patient, firm and caring approach'] }),
    vac({ id: 'v3', instId: 'i3', title: 'Islamic Studies Educator (Grades 4–7)', category: 'Islamic Studies Lecturer', type: 'Full-time', city: 'Johannesburg', province: 'Gauteng', salary: 'Market-related', closing: ahead(30), createdAt: ago(9), views: 176,
      description: 'Al-Huda Islamic School invites applications for an Islamic Studies educator for the Intermediate Phase starting January 2027.',
      responsibilities: ['Plan and deliver Islamic Studies lessons for Grades 4–7', 'Set and moderate assessments', 'Lead daily duas and Zuhr salah with learners', 'Participate in school Islamic events'],
      requirements: ['Degree or diploma in Islamic Studies', 'Teaching qualification (PGCE/BEd) and SACE registration', 'Minimum 2 years\' classroom experience', 'Strong classroom management'] }),
    vac({ id: 'v4', instId: 'i4', title: 'Muadhin', category: 'Muadhin', type: 'Part-time', city: 'Pretoria', province: 'Gauteng', salary: 'R6 500 pm', closing: ahead(12), createdAt: ago(11), views: 97,
      description: 'Masjid an-Nur seeks a muadhin with a beautiful voice and correct makharij to call the adhan for the five daily salah and assist with masjid upkeep.',
      responsibilities: ['Call the adhan and iqamah on time', 'Assist the imam as required', 'Oversee basic masjid preparation before salah'],
      requirements: ['Excellent, melodious adhan with correct tajweed', 'Punctual and reliable', 'Lives within reasonable distance of Laudium'] }),
    vac({ id: 'v5', instId: 'i1', title: 'Jumu\'ah Khateeb (Rotating Roster)', category: 'Khateeb & Speaker', type: 'Contract', city: 'Cape Town', province: 'Western Cape', salary: 'Honorarium per khutbah', closing: ahead(40), createdAt: ago(2), views: 64,
      description: 'We are building a roster of guest khateebs to deliver relevant, well-prepared khutbahs once or twice a month.',
      responsibilities: ['Deliver a 25–30 minute English khutbah', 'Submit khutbah topic one week in advance'],
      requirements: ['Recognised Islamic qualification', 'Strong public speaking skills', 'Ability to address contemporary issues with balance'] }),
    vac({ id: 'v6', instId: 'i6', title: 'Senior Hifz Ustadh (Boarding)', category: 'Hafiz & Qur\'an Teacher', type: 'Full-time', city: 'Pietermaritzburg', province: 'KwaZulu-Natal', salary: 'R14 000 pm + accommodation & meals', closing: ahead(21), createdAt: ago(7), views: 121,
      description: 'Ar-Rahmah Hifz Academy requires a senior ustadh to lead an advanced hifz class and mentor junior teachers.',
      responsibilities: ['Teach an advanced hifz class', 'Mentor and support junior asatidhah', 'Conduct monthly assessments', 'Share in boarding supervision roster'],
      requirements: ['Hafiz with ijazah', 'Minimum 6 years\' hifz teaching', 'Leadership and mentoring ability'] }),
    vac({ id: 'v7', instId: 'i8', title: 'Afternoon Madrasah Teacher (Female)', category: 'Madrasah Teacher', type: 'Part-time', city: 'Cape Town', province: 'Western Cape', salary: 'R5 000 pm', closing: ahead(15), createdAt: ago(5), views: 88,
      description: 'Our girls\' section is growing! We need a female teacher for Monday–Thursday afternoon classes (3pm–5:30pm).',
      responsibilities: ['Teach Qira\'ah, tajweed and Islamic studies to girls aged 6–12', 'Prepare learners for annual assessments'],
      requirements: ['Sound Qur\'an reading with tajweed', 'Experience teaching children', 'Islamic studies certificate an advantage'] }),
    vac({ id: 'v8', instId: 'i3', title: 'Arabic Language Teacher (Senior Phase)', category: 'Arabic Teacher', type: 'Full-time', city: 'Johannesburg', province: 'Gauteng', salary: 'Market-related', closing: ahead(27), createdAt: ago(8), views: 103,
      description: 'Teach Arabic as a subject to Grades 8–12 using a communicative approach, preparing learners for IEB Arabic assessments.',
      responsibilities: ['Plan and teach Arabic for Grades 8–12', 'Prepare learners for external assessments', 'Run an Arabic club'],
      requirements: ['Degree/diploma in Arabic', 'Teaching qualification preferred', 'Fluency in MSA'] }),
    vac({ id: 'v9', instId: 'i5', title: 'Lecturer – Fiqh & Hadith (Evening Programme)', category: 'Islamic Studies Lecturer', type: 'Part-time', city: 'Gqeberha', province: 'Eastern Cape', salary: 'R450 per hour', closing: ahead(35), createdAt: ago(3), views: 45,
      description: 'Baitul Hikmah seeks a part-time lecturer for its adult evening programme in Fiqh and Hadith, two evenings per week.',
      responsibilities: ['Teach two evening classes per week', 'Prepare course notes and assessments'],
      requirements: ['Alimiyyah or postgraduate Islamic studies qualification', 'Teaching experience with adults'] }),
    vac({ id: 'v10', instId: 'i4', title: 'Taraweeh Hafiz – Ramadan 1448', category: 'Hafiz & Qur\'an Teacher', type: 'Seasonal', city: 'Pretoria', province: 'Gauteng', salary: 'Honorarium', closing: ahead(45), createdAt: ago(1), views: 59,
      description: 'Masjid an-Nur invites huffaz to lead Taraweeh salah (20 rakaat) during Ramadan 1448 / 2027, completing one khatm over the month.',
      responsibilities: ['Lead nightly Taraweeh with a full khatm', 'Assist with Qiyam-ul-Layl in the last ten nights'],
      requirements: ['Strong hifz and clear recitation', 'Previous Taraweeh experience'] }),
    vac({ id: 'v11', instId: 'i7', title: 'Imam & Madrasah Teacher', category: 'Imam', type: 'Full-time', city: 'Polokwane', province: 'Limpopo', salary: 'R10 000 pm + housing', closing: ahead(20), createdAt: ago(10), views: 71, flagged: true,
      description: 'A combined role leading salah and teaching the afternoon madrasah in a small, close-knit community.',
      responsibilities: ['Lead daily salah and Jumu\'ah', 'Teach afternoon madrasah (Mon–Fri)'],
      requirements: ['Hafiz and/or alim', 'Willingness to relocate to Polokwane'] }),
    vac({ id: 'v12', instId: 'i2', title: 'Youth Programme Coordinator', category: 'Youth & Community', type: 'Part-time', city: 'Durban', province: 'KwaZulu-Natal', salary: 'R7 500 pm', closing: ahead(16), createdAt: ago(12), views: 82,
      description: 'Coordinate weekend youth programmes, camps and mentoring for teenagers connected to the madrasah.',
      responsibilities: ['Plan and run weekly youth sessions', 'Organise holiday camps', 'Liaise with parents and volunteers'],
      requirements: ['Experience in youth work', 'Islamic knowledge foundation', 'Valid driver\'s licence'] }),
    vac({ id: 'v13', instId: 'i8', title: 'Madrasah Principal', category: 'Administration', type: 'Full-time', city: 'Cape Town', province: 'Western Cape', salary: 'Negotiable', closing: ahead(-10), createdAt: ago(45), status: 'closed', views: 233,
      description: 'Lead and manage the academic and administrative running of the madrasah.',
      responsibilities: ['Oversee curriculum and staff', 'Manage parent relations'],
      requirements: ['Islamic qualification', 'Management experience'] })
  ];

  const applications = [
    { id: 'a1', vacId: 'v1', userId: 'p1', cover: 'Assalamu alaykum. I have served as resident imam for eight years and would be honoured to serve the Athlone community. I am fluent in English and have basic Afrikaans.', status: 'shortlisted', createdAt: ago(3), notes: 'Strong candidate – arrange interview.' },
    { id: 'a2', vacId: 'v2', userId: 'p2', cover: 'I have 8 years of hifz teaching experience and would love to join Darul Ilm.', status: 'submitted', createdAt: ago(4), notes: '' },
    { id: 'a3', vacId: 'v4', userId: 'p5', cover: 'I am a qari and have served as muadhin for six years. I am willing to relocate to Pretoria.', status: 'interview', createdAt: ago(8), notes: '' },
    { id: 'a4', vacId: 'v7', userId: 'p3', cover: 'I teach girls aged 6–12 and live close to Mitchells Plain.', status: 'submitted', createdAt: ago(2), notes: '' },
    { id: 'a5', vacId: 'v9', userId: 'p4', cover: 'I would be glad to teach Hadith in your evening programme, including online if helpful.', status: 'submitted', createdAt: ago(1), notes: '' },
    { id: 'a6', vacId: 'v5', userId: 'p8', cover: 'I would be glad to join the khateeb roster when visiting Cape Town.', status: 'submitted', createdAt: ago(1), notes: '' },
    { id: 'a7', vacId: 'v10', userId: 'p2', cover: 'I have led Taraweeh for ten consecutive years.', status: 'submitted', createdAt: ago(0.5), notes: '' },
    { id: 'a8', vacId: 'v3', userId: 'p7', cover: 'I am a SACE-registered educator with 7 years\' Intermediate Phase experience.', status: 'shortlisted', createdAt: ago(6), notes: '' },
    { id: 'a9', vacId: 'v1', userId: 'p8', cover: 'I am keen to serve as Imam and have khutbah experience.', status: 'submitted', createdAt: ago(2), notes: '' }
  ];

  const messages = [
    { id: 'm1', from: 'i1', to: 'p1', body: 'Assalamu alaykum Moulana. JazakAllahu khayran for your application for Resident Imam. The committee would like to invite you for an interview.', createdAt: ago(2.5), read: true },
    { id: 'm2', from: 'p1', to: 'i1', body: 'Wa alaykum assalam. JazakAllahu khayran, I would be honoured. Please let me know a suitable date.', createdAt: ago(2.2), read: true },
    { id: 'm3', from: 'i1', to: 'p1', body: 'Would Saturday after Zuhr at the masjid office suit you? We can also do a video call if travel is difficult.', createdAt: ago(1.1), read: false },
    { id: 'm4', from: 'i4', to: 'p5', body: 'Assalamu alaykum Qari Bilal. Could you send us a short recording of your adhan ahead of the interview?', createdAt: ago(5), read: true },
    { id: 'm5', from: 'p5', to: 'i4', body: 'Wa alaykum assalam. Insha\'Allah, I will email it today.', createdAt: ago(4.8), read: true }
  ];

  const reports = [
    { id: 'r1', targetType: 'vacancy', targetId: 'v11', reason: 'Incomplete or misleading information', details: 'Salary and housing details seem unclear; contact number did not answer.', by: 'p2', status: 'open', createdAt: ago(2) },
    { id: 'r2', targetType: 'user', targetId: 'p8', reason: 'Unverified credentials', details: 'Profile claims qualifications that I could not confirm.', by: 'i3', status: 'open', createdAt: ago(5) }
  ];

  const enquiries = [
    { id: 'e1', name: 'Sr. Naeema Salie', email: 'naeema@example.com', subject: 'Partnership enquiry', message: 'Our Islamic school network would like to discuss listing all our vacancies on Imam Connect.', createdAt: ago(1), status: 'new' }
  ];

  window.IC_SEED = { version: 1, users, vacancies, applications, messages, reports, enquiries };
})();
