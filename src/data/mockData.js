export const CATEGORIES = [
  { id: 'technology-updates',   label: 'Technology Updates',         labelHi: 'प्रौद्योगिकी अपडेट',         icon: 'Monitor'    },
  { id: 'egov-products',        label: 'eGov Products & Services',   labelHi: 'ई-गव उत्पाद और सेवाएं',      icon: 'Globe'      },
  { id: 'from-the-states',      label: 'From the States',            labelHi: 'राज्यों से',                  icon: 'MapPin'     },
  { id: 'district-informatics', label: 'District Informatics',       labelHi: 'जिला सूचना विज्ञान',         icon: 'Building2'  },
  { id: 'infocus',              label: 'Infocus',                    labelHi: 'इनफोकस',                     icon: 'Focus'      },
  { id: 'appscape',             label: 'Appscape',                   labelHi: 'ऐपस्केप',                    icon: 'Smartphone' },
  { id: 'international-egov',   label: 'International eGov Update',  labelHi: 'अंतर्राष्ट्रीय ई-गव अपडेट',  icon: 'Globe2'     },
  { id: 'accolades',            label: 'Accolades',                  labelHi: 'पुरस्कार',                   icon: 'Award'      },
];

export const QUARTERS = [
  { id: 'Q4-2025', label: 'Q4 2025 (Oct–Dec)' },
  { id: 'Q3-2025', label: 'Q3 2025 (Jul–Sep)' },
  { id: 'Q2-2025', label: 'Q2 2025 (Apr–Jun)' },
  { id: 'Q1-2025', label: 'Q1 2025 (Jan–Mar)' },
  { id: 'Q4-2024', label: 'Q4 2024 (Oct–Dec)' },
  { id: 'Q1-2024', label: 'Q1 2024 (Jan–Mar)' },
];

export const INITIAL_USERS = [
  {
    id: 'admin-01',
    username: 'admin',
    password: 'Admin@321',
    name: 'System Administrator',
    nameHi: 'सिस्टम प्रशासक',
    role: 'admin',
    designation: 'System Administrator, NIC',
    email: 'admin@informatics.gov.in',
    assignedCategories: [], 
  },
  {
    id: 'author-01',
    username: 'author',
    password: 'Author@321',
    name: 'Rajesh Kumar',
    nameHi: 'राजेश कुमार',
    role: 'author',
    designation: 'Senior Technical Director, NIC',
    email: 'rajesh.kumar@nic.in',
    assignedCategories: ['technology-updates', 'egov-products', 'appscape'],
  },
  {
    id: 'editor-01',
    username: 'editor',
    password: 'Editor@321',
    name: 'Priya Sharma',
    nameHi: 'प्रिया शर्मा',
    role: 'editor',
    designation: 'Deputy Director General, NIC',
    email: 'priya.sharma@nic.in',
    assignedCategories: ['technology-updates', 'from-the-states', 'district-informatics', 'infocus'],
  },
  {
    id: 'editor-02',
    username: 'editor2',
    password: 'Editor@321',
    name: 'Amit Verma',
    nameHi: 'अमित वर्मा',
    role: 'editor',
    designation: 'Scientist-F, NIC',
    email: 'amit.verma@nic.in',
    assignedCategories: ['egov-products', 'international-egov', 'accolades', 'appscape'],
  },
  {
    id: 'editor-03',
    username: 'editor3',
    password: 'Editor@321',
    name: 'Sunita Gupta',
    nameHi: 'सुनीता गुप्ता',
    role: 'editor',
    designation: 'Scientist-E, NIC',
    email: 'sunita.gupta@nic.in',
    assignedCategories: ['technology-updates', 'from-the-states', 'district-informatics', 'egov-products'],
  },
];

