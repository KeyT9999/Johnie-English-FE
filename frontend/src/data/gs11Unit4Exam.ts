import type { ExamData } from '../types/exam';

export const GS11_UNIT4_EXAM: ExamData = {
  id: 'gs11-u4-adv-02',
  code: 'ENG11-U4-ADV02',
  title: 'Global Success 11 · Unit 4: ASEAN and Vietnam',
  subtitle: 'Đề luyện tập nâng cao số 02 (Form Minh họa THPT 2025)',
  sourceFile: 'GS 11 - U4 - ADVANCED 02.pdf',
  sourcePages: 8,
  grade: 11,
  unit: 'Unit 4 — ASEAN and Vietnam',
  durationMinutes: 50,
  totalQuestions: 40,
  sections: [
    {
      id: 'A',
      code: 'A',
      shortTitle: 'Ad Cloze',
      title: 'Section A · Advertisement Cloze Test',
      instruction:
        'Read the following advertisement and mark the letter A, B, C or D to indicate the correct option that best fits each of the numbered blanks from 1 to 6.',
      accentHex: '#2F63E0',
      accentTextHex: '#FFFFFF',
      passage: {
        title: 'Honoring Our Roots – A Cultural Awareness Campaign Across ASEAN',
        tagline: 'CULTURAL CAMPAIGN · VIETNAM · NOVEMBER',
        style: 'advertisement',
        paragraphs: [
          'Join our {{blank:1}}, promoting respect for traditional values, including ancestor worship, gratitude, and unity. This youth-led program, supported by representatives from ASEAN countries, aims at raising awareness of shared cultural practices that have shaped our community’s identity.',
          'Participants will take part in folk games, workshops on bamboo {{blank:2}}, and decorative events rooted in each nation’s history. You will meet qualified speakers, many of whom are monks or cultural leaders, bringing knowledge about customs passed {{blank:3}} from ancestors.',
          'Through interactive discussions involving sharing experiences, we aim to strengthen the relationship among ASEAN nations. The campaign, taking place in Vietnam this November, is open to students keen on exploring culture and {{blank:4}} to regional peace.',
          'Our theme-based exhibition, featuring displays decorated with traditional symbols, will highlight the importance of remembering those {{blank:5}} came before us – a belief shared across the region.',
          'By participating in this initiative, you will not only experience regional unity but also help promote values that are beneficial to future generations.',
        ],
        callout:
          '{{blank:6}} a goal to join us – with the goal of building a respectful and united ASEAN!',
      },
      questionIds: [1, 2, 3, 4, 5, 6],
    },
    {
      id: 'B',
      code: 'B',
      shortTitle: 'Leaflet Cloze',
      title: 'Section B · Leaflet Cloze Test',
      instruction:
        'Read the following leaflet and mark the letter A, B, C or D to indicate the option that best fits each of the numbered blanks from 7 to 12.',
      accentHex: '#118259',
      accentTextHex: '#FFFFFF',
      passage: {
        title: 'Equal Education for All: Take Action Today!',
        tagline: 'ASEAN YOUTH EDUCATION LEAFLET',
        style: 'leaflet',
        paragraphs: [
          'Across ASEAN, many students still face barriers to education. Some receive support through scholarships, while others are left behind. That’s why we are launching a new campaign to promote equal access to education. We offer a limited amount of funding for disadvantaged youth who are unable to afford {{blank:7}}. This funding includes both {{blank:8}} and living support.',
          'Our program also invites young volunteers to {{blank:9}} community projects. In return, you will gain leadership experience, improve your communication, and learn from other cultures. {{blank:10}} reach more students, we partner with local schools and non-profit groups. These efforts, combined with a high {{blank:11}} of commitment, help us create long-term change.',
          'Education is not just about books or tests. It’s also about hope, opportunity, and fairness. Words like *equality*, *inclusion*, and *respect* are more than just ideas — they are goals we must achieve. We are proud to support young people. Some have succeeded; others are still on the way. Will you help us reach {{blank:12}} student today?',
        ],
        callout: 'Apply now and be part of something meaningful.',
      },
      questionIds: [7, 8, 9, 10, 11, 12],
    },
    {
      id: 'C',
      code: 'C',
      shortTitle: 'Arrangement',
      title: 'Section C · Sentence Arrangement',
      instruction:
        'Mark the letter A, B, C, or D to indicate the correct arrangement of the sentences to make a meaningful dialogue, letter, or paragraph in each of the following questions (13–17).',
      accentHex: '#FBBD2E',
      accentTextHex: '#141414',
      questionIds: [13, 14, 15, 16, 17],
    },
    {
      id: 'D',
      code: 'D',
      shortTitle: 'Completion',
      title: 'Section D · Passage Completion',
      instruction:
        'Read the following passage and mark the letter A, B, C, or D to indicate the correct option that best fits each of the numbered blanks from 18 to 22.',
      accentHex: '#D13D22',
      accentTextHex: '#FFFFFF',
      passage: {
        title: 'Vietnam & Regional Cooperation in Southeast Asia',
        tagline: 'READING COMPLETION · 5 QUESTIONS',
        style: 'editorial',
        paragraphs: [
          'Vietnam has strong friendships with other Southeast Asian countries. These relationships help countries work together and bring benefits in many areas. Vietnam and its neighbors have similar histories, cultures, and are close in geography. It shares land borders with Cambodia and Laos, and sea borders with Malaysia, Indonesia, and the Philippines. {{blank:18}}.',
          'Vietnam builds its relationships with nearby countries based on respect, not interfering in each other’s business, and living peacefully together. The country, {{blank:19}}, tries to solve problems through peaceful talks and group meetings that support teamwork and unity.',
          'In the economy, Vietnam has built strong trade and business connections with other Southeast Asian countries. Trade agreements like the ASEAN Free Trade Area (AFTA) and the Regional Comprehensive Economic Partnership (RCEP) help countries sell goods more easily and work together better.',
          'Vietnam also works {{blank:20}}. These include protecting the environment, {{blank:21}}. Through ASEAN programs, joint training between countries’ armies, and cultural exchange events, Vietnam {{blank:22}}.',
        ],
        source: 'Adapted from Vietnam Economic Times',
      },
      questionIds: [18, 19, 20, 21, 22],
    },
    {
      id: 'E',
      code: 'E',
      shortTitle: 'Reading 1',
      title: 'Section E · Reading Comprehension',
      instruction:
        'Read the following passage and mark the letter A, B, C, or D to indicate the best answer to each of the following questions from 23 to 30.',
      accentHex: '#7B3FD1',
      accentTextHex: '#FFFFFF',
      passage: {
        title: 'Vietnam’s Active Role in ASEAN Integration',
        tagline: 'READING PASSAGE 1 · 8 QUESTIONS',
        style: 'academic',
        paragraphs: [
          'As a member of the Association of Southeast Asian Nations (ASEAN), Vietnam has been actively involved in regional cooperation and integration. {{hl:Its}} participation in ASEAN has played a crucial role in shaping the organization’s agenda and fostering closer ties among member states.',
          "Vietnam's engagement in ASEAN is {{hl:evident}} in various areas, particularly in economic development and integration. According to researchers, Vietnam has actively contributed to promoting intra-ASEAN trade and investment. The country has embraced economic reforms, attracting foreign direct investment and creating {{hl:favorable}} conditions for businesses to thrive. As a result, Vietnam has experienced significant economic growth, contributing to the overall prosperity of the region.",
          "Furthermore, the country has actively participated in ASEAN-led initiatives and forums aimed at addressing political and security challenges. The Vietnamese government has been committed to maintaining peace, stability, and cooperation in the region. {{hl:Vietnam’s involvement in mechanisms like the ASEAN Regional Forum and the ASEAN Defense Ministers' Meeting has also provided a platform for dialogue and cooperation among member states}}, fostering mutual understanding and strengthening regional security.",
          'Vietnam has also been actively collaborating with other ASEAN countries in promoting sustainable development and environmental conservation. The country recognizes the importance of protecting the environment and has made efforts to address climate change and environmental issues. Through initiatives such as the ASEAN Working Group on Climate Change, Vietnam actively contributes to regional efforts in mitigating the impacts of climate change and preserving natural resources.',
        ],
        source: 'Adapted from Vietnam News Agency',
      },
      questionIds: [23, 24, 25, 26, 27, 28, 29, 30],
    },
    {
      id: 'F',
      code: 'F',
      shortTitle: 'Reading 2',
      title: 'Section F · Advanced Reading Comprehension',
      instruction:
        'Read the following passage and mark the letter A, B, C, or D to indicate the correct answer to each of the questions from 31 to 40.',
      accentHex: '#1D2355',
      accentTextHex: '#FFFFFF',
      passage: {
        title: 'ASEAN: Establishment, Three Pillars & Fundamental Principles',
        tagline: 'ADVANCED READING · 10 QUESTIONS',
        style: 'academic',
        paragraphs: [
          'The Association of Southeast Asian Nations or ASEAN was established on 8 August 1967 in Bangkok by the five original Member Countries, namely, Indonesia, Malaysia, Philippines, Singapore, and Thailand. Brunei joined on 8 January 1984, Vietnam on 28 July 1995, Lao PDR and Myanmar on 23 July 1997, and Cambodia on 30 April 1999. The ASEAN Declaration states that the aims and purposes of the Association are: to accelerate economic growth, social progress and cultural development in the region and to promote regional peace and stability through {{hl:abiding}} respect for justice and the rule of law in the relationship among countries in the region and adherence to the principles of the United Nations Charter. {{marker:[I]}}',
          'In 2003, {{hl:the ASEAN Leaders resolved that an ASEAN Community shall be established comprising three pillars}}, namely, ASEAN Security Community, ASEAN Economic Community and ASEAN Socio-Cultural Community.',
          'The ASEAN Vision 2020, adopted by the ASEAN Leaders on the 30th Anniversary of ASEAN, agreed on a shared vision of ASEAN as a concert of Southeast Asian nations, outward looking, living in peace, stability and prosperity, {{marker:[II]}} {{hl:bonded together}} in partnership in dynamic development and in a community of caring societies.',
          'ASEAN Member Countries have adopted the following fundamental principles in their relations with one another, as contained in the Treaty of Amity and Cooperation in Southeast Asia (TAC): {{marker:[III]}} mutual respect for the independence, sovereignty, equality, territorial integrity, and national identity of all nations; the right of every State to lead its national existence free from external interference, subversion or coercion; non-interference in the internal affairs of one another; settlement of differences or disputes by peaceful manner; renunciation of the threat or use of force; {{marker:[IV]}}',
        ],
        source: 'Adapted from Ministry of Foreign Affairs, Brunei Darussalam (mfa.gov.bn)',
      },
      questionIds: [31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
    },
  ],
  questions: [
    // ==================== SECTION A (1 - 6) ====================
    {
      id: 1,
      sectionId: 'A',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Word Order',
      prompt: 'Choose the best option for blank (1):',
      options: [
        { id: 'A', text: 'eye-opening cultural exchange project' },
        { id: 'B', text: 'eye-opening cultural project exchange' },
        { id: 'C', text: 'cultural eye-opening project exchange' },
        { id: 'D', text: 'cultural eye-opening exchange project' },
      ],
      correctOptionId: 'A',
      explanation:
        'Trật tự cụm danh từ chuẩn: tính từ nêu quan điểm (eye-opening) + cụm bổ nghĩa mục đích/lĩnh vực (cultural exchange) + danh từ chính (project) → "eye-opening cultural exchange project" (dự án giao lưu văn hóa mở mang tầm mắt).',
      points: 1,
      verified: true,
    },
    {
      id: 2,
      sectionId: 'A',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Word Form',
      prompt: 'Choose the best option for blank (2):',
      options: [
        { id: 'A', text: 'dancer' },
        { id: 'B', text: 'dances' },
        { id: 'C', text: 'dancing' },
        { id: 'D', text: 'danced' },
      ],
      correctOptionId: 'C',
      explanation:
        'Danh từ ghép cố định trong bài Unit 4: "bamboo dancing" (múa sạp) — dùng danh động từ (V-ing) chỉ hoạt động văn hóa truyền thống.',
      points: 1,
      verified: true,
    },
    {
      id: 3,
      sectionId: 'A',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Phrasal Verb',
      prompt: 'Choose the best option for blank (3):',
      options: [
        { id: 'A', text: 'to' },
        { id: 'B', text: 'away' },
        { id: 'C', text: 'for' },
        { id: 'D', text: 'down' },
      ],
      correctOptionId: 'D',
      explanation:
        'Cụm động từ "pass down" mang nghĩa truyền lại từ đời trước sang đời sau ("customs passed down from ancestors" = các phong tục được truyền lại từ tổ tiên).',
      points: 1,
      verified: true,
    },
    {
      id: 4,
      sectionId: 'A',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Gerund / Parallel',
      prompt: 'Choose the best option for blank (4):',
      options: [
        { id: 'A', text: 'on contributing' },
        { id: 'B', text: 'contributing' },
        { id: 'C', text: 'contribute' },
        { id: 'D', text: 'to contributing' },
      ],
      correctOptionId: 'B',
      explanation:
        'Cấu trúc song song với "and" sau giới từ "keen on": "keen on exploring culture and contributing to regional peace". Cả hai động từ đều chia V-ing.',
      points: 1,
      verified: true,
    },
    {
      id: 5,
      sectionId: 'A',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Relative Clause',
      prompt: 'Choose the best option for blank (5):',
      options: [
        { id: 'A', text: 'whom' },
        { id: 'B', text: 'when' },
        { id: 'C', text: 'who' },
        { id: 'D', text: 'which' },
      ],
      correctOptionId: 'C',
      explanation:
        'Đại từ quan hệ "who" thay cho "those" (những người/thế hệ đi trước) và đóng vai trò chủ ngữ đứng trước động từ "came".',
      points: 1,
      verified: true,
    },
    {
      id: 6,
      sectionId: 'A',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Collocation',
      prompt: 'Choose the best option for blank (6):',
      options: [
        { id: 'A', text: 'Set' },
        { id: 'B', text: 'Reach' },
        { id: 'C', text: 'Achieve' },
        { id: 'D', text: 'Have' },
      ],
      correctOptionId: 'A',
      explanation:
        'Cụm từ cố định "set a goal (to do sth)" nghĩa là đặt ra mục tiêu làm gì. Câu kêu gọi hành động: "Set a goal to join us" (Hãy đặt mục tiêu tham gia cùng chúng tôi).',
      points: 1,
      verified: true,
    },

    // ==================== SECTION B (7 - 12) ====================
    {
      id: 7,
      sectionId: 'B',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Vocabulary',
      prompt: 'Choose the best option for blank (7):',
      options: [
        { id: 'A', text: 'fine' },
        { id: 'B', text: 'charge' },
        { id: 'C', text: 'price' },
        { id: 'D', text: 'tuition' },
      ],
      correctOptionId: 'D',
      explanation:
        '"Tuition" nghĩa là học phí ("unable to afford tuition" = không đủ khả năng chi trả học phí), khớp hoàn toàn với ngữ cảnh chiến dịch hỗ trợ giáo dục.',
      points: 1,
      verified: true,
    },
    {
      id: 8,
      sectionId: 'B',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Vocabulary',
      prompt: 'Choose the best option for blank (8):',
      options: [
        { id: 'A', text: 'transcripts' },
        { id: 'B', text: 'scholarships' },
        { id: 'C', text: 'fellowships' },
        { id: 'D', text: 'degrees' },
      ],
      correctOptionId: 'B',
      explanation:
        '"Scholarships" (học bổng) phù hợp với câu phía trên ("receive support through scholarships") và đi cặp tự nhiên với "living support" (hỗ trợ sinh hoạt phí).',
      points: 1,
      verified: true,
    },
    {
      id: 9,
      sectionId: 'B',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Phrasal Verb',
      prompt: 'Choose the best option for blank (9):',
      options: [
        { id: 'A', text: 'take place in' },
        { id: 'B', text: 'make arrangements for' },
        { id: 'C', text: 'take part in' },
        { id: 'D', text: 'put out a call' },
      ],
      correctOptionId: 'C',
      explanation:
        '"Take part in" = tham gia vào ("invites young volunteers to take part in community projects"). Còn "take place" mang nghĩa diễn ra (chủ ngữ là sự kiện).',
      points: 1,
      verified: true,
    },
    {
      id: 10,
      sectionId: 'B',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Linking Phrase',
      prompt: 'Choose the best option for blank (10):',
      options: [
        { id: 'A', text: 'In order to' },
        { id: 'B', text: 'For fear of' },
        { id: 'C', text: 'With a view' },
        { id: 'D', text: 'On account of' },
      ],
      correctOptionId: 'A',
      explanation:
        '"In order to + V-inf" diễn tả mục đích ("In order to reach more students" = Để tiếp cận nhiều học sinh hơn). "With a view" sai vì thiếu "to + V-ing".',
      points: 1,
      verified: true,
    },
    {
      id: 11,
      sectionId: 'B',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Collocation',
      prompt: 'Choose the best option for blank (11):',
      options: [
        { id: 'A', text: 'variety' },
        { id: 'B', text: 'number' },
        { id: 'C', text: 'level' },
        { id: 'D', text: 'amount' },
      ],
      correctOptionId: 'C',
      explanation:
        'Cụm kết hợp từ chuẩn: "a high level of commitment" (mức độ cam kết cao). "Number" chỉ đi với danh từ đếm được số nhiều.',
      points: 1,
      verified: true,
    },
    {
      id: 12,
      sectionId: 'B',
      type: 'CLOZE_CHOICE',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Quantifier',
      prompt: 'Choose the best option for blank (12):',
      options: [
        { id: 'A', text: 'the other' },
        { id: 'B', text: 'each' },
        { id: 'C', text: 'other' },
        { id: 'D', text: 'another' },
      ],
      correctOptionId: 'D',
      explanation:
        '"Another + danh từ đếm được số ít" mang nghĩa "thêm một ... nữa" ("reach another student today" = giúp tiếp cận thêm một học sinh nữa hôm nay), nối tiếp mạch "Some have succeeded; others are still on the way".',
      points: 1,
      verified: true,
    },

    // ==================== SECTION C (13 - 17) ====================
    {
      id: 13,
      sectionId: 'C',
      type: 'SENTENCE_ARRANGEMENT',
      skill: 'READING',
      tag: 'Dialogue Order',
      prompt:
        'Choose the correct arrangement of the sentences to make a meaningful dialogue:',
      arrangementContext: {
        lines: [
          {
            label: 'a',
            speaker: 'Nick',
            text: 'And the colors—blue for peace, red for dynamism, white for purity, and yellow for prosperity—are drawn from all national flags.',
          },
          {
            label: 'b',
            speaker: 'Linda',
            text: 'Exactly! They symbolize unity among the ten member states, and the circle means unity.',
          },
          {
            label: 'c',
            speaker: 'Nick',
            text: 'Have you noticed the ASEAN flag has ten rice stalks in the emblem?',
          },
        ],
        source: 'Adapted from i-Learn Smart World',
      },
      options: [
        { id: 'A', text: 'c – a – b' },
        { id: 'B', text: 'b – a – c' },
        { id: 'C', text: 'a – c – b' },
        { id: 'D', text: 'c – b – a' },
      ],
      correctOptionId: 'D',
      explanation:
        'Thứ tự hội thoại tự nhiên: (c) Nick đặt câu hỏi về 10 bông lúa trên cờ ASEAN → (b) Linda xác nhận "Exactly! They symbolize..." ("They" thay cho "ten rice stalks") → (a) Nick bổ sung thêm ý nghĩa các màu sắc.',
      points: 1,
      verified: true,
    },
    {
      id: 14,
      sectionId: 'C',
      type: 'SENTENCE_ARRANGEMENT',
      skill: 'READING',
      tag: 'Dialogue Order',
      prompt:
        'Choose the correct arrangement of the sentences to make a meaningful dialogue:',
      arrangementContext: {
        lines: [
          {
            label: 'a',
            speaker: 'Anna',
            text: "It's more like a small city than just a palace, combining government seats, royal residence, leisure areas—and even state receptions.",
          },
          {
            label: 'b',
            speaker: 'Anna',
            text: 'Did you tour the banquet hall at Istana Nurul Iman yet?',
          },
          {
            label: 'c',
            speaker: 'Steve',
            text: 'Wow—it really reflects luxury on a massive scale.',
          },
          {
            label: 'd',
            speaker: 'Anna',
            text: 'And the palace even has a garage for 110 cars, five swimming pools and a mosque for 1,500 worshippers.',
          },
          {
            label: 'e',
            speaker: 'Steve',
            text: 'Not yet—but Anna described it having Italian marble, granite from Shanghai, Chinese silk, and solid gold door handles, with presidential chandeliers made of crystal.',
          },
        ],
        source: 'Adapted from Bright Workbook',
      },
      options: [
        { id: 'A', text: 'a – b – e – d – c' },
        { id: 'B', text: 'a – d – e – c – b' },
        { id: 'C', text: 'b – e – c – d – a' },
        { id: 'D', text: 'b – e – d – c – a' },
      ],
      correctOptionId: 'D',
      explanation:
        'Lượt lời luân phiên tự nhiên Anna ↔ Steve: (b) Anna hỏi Steve đã thăm phòng tiệc chưa → (e) Steve đáp "Not yet..." và kể vật liệu xa hoa → (d) Anna bổ sung thêm quy mô gara 110 xe, 5 hồ bơi → (c) Steve trầm trồ "Wow—it really reflects luxury..." → (a) Anna kết luận nơi này như một thành phố thu nhỏ.',
      points: 1,
      verified: true,
    },
    {
      id: 15,
      sectionId: 'C',
      type: 'SENTENCE_ARRANGEMENT',
      skill: 'READING',
      tag: 'Letter Order',
      prompt:
        'Choose the correct arrangement of the sentences to make a meaningful letter:',
      arrangementContext: {
        header: 'Dear ASEAN friends,',
        intro: "My name is Mai, and I’m from Vietnam.",
        lines: [
          {
            label: 'a',
            text: 'It was an unforgettable experience. We joined in traditional games like bamboo dancing, stilt walking, and tug of war.',
          },
          {
            label: 'b',
            text: 'Last summer, I had the wonderful opportunity to join a cultural exchange workshop for young participants from ASEAN countries.',
          },
          {
            label: 'c',
            text: 'I also took part in discussions about gender equality, cultural diversity, and peace in the region.',
          },
          {
            label: 'd',
            text: 'These fun activities taught us how to work as a team and become better leaders.',
          },
          {
            label: 'e',
            text: 'Thanks to that, I became more confident and better at sharing my ideas.',
          },
          {
            label: 'f',
            text: 'I believe that young people like us can play an important role in making our community better and more united.',
          },
        ],
        closing:
          "Thank you for giving us this chance. I hope we’ll meet again in the next event!",
        signature: 'Best wishes, Mai',
      },
      options: [
        { id: 'A', text: 'd – c – b – a – e – f' },
        { id: 'B', text: 'b – a – d – c – e – f' },
        { id: 'C', text: 'd – a – e – c – b – f' },
        { id: 'D', text: 'b – c – e – a – d – f' },
      ],
      correctOptionId: 'B',
      explanation:
        'Mạch thư hợp lý: (b) Mở đầu kể dịp tham gia workshop mùa hè trước → (a) Kể trải nghiệm trò chơi dân gian → (d) "These fun activities" nối trực tiếp trò chơi ở (a) → (c) "I also took part in discussions..." thêm hoạt động thảo luận → (e) "Thanks to that..." tự tin chia sẻ ý kiến hơn → (f) Kết luận vai trò giới trẻ.',
      points: 1,
      verified: true,
    },
    {
      id: 16,
      sectionId: 'C',
      type: 'SENTENCE_ARRANGEMENT',
      skill: 'READING',
      tag: 'Paragraph Order',
      prompt:
        'Choose the correct arrangement of the sentences to make a meaningful paragraph:',
      arrangementContext: {
        lines: [
          {
            label: 'a',
            text: 'With a history of co-chairing important ASEAN meetings and training officials, Vietnam shows leadership and unity in the region.',
          },
          {
            label: 'b',
            text: 'Vietnam joined ASEAN in 1995 and has participated actively in meetings to support regional cooperation.',
          },
          {
            label: 'c',
            text: 'Looking forward, Vietnam and its ASEAN partners are planning shared programs to develop education, culture, and peace for the future.',
          },
          {
            label: 'd',
            text: 'In recent years, it has promoted digital and green projects that help young people learn new skills.',
          },
          {
            label: 'e',
            text: 'While collaborating on trade and education agreements, Vietnam also works with other ASEAN members to protect the environment.',
          },
        ],
        source: 'Adapted from vietnamlawmagazine.vn',
      },
      options: [
        { id: 'A', text: 'b – e – d – a – c' },
        { id: 'B', text: 'b – e – a – c – d' },
        { id: 'C', text: 'b – d – e – a – c' },
        { id: 'D', text: 'b – d – a – e – c' },
      ],
      correctOptionId: 'A',
      explanation:
        'Trình tự thời gian & mạch chủ đề: (b) Gia nhập ASEAN năm 1995 → (e) Hợp tác thương mại, giáo dục & bảo vệ môi trường → (d) "In recent years" nối tiếp bằng các dự án số và xanh → (a) Khẳng định vai trò lãnh đạo qua lịch sử đồng chủ trì → (c) "Looking forward" hướng tới tương lai.',
      points: 1,
      verified: true,
    },
    {
      id: 17,
      sectionId: 'C',
      type: 'SENTENCE_ARRANGEMENT',
      skill: 'READING',
      tag: 'Paragraph Order',
      prompt:
        'Choose the correct arrangement of the sentences to make a meaningful paragraph:',
      arrangementContext: {
        lines: [
          {
            label: 'a',
            text: 'These activities not only spark joy, but also connect young and old, strengthen local identity, and preserve cultural traditions across Southeast Asia.',
          },
          {
            label: 'b',
            text: 'During daytime events, performers demonstrate stilt walking, showing balance and skill that entertain visitors of all ages.',
          },
          {
            label: 'c',
            text: 'Together, they create vibrant, shared experiences that define ASEAN unity.',
          },
          {
            label: 'd',
            text: 'Bamboo dancing, in which dancers move in and out of rhythmically clapping bamboo poles, adds color and traditional rhythm to celebrations.',
          },
          {
            label: 'e',
            text: 'In many ASEAN festivals, communities come together to celebrate their heritage with fireworks lighting up the night sky while folk games like tug of war bring people into friendly competition and unity.',
          },
        ],
      },
      options: [
        { id: 'A', text: 'e – b – d – a – c' },
        { id: 'B', text: 'e – b – a – d – c' },
        { id: 'C', text: 'e – d – b – a – c' },
        { id: 'D', text: 'e – d – a – b – c' },
      ],
      correctOptionId: 'A',
      explanation:
        'Trình tự miêu tả lễ hội ASEAN: (e) Giới thiệu chung về lễ hội & pháo hoa ban đêm, kéo co → (b) Chuyển sang hoạt động ban ngày "During daytime events" (đi cà kheo) → (d) Múa sạp bổ sung sắc màu lễ hội → (a) "These activities" tổng hợp ý nghĩa các hoạt động trên → (c) Kết bài gọn về sự gắn kết ASEAN.',
      points: 1,
      verified: true,
    },

    // ==================== SECTION D (18 - 22) ====================
    {
      id: 18,
      sectionId: 'D',
      type: 'PASSAGE_COMPLETION',
      skill: 'READING',
      tag: 'Sentence Meaning',
      prompt: 'Choose the best sentence to complete blank (18):',
      options: [
        {
          id: 'A',
          text: 'Being so close together is unfortunate because it has opened up real cultural exchange and trade',
        },
        {
          id: 'B',
          text: 'Their close proximity often causes more complex border challenges with time',
        },
        {
          id: 'C',
          text: 'Being near each other has made it easier for people to visit, trade, and share culture over time',
        },
        {
          id: 'D',
          text: 'This near location consistently prevents wider cultural sharing opportunities for people',
        },
      ],
      correctOptionId: 'C',
      explanation:
        'Đoạn 1 nhấn mạnh tình hữu nghị tích cực và sự gần gũi về địa lý với các nước láng giềng. Phương án C hợp logic tích cực: vị trí gần nhau giúp giao lưu, thương mại và chia sẻ văn hóa dễ dàng hơn (loại A "unfortunate", B "challenges", D "prevents").',
      points: 1,
      verified: true,
    },
    {
      id: 19,
      sectionId: 'D',
      type: 'PASSAGE_COMPLETION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Relative Clause',
      prompt: 'Choose the best clause to complete blank (19):',
      options: [
        { id: 'A', text: 'trying to stabilize and threaten the peace' },
        { id: 'B', text: 'that wants to become a stable economy in Asia' },
        { id: 'C', text: 'with many partners who value peace and stability' },
        { id: 'D', text: 'which always values peace and stability' },
      ],
      correctOptionId: 'D',
      explanation:
        'Mệnh đề quan hệ không xác định (có hai dấu phẩy bao quanh) bổ nghĩa cho "The country": phải dùng "which" (không được dùng "that" như ở B). A sai nghĩa ("threaten the peace").',
      points: 1,
      verified: true,
    },
    {
      id: 20,
      sectionId: 'D',
      type: 'PASSAGE_COMPLETION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Clause Structure',
      prompt: 'Choose the best phrase to complete blank (20):',
      options: [
        {
          id: 'A',
          text: 'collaborating with other regional countries and addressing common issues and goals',
        },
        {
          id: 'B',
          text: 'with others in the region to solve shared problems and reach common goals',
        },
        {
          id: 'C',
          text: 'to effectively address common economic challenges and global trade imbalances',
        },
        {
          id: 'D',
          text: 'with a move towards a greater focus on culture without joint economic projects',
        },
      ],
      correctOptionId: 'B',
      explanation:
        'Cấu trúc chuẩn "work with sb to do sth": "Vietnam also works with others in the region to solve shared problems and reach common goals". Từ "shared problems" làm tiền đề chính xác cho câu sau ("These include protecting the environment...").',
      points: 1,
      verified: true,
    },
    {
      id: 21,
      sectionId: 'D',
      type: 'PASSAGE_COMPLETION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Parallel Structure',
      prompt: 'Choose the best phrase to complete blank (21):',
      options: [
        {
          id: 'A',
          text: 'dealing with natural disasters, stopping cross-border crimes, and keeping the area safe',
        },
        {
          id: 'B',
          text: 'protecting their own country, preventing crime and ensuring domestic security',
        },
        {
          id: 'C',
          text: 'handled environmental issues, prevented crime and security of countries',
        },
        {
          id: 'D',
          text: 'studying history together, planning cross-border festivals and building monuments',
        },
      ],
      correctOptionId: 'A',
      explanation:
        'Cấu trúc liệt kê song song dạng V-ing sau "These include protecting the environment, ...": chỉ A vừa đúng song song V-ing vừa khớp ngữ cảnh hợp tác an ninh khu vực (loại B vì chỉ nói "domestic security", loại C vì chia quá khứ "handled").',
      points: 1,
      verified: true,
    },
    {
      id: 22,
      sectionId: 'D',
      type: 'PASSAGE_COMPLETION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Tense & Parallel',
      prompt: 'Choose the best predicate to complete blank (22):',
      options: [
        {
          id: 'A',
          text: 'had helped to build trust, improved understanding, and strengthened cooperation in the region',
        },
        {
          id: 'B',
          text: 'is continuously working to enhance regional relationships and mutual benefits',
        },
        {
          id: 'C',
          text: 'helps to build trust, improve understanding, and strengthen cooperation in the region',
        },
        {
          id: 'D',
          text: 'supported historical research, promoted farming, and encouraged travel',
        },
      ],
      correctOptionId: 'C',
      explanation:
        'Toàn bài chia thì Hiện tại đơn mô tả thực tế bền vững, đồng thời C dùng cấu trúc song song chuẩn "helps to build..., improve..., and strengthen..." tương ứng trực tiếp với 3 hoạt động được nêu trước đó (chương trình ASEAN, diễn tập chung, giao lưu văn hóa). Loại A/D vì sai thì quá khứ.',
      points: 1,
      verified: true,
    },

    // ==================== SECTION E (23 - 30) ====================
    {
      id: 23,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'NOT Mentioned',
      prompt:
        'Which of the following is **NOT MENTIONED** as an area of Vietnam’s participation in ASEAN?',
      options: [
        { id: 'A', text: 'Political and security cooperation' },
        { id: 'B', text: 'Promoting environmental protection' },
        { id: 'C', text: 'Enhancing regional infrastructure' },
        { id: 'D', text: 'Boosting economic integration' },
      ],
      correctOptionId: 'C',
      explanation:
        'Bài đọc đề cập đến kinh tế (Đoạn 2 — D), chính trị & an ninh (Đoạn 3 — A), và bảo vệ môi trường (Đoạn 4 — B). Không hề nhắc đến "phát triển cơ sở hạ tầng khu vực" (C).',
      points: 1,
      verified: true,
    },
    {
      id: 24,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Reference',
      prompt: 'The word **“Its”** in paragraph 1 refers to:',
      options: [
        { id: 'A', text: 'ASEAN' },
        { id: 'B', text: 'cooperation' },
        { id: 'C', text: 'Vietnam' },
        { id: 'D', text: 'the organization' },
      ],
      correctOptionId: 'C',
      explanation:
        'Câu trước viết: "Vietnam has been actively involved in regional cooperation... Its participation in ASEAN..." → "Its" quy chiếu về chủ ngữ chính là "Vietnam".',
      points: 1,
      verified: true,
    },
    {
      id: 25,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Antonym',
      prompt: 'The word **“favorable”** in paragraph 2 is **OPPOSITE** in meaning to:',
      options: [
        { id: 'A', text: 'beneficial' },
        { id: 'B', text: 'supportive' },
        { id: 'C', text: 'disadvantageous' },
        { id: 'D', text: 'positive' },
      ],
      correctOptionId: 'C',
      explanation:
        '"Favorable" (thuận lợi) trái nghĩa với "disadvantageous" (bất lợi). Các đáp án A, B, D đều gần nghĩa tích cực với "favorable".',
      points: 1,
      verified: true,
    },
    {
      id: 26,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Synonym',
      prompt: 'The word **“evident”** in paragraph 2 is closest in meaning to:',
      options: [
        { id: 'A', text: 'hidden' },
        { id: 'B', text: 'uncertain' },
        { id: 'C', text: 'obvious' },
        { id: 'D', text: 'different' },
      ],
      correctOptionId: 'C',
      explanation:
        '"Evident" = rõ ràng, hiển nhiên, đồng nghĩa trực tiếp với "obvious".',
      points: 1,
      verified: true,
    },
    {
      id: 27,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Paraphrase',
      prompt:
        'Which of the following best paraphrases the highlighted sentence in paragraph 3: *"Vietnam’s involvement in mechanisms like the ASEAN Regional Forum and the ASEAN Defense Ministers\' Meeting has also provided a platform for dialogue and cooperation among member states"*?',
      options: [
        {
          id: 'A',
          text: 'Vietnam has supported military expansion through ASEAN forums.',
        },
        {
          id: 'B',
          text: 'ASEAN meetings allow Vietnam to express national security concerns.',
        },
        {
          id: 'C',
          text: 'Vietnam uses regional forums to encourage discussion and collaboration.',
        },
        {
          id: 'D',
          text: 'Through forums, Vietnam addresses domestic issues with ASEAN partners.',
        },
      ],
      correctOptionId: 'C',
      explanation:
        '"Dialogue and cooperation" được diễn đạt tương đương bằng "discussion and collaboration", còn "mechanisms like ARF and ADMM" tương ứng với "regional forums".',
      points: 1,
      verified: true,
    },
    {
      id: 28,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'TRUE Detail',
      prompt: 'Which of the following statements is **TRUE** according to the passage?',
      options: [
        { id: 'A', text: 'Vietnam focuses solely on economic issues in ASEAN.' },
        {
          id: 'B',
          text: 'Vietnam has been inactive in ASEAN-led environmental projects.',
        },
        {
          id: 'C',
          text: 'Vietnam plays a leading role in all ASEAN defense initiatives.',
        },
        {
          id: 'D',
          text: 'Vietnam has supported regional peace through participation in forums.',
        },
      ],
      correctOptionId: 'D',
      explanation:
        'Đoạn 3 nêu rõ Việt Nam cam kết duy trì hòa bình, ổn định và tích cực tham gia các diễn đàn ARF, ADMM. Loại A ("solely"), B ("inactive"), C ("all" — phóng đại quá mức).',
      points: 1,
      verified: true,
    },
    {
      id: 29,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Paragraph Locate',
      prompt:
        'In which paragraph is Vietnam’s role in political and security cooperation discussed?',
      options: [
        { id: 'A', text: 'Paragraph 1' },
        { id: 'B', text: 'Paragraph 2' },
        { id: 'C', text: 'Paragraph 3' },
        { id: 'D', text: 'Paragraph 4' },
      ],
      correctOptionId: 'C',
      explanation:
        'Đoạn 3 mở đầu bằng: "Furthermore, the country has actively participated in ASEAN-led initiatives and forums aimed at addressing political and security challenges."',
      points: 1,
      verified: true,
    },
    {
      id: 30,
      sectionId: 'E',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Paragraph Locate',
      prompt:
        'In which paragraph is Vietnam’s involvement in environmental protection mentioned?',
      options: [
        { id: 'A', text: 'Paragraph 1' },
        { id: 'B', text: 'Paragraph 2' },
        { id: 'C', text: 'Paragraph 3' },
        { id: 'D', text: 'Paragraph 4' },
      ],
      correctOptionId: 'D',
      explanation:
        'Đoạn 4 tập trung vào phát triển bền vững, bảo tồn môi trường và Nhóm công tác ASEAN về Biến đổi khí hậu.',
      points: 1,
      verified: true,
    },

    // ==================== SECTION F (31 - 40) ====================
    {
      id: 31,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Sentence Insertion',
      prompt:
        'Where in the passage does the following phrase best fit? **"and effective cooperation among themselves."**',
      options: [
        { id: 'A', text: '[I]' },
        { id: 'B', text: '[II]' },
        { id: 'C', text: '[III]' },
        { id: 'D', text: '[IV]' },
      ],
      correctOptionId: 'D',
      explanation:
        'Cuối Đoạn 4 đang liệt kê 6 nguyên tắc cơ bản của Hiệp ước TAC ngăn cách bằng dấu chấm phẩy (;). Vị trí [IV] kết thúc chuỗi liệt kê này bằng liên từ "and" và dấu chấm câu: "...renunciation of the threat or use of force; and effective cooperation among themselves."',
      points: 1,
      verified: true,
    },
    {
      id: 32,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Antonym',
      prompt: 'The word **“abiding”** in paragraph 1 is **OPPOSITE** in meaning to:',
      options: [
        { id: 'A', text: 'respecting' },
        { id: 'B', text: 'temporary' },
        { id: 'C', text: 'loyal' },
        { id: 'D', text: 'consistent' },
      ],
      correctOptionId: 'B',
      explanation:
        '"Abiding" nghĩa là bền vững, lâu dài, không thay đổi → trái nghĩa trực tiếp với "temporary" (tạm thời).',
      points: 1,
      verified: true,
    },
    {
      id: 33,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Reference',
      prompt:
        'The word **“themselves”** (in the inserted phrase in paragraph 4) refers to:',
      options: [
        {
          id: 'A',
          text: 'the fundamental principles of the Treaty of Amity and Cooperation.',
        },
        { id: 'B', text: 'the relations between ASEAN Member Countries.' },
        { id: 'C', text: 'the ASEAN Member Countries.' },
        { id: 'D', text: 'the differences or disputes that arise.' },
      ],
      correctOptionId: 'C',
      explanation:
        'Câu mở đầu Đoạn 4 có chủ ngữ "ASEAN Member Countries have adopted the following fundamental principles in their relations with one another..." → "among themselves" chỉ sự hợp tác hiệu quả giữa chính các quốc gia thành viên ASEAN.',
      points: 1,
      verified: true,
    },
    {
      id: 34,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'VOCAB_GRAMMAR',
      tag: 'Synonym',
      prompt: 'The phrase **“bonded together”** in paragraph 3 is closest in meaning to:',
      options: [
        { id: 'A', text: 'divided equally' },
        { id: 'B', text: 'united closely' },
        { id: 'C', text: 'traded openly' },
        { id: 'D', text: 'developed separately' },
      ],
      correctOptionId: 'B',
      explanation:
        '"Bonded together" = gắn kết chặt chẽ với nhau, đồng nghĩa với "united closely".',
      points: 1,
      verified: true,
    },
    {
      id: 35,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'EXCEPT Detail',
      prompt: 'All of the following countries joined ASEAN after 1990 **EXCEPT**:',
      options: [
        { id: 'A', text: 'Vietnam.' },
        { id: 'B', text: 'Lao PDR.' },
        { id: 'C', text: 'Brunei.' },
        { id: 'D', text: 'Cambodia.' },
      ],
      correctOptionId: 'C',
      explanation:
        'Theo Đoạn 1: Brunei gia nhập ngày 8/1/1984 (trước năm 1990), trong khi Việt Nam (1995), Lào (1997) và Campuchia (1999) đều gia nhập sau năm 1990.',
      points: 1,
      verified: true,
    },
    {
      id: 36,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'TRUE Detail',
      prompt: 'Which of the following statements is **TRUE** according to the passage?',
      options: [
        {
          id: 'A',
          text: 'The ASEAN Community, comprising three pillars, was established on the 30th Anniversary of ASEAN.',
        },
        {
          id: 'B',
          text: 'Thailand was one of the five original Member Countries that established ASEAN in 1967.',
        },
        {
          id: 'C',
          text: 'The ASEAN Vision 2020 primarily focuses on internal affairs and discourages engagement with external partners.',
        },
        {
          id: 'D',
          text: 'The Treaty of Amity and Cooperation allows for the use of force as a last resort to settle disputes among members.',
        },
      ],
      correctOptionId: 'B',
      explanation:
        'Đoạn 1 nêu rõ 5 quốc gia sáng lập năm 1967 gồm Indonesia, Malaysia, Philippines, Singapore và Thailand (B đúng). A sai (3 trụ cột quyết nghị năm 2003, còn kỷ niệm 30 năm là ASEAN Vision 2020); C sai ("outward looking"); D sai ("renunciation of the threat or use of force").',
      points: 1,
      verified: true,
    },
    {
      id: 37,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Paragraph Summary',
      prompt: 'Which of the following best summarizes the main idea of paragraph 4?',
      options: [
        {
          id: 'A',
          text: 'The Treaty of Amity and Cooperation outlines the specific economic policies that ASEAN members must follow to ensure regional prosperity and stability.',
        },
        {
          id: 'B',
          text: "ASEAN's foundational principles, enshrined in the Treaty of Amity and Cooperation, guide member countries' interactions, emphasizing mutual respect, non-interference, and solving conflicts peacefully.",
        },
        {
          id: 'C',
          text: 'The primary objective of the Treaty of Amity and Cooperation is to establish a unified military alliance among Southeast Asian nations for collective defense.',
        },
        {
          id: 'D',
          text: "ASEAN Member Countries are encouraged to intervene in each other's internal affairs to prevent conflicts and promote a stronger regional identity.",
        },
      ],
      correctOptionId: 'B',
      explanation:
        'Đoạn 4 liệt kê toàn bộ các nguyên tắc nền tảng trong Hiệp ước TAC: tôn trọng độc lập chủ quyền, không can thiệp công việc nội bộ, giải quyết tranh chấp hòa bình và không dùng vũ lực → B tóm tắt chính xác nhất.',
      points: 1,
      verified: true,
    },
    {
      id: 38,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Paraphrase',
      prompt:
        'Which sentence best restates: **"the ASEAN Leaders resolved that an ASEAN Community shall be established comprising three pillars"**?',
      options: [
        {
          id: 'A',
          text: 'The three-pillar structure was rejected by ASEAN leaders as being too complicated.',
        },
        {
          id: 'B',
          text: 'ASEAN decided to create a community structure organized around three main components.',
        },
        {
          id: 'C',
          text: 'Leaders argued that only one pillar was necessary for the ASEAN Community.',
        },
        {
          id: 'D',
          text: 'The community would focus exclusively on economic cooperation, ignoring other areas.',
        },
      ],
      correctOptionId: 'B',
      explanation:
        '"Resolved" = decided (quyết nghị/quyết định); "be established comprising three pillars" = create a community structure organized around three main components.',
      points: 1,
      verified: true,
    },
    {
      id: 39,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Inference',
      prompt:
        'What can be inferred about the sovereignty of ASEAN Member Countries based on the Treaty of Amity and Cooperation?',
      options: [
        {
          id: 'A',
          text: 'Member countries are expected to surrender some aspects of their national sovereignty to a central ASEAN authority for greater regional integration.',
        },
        {
          id: 'B',
          text: 'The Treaty strongly emphasizes and protects the right of each member state to maintain its independence and national identity without external interference or coercion.',
        },
        {
          id: 'C',
          text: 'Sovereignty is a flexible concept within ASEAN, allowing for external intervention in internal affairs when deemed necessary for regional stability.',
        },
        {
          id: 'D',
          text: "The Treaty implies that mutual respect for sovereignty is conditional upon a country's economic contribution to the Association's overall development.",
        },
      ],
      correctOptionId: 'B',
      explanation:
        'TAC nhấn mạnh "mutual respect for the independence, sovereignty, equality, territorial integrity, and national identity" và "free from external interference, subversion or coercion" → suy ra B hoàn toàn chính xác.',
      points: 1,
      verified: true,
    },
    {
      id: 40,
      sectionId: 'F',
      type: 'READING_COMPREHENSION',
      skill: 'READING',
      tag: 'Main Idea',
      prompt: 'Which of the following best summarizes the main content of the passage?',
      options: [
        {
          id: 'A',
          text: 'Provides a detailed historical account of the conflicts and resolutions that shaped the formation and development of the Association of Southeast Asian Nations.',
        },
        {
          id: 'B',
          text: "Presents a comprehensive overview of ASEAN's foundational aspects, including its establishment, membership expansion, stated aims, community pillars, future vision, and guiding principles for inter-state relations.",
        },
        {
          id: 'C',
          text: 'Primarily focuses on the economic challenges and opportunities faced by the ASEAN Economic Community since its inception and its impact on regional trade.',
        },
        {
          id: 'D',
          text: 'Analyzes the geopolitical strategies employed by ASEAN to maintain regional peace and stability through military cooperation and defense alliances with external powers.',
        },
      ],
      correctOptionId: 'B',
      explanation:
        'Bài đọc bao quát lần lượt: (Đoạn 1) thành lập, mở rộng thành viên & mục tiêu; (Đoạn 2) 3 trụ cột cộng đồng; (Đoạn 3) Tầm nhìn 2020; (Đoạn 4) nguyên tắc quan hệ trong Hiệp ước TAC → B bao trùm đầy đủ nhất.',
      points: 1,
      verified: true,
    },
  ],
};