export const INITIAL_ARTICLES = [
  {
    id: 'art-01',
    category: 'technology-updates',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'NIC Assam: Successful Publication of HSLC Examination Results 2025',
    titleHi: 'एनआईसी असम: एचएसएलसी परीक्षा परिणाम 2025 का सफल प्रकाशन',
    bodyEn: "The National Informatics Centre (NIC) Assam state centre successfully designed, developed and deployed the highly scalable web infrastructure for the publication of High School Leaving Certificate (HSLC) Examination Results 2025. The platform handled a peak load of 4.5 lakh concurrent users seamlessly.\n\nBuilt on modern cloud-native architecture, the result portal utilized microservices to ensure continuous availability. Security audits were conducted rigorously to protect the sensitive student data.\n\nThe system's efficiency resulted in zero downtime during the critical period. It serves as a benchmark for other state-level examination boards looking to scale their digital infrastructure.",
    bodyHi: "राष्ट्रीय सूचना विज्ञान केंद्र (एनआईसी) असम राज्य केंद्र ने हाई स्कूल लीविंग सर्टिफिकेट (एचएसएलसी) परीक्षा परिणाम 2025 के प्रकाशन के लिए अत्यधिक स्केलेबल वेब बुनियादी ढांचे को सफलतापूर्वक डिजाइन, विकसित और तैनात किया है। प्लेटफॉर्म ने 4.5 लाख समवर्ती उपयोगकर्ताओं के पीक लोड को निर्बाध रूप से संभाला।\n\nआधुनिक क्लाउड-नेटिव आर्किटेक्चर पर निर्मित, परिणाम पोर्टल ने निरंतर उपलब्धता सुनिश्चित करने के लिए माइक्रोसर्विसेज का उपयोग किया। संवेदनशील छात्र डेटा की सुरक्षा के लिए सुरक्षा ऑडिट कड़ाई से आयोजित किए गए थे। महत्वपूर्ण अवधि के दौरान सिस्टम की दक्षता के परिणामस्वरूप कोई डाउनटाइम नहीं हुआ। यह अपने डिजिटल बुनियादी ढांचे को बढ़ाने के इच्छुक अन्य राज्य-स्तरीय परीक्षा बोर्डों के लिए एक बेंचमार्क के रूप में कार्य करता है।",
    date: '29 Nov, 2025',
    status: 'published',
    ratings: {
      'editor-01': {
        relevance: 8,
        currency: 9,
        innovation: 7,
        comment: 'Well documented. The performance metrics are particularly compelling.',
        submittedAt: '2025-11-15'
      },
      'editor-03': {
        relevance: 9,
        currency: 8,
        innovation: 8,
        comment: 'Excellent implementation of cloud-native principles at scale.',
        submittedAt: '2025-11-16'
      }
    }
  },
  {
    id: 'art-02',
    category: 'technology-updates',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Blockchain-Based Land Records System Covers 28 Million Parcels in Andhra Pradesh',
    titleHi: 'ब्लॉकचेन-आधारित भूमि रिकॉर्ड प्रणाली ने आंध्र प्रदेश में 28 मिलियन पार्सल को कवर किया',
    bodyEn: "The implementation of blockchain technology for land records management in Andhra Pradesh has set a new standard for immutability and transparency. Over 28 million land parcels have now been secured using this distributed ledger system.\n\nThe initiative addresses long-standing challenges of land dispute and fraudulent property registrations. By maintaining a crystal-clear lineage of ownership and transactions, the system has expedited property mutation processes significantly.",
    bodyHi: "आंध्र प्रदेश में भूमि रिकॉर्ड प्रबंधन के लिए ब्लॉकचेन तकनीक के कार्यान्वयन ने अपरिवर्तनीयता और पारदर्शिता के लिए एक नया मानक स्थापित किया है। इस वितरित लेज़र प्रणाली का उपयोग करके अब 28 मिलियन से अधिक भूमि पार्सल सुरक्षित किए गए हैं।\n\nयह पहल भूमि विवाद और धोखाधड़ी पंजीकरण की चुनौतियों का समाधान करती है। स्वामित्व और लेनदेन की एक क्रिस्टल-स्पष्ट वंशावली को बनाए रखकर, सिस्टम ने संपत्ति उत्परिवर्तन प्रक्रियाओं को काफी तेज कर दिया है।",
    date: '22 Oct, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-03',
    category: 'egov-products',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'UMANG App 3.0: 1,200 Government Services on One Platform',
    titleHi: 'उमंग ऐप 3.0: एक मंच पर 1,200 सरकारी सेवाएं',
    bodyEn: "The latest iteration of the UMANG (Unified Mobile Application for New-age Governance) app brings an unprecedented array of 1,200 government services into the hands of citizens. The 3.0 release focuses heavily on AI-driven personalization and regional language support.\n\nNew features include voice-based service navigation and predictive document requirements for schematic benefits. The app is actively driving the Digital India vision by offering a true unified gateway to all tiers of government.",
    bodyHi: "उमंग ऐप का नवीनतम संस्करण नागरिकों के हाथों में 1,200 सरकारी सेवाओं को लाता है। 3.0 रिलीज़ एआई-संचालित निजीकरण और क्षेत्रीय भाषा समर्थन पर भारी ध्यान केंद्रित करता है।\n\nनई सुविधाओं में वॉयस-आधारित सेवा नेविगेशन और योजनाबद्ध लाभों के लिए पूर्वानुमानित दस्तावेज़ आवश्यकताएं शामिल हैं। ऐप सरकार के सभी स्तरों के लिए एक सच्चा एकीकृत प्रवेश द्वार प्रदान करके डिजिटल इंडिया विजन को सक्रिय रूप से आगे बढ़ा रहा है।",
    date: '15 Nov, 2025',
    status: 'published',
    ratings: {
      'editor-02': {
        relevance: 9,
        currency: 9,
        innovation: 8,
        comment: 'A major leap in G2C service delivery. The multi-language capabilities are impressive.',
        submittedAt: '2025-11-20'
      }
    }
  },
  {
    id: 'art-04',
    category: 'from-the-states',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Kerala e-Health Mission: 1,237 Health Institutions on Unified Digital Platform',
    titleHi: 'केरल ई-हेल्थ मिशन: एकीकृत डिजिटल प्लेटफॉर्म पर 1,237 स्वास्थ्य संस्थान',
    bodyEn: "The Kerala e-Health initiative has successfully onboarded 1,237 government health institutions onto a single, integrated digital healthcare platform. This massive undertaking ensures that patient Electronic Health Records (EHRs) are seamlessly accessible across primary, secondary, and tertiary care facilities.\n\nThe system has drastically reduced waiting times for patients and empowered medical professionals with crucial historical data at the point of care.",
    bodyHi: "केरल ई-हेल्थ पहल ने एक एकल, एकीकृत डिजिटल स्वास्थ्य देखभाल मंच पर 1,237 सरकारी स्वास्थ्य संस्थानों को सफलतापूर्वक जोड़ा है। यह सुनिश्चित करता है कि इलेक्ट्रॉनिक स्वास्थ्य रिकॉर्ड (ईएचआर) सुलभ हैं।\n\nप्रणाली ने रोगियों के लिए प्रतीक्षा समय को काफी कम कर दिया है और महत्वपूर्ण ऐतिहासिक डेटा के साथ चिकित्सा पेशेवरों को सशक्त बनाया है।",
    date: '10 Oct, 2025',
    status: 'published',
    ratings: {
      'editor-01': {
        relevance: 10,
        currency: 8,
        innovation: 7,
        comment: 'Great overview of a transformative state project.',
        submittedAt: '2025-10-15'
      }
    }
  },
  {
    id: 'art-05',
    category: 'district-informatics',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Smart Gram Panchayat Initiative: 1,400 Panchayats Digitized in Pune District',
    titleHi: 'स्मार्ट ग्राम पंचायत पहल: पुणे जिले में 1,400 पंचायतें डिजिटल',
    bodyEn: "In Pune district, the Smart Gram Panchayat initiative has revolutionized local governance by digitizing records and services across 1,400 village panchayats. Tax collection, birth/death registrations, and grievance redressal are now entirely paperless.\n\nNIC's local district centre spearheaded the training of Gram Sevaks to adapt to the new digital workflow.",
    bodyHi: "पुणे जिले में, स्मार्ट ग्राम पंचायत पहल ने 1,400 ग्राम पंचायतों में रिकॉर्ड और सेवाओं को डिजिटल करके स्थानीय शासन में क्रांति ला दी है। कर संग्रह, जन्म/मृत्यु पंजीकरण, और शिकायत निवारण अब पूरी तरह से कागज रहित हैं।",
    date: '02 Dec, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-06',
    category: 'infocus',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'India\'s Digital Public Infrastructure: A New Global Paradigm for Inclusive Development',
    titleHi: 'भारत का डिजिटल सार्वजनिक बुनियादी ढांचा: समावेशी विकास के लिए नया वैश्विक प्रतिमान',
    bodyEn: "India's approach to Digital Public Infrastructure (DPI), encompassing identity (Aadhaar), payments (UPI), and data-sharing (Data Empowerment and Protection Architecture), is emerging as a blueprint for the world. \n\nThis article explores how open protocols and public rails enable interoperable services that foster explosive private sector innovation while ensuring digital inclusion for every citizen.",
    bodyHi: "पहचान (आधार), भुगतान (यूपीआई) और डेटा-शेयरिंग को शामिल करते हुए डिजिटल पब्लिक इंफ्रास्ट्रक्चर (डीपीआई) के लिए भारत का दृष्टिकोण दुनिया के लिए एक खाका के रूप में उभर रहा है।\n\nयह लेख पड़ताल करता है कि कैसे खुले प्रोटोकॉल और सार्वजनिक रेल इंटरऑपरेबल सेवाओं को सक्षम करते हैं जो हर नागरिक के लिए डिजिटल समावेशन सुनिश्चित करते हुए विस्फोटक नवाचार को बढ़ावा देते हैं।",
    date: '05 Dec, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-07',
    category: 'appscape',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Poshan Tracker: 100% Anganwadi Centre Registration Achieved Nationally',
    titleHi: 'पोषण ट्रैकर: राष्ट्रीय स्तर पर 100% आंगनवाड़ी केंद्र पंजीकरण हासिल',
    bodyEn: "The Poshan Tracker application has hit a milestone by achieving 100% registration of Anganwadi Centres across the nation. This real-time monitoring tool tracks the nutritional status of pregnant women, lactating mothers, and children.\n\nThe real-time analytics have enabled policymakers to intervene effectively in areas showing signs of malnutrition, significantly impacting broad health outcomes.",
    bodyHi: "पोषण ट्रैकर एप्लिकेशन ने देश भर में आंगनवाड़ी केंद्रों के 100% पंजीकरण को प्राप्त करके एक मील का पत्थर मारा है। यह वास्तविक समय निगरानी उपकरण गर्भवती महिलाओं, स्तनपान कराने वाली माताओं और बच्चों की पोषण स्थिति को ट्रैक करता है।",
    date: '08 Dec, 2025',
    status: 'published',
    ratings: {
      'editor-02': {
        relevance: 10,
        currency: 9,
        innovation: 8,
        comment: 'High impact project covered well.',
        submittedAt: '2025-12-09'
      }
    }
  },
  {
    id: 'art-08',
    category: 'international-egov',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Estonia X-Road at 20: Lessons for India\'s API Setu Initiative',
    titleHi: 'एस्टोनिया एक्स-रोड 20 वर्ष का: भारत की भारतीय एपीआई सेतु पहल के लिए सबक',
    bodyEn: "Estonia's X-Road, the backbone of its digital society, recently celebrated its 20th anniversary. Its decentralized architecture for secure data exchange offers profound lessons for India as we scale our API Setu infrastructure.\n\nExamining the technical evolution and governance policies of X-Road highlights the importance of federated data ecosystems and legal foundations for inter-agency data sharing.",
    bodyHi: "एस्टोनिया का एक्स-रोड, डिजिटल समाज की रीढ़ है, जिसने हाल ही में अपनी 20 वीं वर्षगांठ मनाई है। सुरक्षित डेटा विनिमय के लिए इसका विकेन्द्रीकृत वास्तुकला भारत के लिए गहन सबक प्रदान करता है।",
    date: '12 Dec, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-09',
    category: 'accolades',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'NIC Wins United Nations Public Service Award 2025 for ABDM Infrastructure',
    titleHi: 'एनआईसी ने एबीएम अवसंरचना के लिए संयुक्त राष्ट्र लोक सेवा पुरस्कार 2025 जीता',
    bodyEn: "The Ayushman Bharat Digital Mission (ABDM) core infrastructure, designed and maintained by NIC, has been honored with the prestigious United Nations Public Service Award for 2025 in the category of 'Innovation in Digital Government'.\n\nThe award recognizes the platform's role in democratizing healthcare access and creating a robust, interoperable healthcare backbone for over a billion people.",
    bodyHi: "एनआईसी द्वारा डिजाइन और रखरखाव किए गए आयुष्मान भारत डिजिटल मिशन (एबीडीएम) के मुख्य बुनियादी ढांचे को 'डिजिटल सरकार में नवाचार' की श्रेणी में 2025 के लिए प्रतिष्ठित संयुक्त राष्ट्र लोक सेवा पुरस्कार से सम्मानित किया गया है।",
    date: '15 Dec, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-10',
    category: 'accolades',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Digital India Awards 2025: Record 2,847 Nominations Across 62 Categories',
    titleHi: 'डिजिटल इंडिया अवार्ड्स 2025: 62 श्रेणियों में रिकॉर्ड 2,847 नामांकन',
    bodyEn: "The 9th edition of the Digital India Awards has witnessed unprecedented participation with a record 2,847 nominations from government entities at the central, state, and district levels. \n\nThe enthusiasm highlights the fierce commitment to innovation in public service delivery and the growing maturity of e-governance across the nation.",
    bodyHi: "डिजिटल इंडिया अवार्ड्स के 9वें संस्करण में केंद्रीय, राज्य और जिला स्तर पर सरकारी संस्थाओं से रिकॉर्ड 2,847 नामांकन के साथ अभूतपूर्व भागीदारी देखी गई है।",
    date: '18 Dec, 2025',
    status: 'published',
    ratings: {
      'editor-02': {
        relevance: 10,
        currency: 10,
        innovation: 8,
        comment: 'Very encouraging numbers. Good coverage of the awards momentum.',
        submittedAt: '2025-12-20'
      }
    }
  },
  {
    id: 'art-11',
    category: 'appscape',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Kisan Suvidha: AI Crop Disease Detection Reaches 45 Lakh Monthly Queries',
    titleHi: 'किसान सुविधा: एआई फसल रोग का पता लगाने से 45 लाख मासिक प्रश्न',
    bodyEn: "The integration of AI-based crop disease detection within the Kisan Suvidha app has seen massive adoption, processing over 45 lakh queries monthly from farmers directly from their fields. \n\nBy leveraging localized image recognition models, the app not only identifies pests and diseases from a smartphone photo but also provides immediate, context-specific remedial measures in the farmer's native language.",
    bodyHi: "किसान सुविधा ऐप के भीतर एआई-आधारित फसल रोग का पता लगाने के एकीकरण को बड़े पैमाने पर अपनाया गया है, जिससे किसानों से प्रतिमाह 45 लाख से अधिक प्रश्नों की प्रक्रिया होती है।",
    date: '20 Dec, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-12',
    category: 'from-the-states',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Rajasthan Jan Soochna Portal: Proactive Disclosure of 117 Government Schemes',
    titleHi: 'राजस्थान जन सूचना पोर्टल: 117 सरकारी योजनाओं का सक्रिय खुलासा',
    bodyEn: "Rajasthan's pioneering Jan Soochna Portal has expanded its scope to proactively disclose the beneficiary details and implementation status of 117 government schemes across 60 departments.\n\nThis platform has fundamentally shifted the paradigm from 'Right to Information' to 'Right to Know', empowering citizens to audit government performance actively at the grassroots level.",
    bodyHi: "राजस्थान के अग्रणी जन सूचना पोर्टल ने 60 विभागों में 117 सरकारी योजनाओं के लाभार्थी विवरण और कार्यान्वयन की स्थिति का सक्रिय रूप से खुलासा करने के लिए अपने दायरे का विस्तार किया है।",
    date: '22 Dec, 2025',
    status: 'published',
    ratings: {
      'editor-01': {
        relevance: 9,
        currency: 8,
        innovation: 7,
        comment: 'Great initiative. Could use a chart showing adoption rates across districts.',
        submittedAt: '2025-12-24'
      },
      'editor-03': {
        relevance: 8,
        currency: 8,
        innovation: 9,
        comment: 'Excellent transparent governance model.',
        submittedAt: '2025-12-25'
      }
    }
  },
  {
    id: 'art-13',
    category: 'district-informatics',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'Wayanad Disaster Early Warning System: 96.3% Prediction Accuracy in First Season',
    titleHi: 'वायनाड आपदा पूर्व चेतावनी प्रणाली: पहले सीज़न में 96.3% भविष्यवाणी सटीकता',
    bodyEn: "Developed jointly by NIC and local disaster management authorities, the Wayanad Early Warning System, utilizing IoT sensors across vulnerable slopes, registered a 96.3% accuracy rate in predicting landslides during the recent monsoon season.\n\nThe system automatically deployed SMS alerts in Malayalam to at-risk communities 4 hours prior to potential incidents, drastically mitigating loss of life.",
    bodyHi: "एनआईसी और स्थानीय आपदा प्रबंधन अधिकारियों द्वारा संयुक्त रूप से विकसित, वायनाड पूर्व चेतावनी प्रणाली, कमजोर ढलानों पर आईओटी सेंसर का उपयोग करते हुए, हाल के मानसून के मौसम के दौरान भूस्खलन की भविष्यवाणी में 96.3% सटीकता दर दर्ज की गई।",
    date: '25 Dec, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-14',
    category: 'technology-updates',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'AI-Powered Chatbot Framework Deployed Across 47 Government Portals',
    titleHi: '47 सरकारी पोर्टलों में एआई-संचालित चैटबॉट ढांचा तैनात',
    bodyEn: "A standardized, multilingual AI chatbot framework developed by NIC's CoE for AI has been deployed across 47 prominent ministry portals. The chatbots are capable of handling vernacular queries using natural language processing.\n\nThis framework has reduced citizen support ticket volumes by 40% globally across these departments, providing instantaneous answers to complex schematic queries 24x7.",
    bodyHi: "एनआईसी के एआई उत्कृष्टता केंद्र द्वारा विकसित एक मानकीकृत, बहुभाषी एआई चैटबॉट ढांचा 47 प्रमुख मंत्रालय पोर्टलों में तैनात किया गया है।",
    date: '26 Dec, 2025',
    status: 'published',
    ratings: {}
  },
  {
    id: 'art-15',
    category: 'egov-products',
    quarter: 'Q4-2025',
    authorId: 'author-01',
    titleEn: 'DigiLocker Enterprise: Bulk Document Issuance for 2,400 Government Organizations',
    titleHi: 'डिजिलॉकर एंटरप्राइज: 2,400 सरकारी संगठनों के लिए थोक दस्तावेज़ जारी करना',
    bodyEn: "DigiLocker Enterprise has introduced a high-throughput API gateway facilitating bulk document issuance, which has now been integrated by 2,400 government departments and academic institutions.\n\nThis capability has streamlined the issuance of marksheets, certificates, and licenses at unprecedented scale, ensuring immediate digital availability for millions of citizens.",
    bodyHi: "डिजिलॉकर एंटरप्राइज ने एक उच्च-थ्रूपुट एपीआई गेटवे पेश किया है जो थोक दस्तावेज़ जारी करने की सुविधा प्रदान करता है, जिसे अब 2,400 सरकारी विभागों और शैक्षणिक संस्थानों द्वारा एकीकृत किया गया है।",
    date: '28 Dec, 2025',
    status: 'published',
    ratings: {
      'editor-02': {
        relevance: 10,
        currency: 9,
        innovation: 9,
        comment: 'A massive step forward for paperless governance.',
        submittedAt: '2025-12-29'
      }
    }
  }
];
