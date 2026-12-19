import type { MockTest, Question } from '@/src/types';

/**
 * Sample bilingual JEE Main questions (6 per subject: 4 MCQ + 2 Numerical)
 * with LaTeX expressions rendered via KaTeX.
 */
export const SAMPLE_QUESTIONS: readonly Question[] = [
  // Physics (1–6)
  {
    id: 'phy-1',
    subject: 'physics',
    type: 'mcq',
    chapterId: 'phy-kinematics',
    chapter: { en: 'Kinematics', hi: 'गतिकी' },
    difficulty: 'easy',
    prompt: {
      en: 'A particle moves along the $x$-axis such that its position is given by $x(t) = 3t^2 - 6t + 4$ (in metres, with $t$ in seconds). What is its instantaneous velocity at $t = 2\\text{ s}$?',
      hi: 'एक कण $x$-अक्ष के अनुदिश इस प्रकार गति करता है कि उसकी स्थिति $x(t) = 3t^2 - 6t + 4$ (मीटर में, $t$ सेकंड में) है। $t = 2\\text{ s}$ पर इसका तात्क्षणिक वेग क्या है?',
    },
    options: [
      { id: 'A', text: { en: '$0\\text{ m/s}$', hi: '$0\\text{ m/s}$' } },
      { id: 'B', text: { en: '$6\\text{ m/s}$', hi: '$6\\text{ m/s}$' } },
      { id: 'C', text: { en: '$12\\text{ m/s}$', hi: '$12\\text{ m/s}$' } },
      { id: 'D', text: { en: '$18\\text{ m/s}$', hi: '$18\\text{ m/s}$' } },
    ],
    correctOptionId: 'B',
    solution: {
      en: 'Instantaneous velocity is the derivative of position: $v(t) = \\dfrac{dx}{dt} = 6t - 6$. Substituting $t = 2\\text{ s}$ gives $v(2) = 6(2) - 6 = 6\\text{ m/s}$.',
      hi: 'तात्क्षणिक वेग स्थिति का अवकलज होता है: $v(t) = \\dfrac{dx}{dt} = 6t - 6$। $t = 2\\text{ s}$ रखने पर $v(2) = 6(2) - 6 = 6\\text{ m/s}$ प्राप्त होता है।',
    },
  },
  {
    id: 'phy-2',
    subject: 'physics',
    type: 'mcq',
    chapterId: 'phy-current',
    chapter: { en: 'Current Electricity', hi: 'विद्युत धारा' },
    difficulty: 'easy',
    prompt: {
      en: 'Two resistors of resistance $R_1 = 6\\,\\Omega$ and $R_2 = 12\\,\\Omega$ are connected in parallel across a $12\\text{ V}$ ideal battery. What is the total current drawn from the battery?',
      hi: '$R_1 = 6\\,\\Omega$ और $R_2 = 12\\,\\Omega$ के दो प्रतिरोधक एक $12\\text{ V}$ आदर्श बैटरी के समानांतर जुड़े हैं। बैटरी से प्रवाहित कुल धारा कितनी है?',
    },
    options: [
      { id: 'A', text: { en: '$1\\text{ A}$', hi: '$1\\text{ A}$' } },
      { id: 'B', text: { en: '$2\\text{ A}$', hi: '$2\\text{ A}$' } },
      { id: 'C', text: { en: '$3\\text{ A}$', hi: '$3\\text{ A}$' } },
      { id: 'D', text: { en: '$4\\text{ A}$', hi: '$4\\text{ A}$' } },
    ],
    correctOptionId: 'C',
    solution: {
      en: 'For parallel resistors, $\\dfrac{1}{R_{\\text{eq}}} = \\dfrac{1}{6} + \\dfrac{1}{12} = \\dfrac{3}{12} = \\dfrac{1}{4}$, so $R_{\\text{eq}} = 4\\,\\Omega$. By Ohm\'s law, $I = \\dfrac{V}{R_{\\text{eq}}} = \\dfrac{12}{4} = 3\\text{ A}$.',
      hi: 'समानांतर क्रम में तुल्य प्रतिरोध: $\\dfrac{1}{R_{\\text{eq}}} = \\dfrac{1}{6} + \\dfrac{1}{12} = \\dfrac{3}{12} = \\dfrac{1}{4}$, अतः $R_{\\text{eq}} = 4\\,\\Omega$। ओम के नियम से, $I = \\dfrac{V}{R_{\\text{eq}}} = \\dfrac{12}{4} = 3\\text{ A}$।',
    },
  },
  {
    id: 'phy-3',
    subject: 'physics',
    type: 'mcq',
    chapterId: 'phy-dual-nature',
    chapter: { en: 'Dual Nature of Matter', hi: 'द्रव्य की द्वैत प्रकृति' },
    difficulty: 'medium',
    prompt: {
      en: 'The de Broglie wavelength of a particle of mass $m$ and kinetic energy $K$ is given by:',
      hi: 'द्रव्यमान $m$ और गतिज ऊर्जा $K$ वाले कण की डी-ब्रॉग्ली तरंगदैर्घ्य किस सूत्र से दी जाती है?',
    },
    options: [
      {
        id: 'A',
        text: { en: '$\\lambda = \\dfrac{h}{\\sqrt{2mK}}$', hi: '$\\lambda = \\dfrac{h}{\\sqrt{2mK}}$' },
      },
      {
        id: 'B',
        text: { en: '$\\lambda = \\dfrac{h}{2mK}$', hi: '$\\lambda = \\dfrac{h}{2mK}$' },
      },
      {
        id: 'C',
        text: { en: '$\\lambda = \\dfrac{\\sqrt{2mK}}{h}$', hi: '$\\lambda = \\dfrac{\\sqrt{2mK}}{h}$' },
      },
      {
        id: 'D',
        text: { en: '$\\lambda = \\dfrac{h}{mK^2}$', hi: '$\\lambda = \\dfrac{h}{mK^2}$' },
      },
    ],
    correctOptionId: 'A',
    solution: {
      en: 'Momentum is related to kinetic energy by $p = \\sqrt{2mK}$. Using de Broglie\'s relation, $\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2mK}}$.',
      hi: 'संवेग और गतिज ऊर्जा में संबंध $p = \\sqrt{2mK}$ होता है। डी-ब्रॉग्ली संबंध से, $\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2mK}}$।',
    },
  },
  {
    id: 'phy-4',
    subject: 'physics',
    type: 'mcq',
    chapterId: 'phy-oscillations',
    chapter: { en: 'Oscillations & Waves', hi: 'दोलन एवं तरंगें' },
    difficulty: 'medium',
    prompt: {
      en: 'A simple pendulum of length $L$ executes small oscillations. If its length is increased to $4L$, its time period $T$ becomes:',
      hi: 'लंबाई $L$ वाला एक सरल लोलक छोटे दोलन करता है। यदि इसकी लंबाई बढ़ाकर $4L$ कर दी जाए, तो इसका आवर्तकाल $T$ हो जाएगा:',
    },
    options: [
      { id: 'A', text: { en: '$T/2$', hi: '$T/2$' } },
      { id: 'B', text: { en: '$2T$', hi: '$2T$' } },
      { id: 'C', text: { en: '$4T$', hi: '$4T$' } },
      { id: 'D', text: { en: '$\\sqrt{2}\\,T$', hi: '$\\sqrt{2}\\,T$' } },
    ],
    correctOptionId: 'B',
    solution: {
      en: 'The time period of a simple pendulum is $T = 2\\pi\\sqrt{\\dfrac{L}{g}}$. When $L$ becomes $4L$, $T\' = 2\\pi\\sqrt{\\dfrac{4L}{g}} = 2T$.',
      hi: 'सरल लोलक का आवर्तकाल $T = 2\\pi\\sqrt{\\dfrac{L}{g}}$ होता है। जब लंबाई $4L$ हो जाती है, तब $T\' = 2\\pi\\sqrt{\\dfrac{4L}{g}} = 2T$।',
    },
  },
  {
    id: 'phy-5',
    subject: 'physics',
    type: 'numerical',
    chapterId: 'phy-wep',
    chapter: { en: 'Work, Energy & Power', hi: 'कार्य, ऊर्जा और शक्ति' },
    difficulty: 'medium',
    prompt: {
      en: 'A body of mass $2\\text{ kg}$ is accelerated uniformly from rest to a speed of $10\\text{ m/s}$. Calculate the net work done (in joules) on the body using the work-energy theorem $$W = \\frac{1}{2}mv^2 - \\frac{1}{2}mu^2$$',
      hi: 'द्रव्यमान $2\\text{ kg}$ का एक पिंड विरामावस्था से एकसमान रूप से त्वरित होकर $10\\text{ m/s}$ की चाल प्राप्त करता है। कार्य-ऊर्जा प्रमेय $$W = \\frac{1}{2}mv^2 - \\frac{1}{2}mu^2$$ का उपयोग करके पिंड पर किया गया कुल कार्य (जूल में) ज्ञात कीजिए।',
    },
    correctNumeric: 100,
    solution: {
      en: 'Given $m = 2\\text{ kg}$, $u = 0$, and $v = 10\\text{ m/s}$. Therefore, $W = \\dfrac{1}{2}(2)(10)^2 - 0 = 100\\text{ J}$.',
      hi: 'दिया है: $m = 2\\text{ kg}$, $u = 0$, और $v = 10\\text{ m/s}$। अतः $W = \\dfrac{1}{2}(2)(10)^2 - 0 = 100\\text{ J}$।',
    },
  },
  {
    id: 'phy-6',
    subject: 'physics',
    type: 'numerical',
    chapterId: 'phy-electrostatics',
    chapter: { en: 'Electrostatics', hi: 'स्थिरवैद्युतिकी' },
    difficulty: 'hard',
    prompt: {
      en: 'A capacitor of capacitance $C = 5\\,\\mu\\text{F}$ is charged to a potential difference $V = 20\\text{ V}$. Find the magnitude of charge stored on the positive plate (in $\\mu\\text{C}$).',
      hi: 'धारिता $C = 5\\,\\mu\\text{F}$ वाले एक संधारित्र को $V = 20\\text{ V}$ विभवांतर तक आवेशित किया जाता है। धनात्मक प्लेट पर संचित आवेश का परिमाण ($\\mu\\text{C}$ में) ज्ञात कीजिए।',
    },
    correctNumeric: 100,
    solution: {
      en: 'Charge stored on a capacitor is $Q = CV = 5\\,\\mu\\text{F} \\times 20\\text{ V} = 100\\,\\mu\\text{C}$.',
      hi: 'संधारित्र पर संचित आवेश $Q = CV = 5\\,\\mu\\text{F} \\times 20\\text{ V} = 100\\,\\mu\\text{C}$ होता है।',
    },
  },

  // Chemistry (7–12)
  {
    id: 'chem-1',
    subject: 'chemistry',
    type: 'mcq',
    chapterId: 'chem-states-of-matter',
    chapter: { en: 'States of Matter', hi: 'द्रव्य की अवस्थाएँ' },
    difficulty: 'easy',
    prompt: {
      en: 'According to the ideal gas equation $PV = nRT$, what is the slope of a plot of $P$ versus $1/V$ at constant temperature $T$ for $n$ moles of gas?',
      hi: 'आदर्श गैस समीकरण $PV = nRT$ के अनुसार, नियत ताप $T$ पर गैस के $n$ मोल के लिए $P$ बनाम $1/V$ ग्राफ की प्रवणता (ढाल) क्या होगी?',
    },
    options: [
      { id: 'A', text: { en: '$nRT$', hi: '$nRT$' } },
      { id: 'B', text: { en: '$\\dfrac{nR}{T}$', hi: '$\\dfrac{nR}{T}$' } },
      { id: 'C', text: { en: '$\\dfrac{T}{nR}$', hi: '$\\dfrac{T}{nR}$' } },
      { id: 'D', text: { en: '$\\dfrac{1}{nRT}$', hi: '$\\dfrac{1}{nRT}$' } },
    ],
    correctOptionId: 'A',
    solution: {
      en: 'Rewriting $PV = nRT$ gives $P = (nRT)\\left(\\dfrac{1}{V}\\right)$. Comparing with $y = mx$, the slope of $P$ vs. $1/V$ is $m = nRT$.',
      hi: '$PV = nRT$ को $P = (nRT)\\left(\\dfrac{1}{V}\\right)$ लिखने और $y = mx$ से तुलना करने पर $P$ बनाम $1/V$ की प्रवणता $m = nRT$ मिलती है।',
    },
  },
  {
    id: 'chem-2',
    subject: 'chemistry',
    type: 'mcq',
    chapterId: 'chem-bonding',
    chapter: { en: 'Chemical Bonding', hi: 'रासायनिक आबंधन' },
    difficulty: 'easy',
    prompt: {
      en: 'What is the hybridization of the central carbon atom in methane ($\\text{CH}_4$)?',
      hi: 'मीथेन ($\\text{CH}_4$) में केंद्रीय कार्बन परमाणु का संकरण क्या है?',
    },
    options: [
      { id: 'A', text: { en: '$sp$', hi: '$sp$' } },
      { id: 'B', text: { en: '$sp^2$', hi: '$sp^2$' } },
      { id: 'C', text: { en: '$sp^3$', hi: '$sp^3$' } },
      { id: 'D', text: { en: '$sp^3d$', hi: '$sp^3d$' } },
    ],
    correctOptionId: 'C',
    solution: {
      en: 'In methane ($\\text{CH}_4$), carbon forms $4$ single $\\sigma$-bonds and has $0$ lone pairs (steric number $4$), giving $sp^3$ hybridization.',
      hi: 'मीथेन ($\\text{CH}_4$) में कार्बन $4$ एकल $\\sigma$-बंध बनाता है और कोई एकाकी युग्म नहीं होता (स्टेरिक संख्या $4$), अतः इसका संकरण $sp^3$ है।',
    },
  },
  {
    id: 'chem-3',
    subject: 'chemistry',
    type: 'mcq',
    chapterId: 'chem-kinetics',
    chapter: { en: 'Chemical Kinetics', hi: 'रासायनिक बलगतिकी' },
    difficulty: 'medium',
    prompt: {
      en: 'For a first-order reaction with rate constant $k$, the half-life period $t_{1/2}$ is given by:',
      hi: 'वेग स्थिरांक $k$ वाली प्रथम कोटि अभिक्रिया के लिए अर्ध-आयु काल $t_{1/2}$ का सूत्र है:',
    },
    options: [
      {
        id: 'A',
        text: { en: '$t_{1/2} = \\dfrac{\\ln 2}{k}$', hi: '$t_{1/2} = \\dfrac{\\ln 2}{k}$' },
      },
      {
        id: 'B',
        text: { en: '$t_{1/2} = \\dfrac{1}{k[A]_0}$', hi: '$t_{1/2} = \\dfrac{1}{k[A]_0}$' },
      },
      {
        id: 'C',
        text: { en: '$t_{1/2} = \\dfrac{[A]_0}{2k}$', hi: '$t_{1/2} = \\dfrac{[A]_0}{2k}$' },
      },
      {
        id: 'D',
        text: { en: '$t_{1/2} = \\dfrac{2k}{\\ln 2}$', hi: '$t_{1/2} = \\dfrac{2k}{\\ln 2}$' },
      },
    ],
    correctOptionId: 'A',
    solution: {
      en: 'The integrated first-order rate law is $t = \\dfrac{1}{k}\\ln\\dfrac{[A]_0}{[A]}$. At $t = t_{1/2}$, $[A] = \\dfrac{[A]_0}{2}$, giving $t_{1/2} = \\dfrac{\\ln 2}{k}$.',
      hi: 'प्रथम कोटि वेग नियम $t = \\dfrac{1}{k}\\ln\\dfrac{[A]_0}{[A]}$ है। $t = t_{1/2}$ पर $[A] = \\dfrac{[A]_0}{2}$ रखने पर $t_{1/2} = \\dfrac{\\ln 2}{k}$ प्राप्त होता है।',
    },
  },
  {
    id: 'chem-4',
    subject: 'chemistry',
    type: 'mcq',
    chapterId: 'chem-atomic-structure',
    chapter: { en: 'Atomic Structure', hi: 'परमाणु संरचना' },
    difficulty: 'medium',
    prompt: {
      en: 'Which quantum number determines the shape of an atomic orbital?',
      hi: 'कौन-सी क्वांटम संख्या परमाणु कक्षक के आकार को निर्धारित करती है?',
    },
    options: [
      { id: 'A', text: { en: 'Principal quantum number ($n$)', hi: 'मुख्य क्वांटम संख्या ($n$)' } },
      { id: 'B', text: { en: 'Azimuthal quantum number ($l$)', hi: 'द्विगंशी क्वांटम संख्या ($l$)' } },
      { id: 'C', text: { en: 'Magnetic quantum number ($m_l$)', hi: 'चुंबकीय क्वांटम संख्या ($m_l$)' } },
      { id: 'D', text: { en: 'Spin quantum number ($m_s$)', hi: 'चक्रण क्वांटम संख्या ($m_s$)' } },
    ],
    correctOptionId: 'B',
    solution: {
      en: 'The azimuthal (orbital angular momentum) quantum number $l$ defines the subshell ($s, p, d, f$) and determines the shape of an atomic orbital.',
      hi: 'द्विगंशी क्वांटम संख्या ($l$) उपकोश ($s, p, d, f$) को दर्शाती है और परमाणु कक्षक के आकार को निर्धारित करती है।',
    },
  },
  {
    id: 'chem-5',
    subject: 'chemistry',
    type: 'numerical',
    chapterId: 'chem-ionic-eq',
    chapter: { en: 'Ionic Equilibrium', hi: 'आयनिक साम्यावस्था' },
    difficulty: 'hard',
    prompt: {
      en: 'What is the $\\text{pH}$ of an aqueous solution having hydrogen ion concentration $[\\text{H}^+] = 10^{-3}\\text{ M}$ at $298\\text{ K}$?',
      hi: '$298\\text{ K}$ पर जिस जलीय विलयन में हाइड्रोजन आयन सांद्रता $[\\text{H}^+] = 10^{-3}\\text{ M}$ है, उसका $\\text{pH}$ कितना होगा?',
    },
    correctNumeric: 3,
    solution: {
      en: 'Using $\\text{pH} = -\\log_{10}[\\text{H}^+]$, we get $\\text{pH} = -\\log_{10}(10^{-3}) = 3$.',
      hi: 'सूत्र $\\text{pH} = -\\log_{10}[\\text{H}^+]$ से, $\\text{pH} = -\\log_{10}(10^{-3}) = 3$।',
    },
  },
  {
    id: 'chem-6',
    subject: 'chemistry',
    type: 'numerical',
    chapterId: 'chem-redox',
    chapter: { en: 'Redox Reactions', hi: 'रेडॉक्स अभिक्रियाएँ' },
    difficulty: 'hard',
    prompt: {
      en: 'Calculate the oxidation state of chromium ($\\text{Cr}$) in potassium dichromate, $\\text{K}_2\\text{Cr}_2\\text{O}_7$.',
      hi: 'पोटेशियम डाइक्रोमेट ($\\text{K}_2\\text{Cr}_2\\text{O}_7$) में क्रोमियम ($\\text{Cr}$) की ऑक्सीकरण अवस्था ज्ञात कीजिए।',
    },
    correctNumeric: 6,
    solution: {
      en: 'Let the oxidation state of $\\text{Cr}$ be $x$. Then $2(+1) + 2x + 7(-2) = 0 \\implies 2x = 12 \\implies x = +6$.',
      hi: 'माना $\\text{Cr}$ की ऑक्सीकरण अवस्था $x$ है। तब $2(+1) + 2x + 7(-2) = 0 \\implies 2x = 12 \\implies x = +6$।',
    },
  },

  // Mathematics (13–18)
  {
    id: 'math-1',
    subject: 'mathematics',
    type: 'mcq',
    chapterId: 'math-limits',
    chapter: { en: 'Limits & Continuity', hi: 'सीमा और सांतत्य' },
    difficulty: 'easy',
    prompt: {
      en: 'Evaluate the standard limit $$\\lim_{x \\to 0} \\frac{\\sin(3x)}{x}$$',
      hi: 'मानक सीमा का मान ज्ञात कीजिए: $$\\lim_{x \\to 0} \\frac{\\sin(3x)}{x}$$',
    },
    options: [
      { id: 'A', text: { en: '$0$', hi: '$0$' } },
      { id: 'B', text: { en: '$1$', hi: '$1$' } },
      { id: 'C', text: { en: '$3$', hi: '$3$' } },
      { id: 'D', text: { en: '$\\dfrac{1}{3}$', hi: '$\\dfrac{1}{3}$' } },
    ],
    correctOptionId: 'C',
    solution: {
      en: 'Multiply and divide by $3$: $\\lim_{x \\to 0} \\dfrac{\\sin(3x)}{x} = 3\\lim_{x \\to 0}\\dfrac{\\sin(3x)}{3x} = 3 \\times 1 = 3$.',
      hi: '$3$ से गुणा और भाग करने पर: $\\lim_{x \\to 0} \\dfrac{\\sin(3x)}{x} = 3\\lim_{x \\to 0}\\dfrac{\\sin(3x)}{3x} = 3 \\times 1 = 3$।',
    },
  },
  {
    id: 'math-2',
    subject: 'mathematics',
    type: 'mcq',
    chapterId: 'math-quadratic',
    chapter: { en: 'Quadratic Equations', hi: 'द्विघात समीकरण' },
    difficulty: 'easy',
    prompt: {
      en: 'If $\\alpha$ and $\\beta$ are the roots of the quadratic equation $x^2 - 7x + 10 = 0$, what is the value of $\\alpha^2 + \\beta^2$?',
      hi: 'यदि $\\alpha$ और $\\beta$ द्विघात समीकरण $x^2 - 7x + 10 = 0$ के मूल हैं, तो $\\alpha^2 + \\beta^2$ का मान क्या है?',
    },
    options: [
      { id: 'A', text: { en: '$29$', hi: '$29$' } },
      { id: 'B', text: { en: '$39$', hi: '$39$' } },
      { id: 'C', text: { en: '$49$', hi: '$49$' } },
      { id: 'D', text: { en: '$59$', hi: '$59$' } },
    ],
    correctOptionId: 'A',
    solution: {
      en: 'By Vieta\'s formulas, $\\alpha + \\beta = 7$ and $\\alpha\\beta = 10$. Hence $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta = 49 - 20 = 29$.',
      hi: 'वीटा के सूत्रों से $\\alpha + \\beta = 7$ और $\\alpha\\beta = 10$। इसलिए $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta = 49 - 20 = 29$।',
    },
  },
  {
    id: 'math-3',
    subject: 'mathematics',
    type: 'mcq',
    chapterId: 'math-diff',
    chapter: { en: 'Differentiation', hi: 'अवकलन' },
    difficulty: 'medium',
    prompt: {
      en: 'What is the derivative of $f(x) = e^{2x}\\sin x$ with respect to $x$?',
      hi: '$x$ के सापेक्ष $f(x) = e^{2x}\\sin x$ का अवकलज क्या है?',
    },
    options: [
      {
        id: 'A',
        text: { en: '$e^{2x}(2\\sin x + \\cos x)$', hi: '$e^{2x}(2\\sin x + \\cos x)$' },
      },
      {
        id: 'B',
        text: { en: '$e^{2x}(\\sin x + 2\\cos x)$', hi: '$e^{2x}(\\sin x + 2\\cos x)$' },
      },
      {
        id: 'C',
        text: { en: '$2e^{2x}\\cos x$', hi: '$2e^{2x}\\cos x$' },
      },
      {
        id: 'D',
        text: { en: '$e^{2x}(2\\sin x - \\cos x)$', hi: '$e^{2x}(2\\sin x - \\cos x)$' },
      },
    ],
    correctOptionId: 'A',
    solution: {
      en: 'Applying the product rule: $f\'(x) = \\left(2e^{2x}\\right)\\sin x + e^{2x}(\\cos x) = e^{2x}(2\\sin x + \\cos x)$.',
      hi: 'गुणन नियम लगाने पर: $f\'(x) = \\left(2e^{2x}\\right)\\sin x + e^{2x}(\\cos x) = e^{2x}(2\\sin x + \\cos x)$।',
    },
  },
  {
    id: 'math-4',
    subject: 'mathematics',
    type: 'mcq',
    chapterId: 'math-matrices',
    chapter: { en: 'Matrices & Determinants', hi: 'आव्यूह और सारणिक' },
    difficulty: 'medium',
    prompt: {
      en: 'The determinant of the matrix $\\begin{pmatrix} 3 & 2 \\\\ 1 & 4 \\end{pmatrix}$ is equal to:',
      hi: 'आव्यूह $\\begin{pmatrix} 3 & 2 \\\\ 1 & 4 \\end{pmatrix}$ का सारणिक बराबर है:',
    },
    options: [
      { id: 'A', text: { en: '$8$', hi: '$8$' } },
      { id: 'B', text: { en: '$10$', hi: '$10$' } },
      { id: 'C', text: { en: '$12$', hi: '$12$' } },
      { id: 'D', text: { en: '$14$', hi: '$14$' } },
    ],
    correctOptionId: 'B',
    solution: {
      en: 'For a $2 \\times 2$ matrix $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, the determinant is $ad - bc = (3)(4) - (2)(1) = 12 - 2 = 10$.',
      hi: '$2 \\times 2$ आव्यूह $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ का सारणिक $ad - bc = (3)(4) - (2)(1) = 12 - 2 = 10$ होता है।',
    },
  },
  {
    id: 'math-5',
    subject: 'mathematics',
    type: 'numerical',
    chapterId: 'math-integration',
    chapter: { en: 'Definite Integration', hi: 'निश्चित समाकलन' },
    difficulty: 'hard',
    prompt: {
      en: 'Evaluate the definite integral $$I = \\int_{0}^{2} (3x^2 + 2)\\,dx$$',
      hi: 'निश्चित समाकल का मान ज्ञात कीजिए: $$I = \\int_{0}^{2} (3x^2 + 2)\\,dx$$',
    },
    correctNumeric: 12,
    solution: {
      en: 'Integrating term by term: $I = \\left[x^3 + 2x\\right]_{0}^{2} = (2^3 + 2\\cdot 2) - 0 = 8 + 4 = 12$.',
      hi: 'पदवार समाकलन करने पर: $I = \\left[x^3 + 2x\\right]_{0}^{2} = (2^3 + 2\\cdot 2) - 0 = 8 + 4 = 12$।',
    },
  },
  {
    id: 'math-6',
    subject: 'mathematics',
    type: 'numerical',
    chapterId: 'math-vectors',
    chapter: { en: 'Vector Algebra', hi: 'सदिश बीजगणित' },
    difficulty: 'hard',
    prompt: {
      en: 'If $\\vec{a} = 2\\hat{i} - 3\\hat{j} + 6\\hat{k}$, find the magnitude $|\\vec{a}|$.',
      hi: 'यदि $\\vec{a} = 2\\hat{i} - 3\\hat{j} + 6\\hat{k}$ है, तो सदिश का परिमाण $|\\vec{a}|$ ज्ञात कीजिए।',
    },
    correctNumeric: 7,
    solution: {
      en: 'The magnitude of $\\vec{a}$ is $|\\vec{a}| = \\sqrt{2^2 + (-3)^2 + 6^2} = \\sqrt{4 + 9 + 36} = \\sqrt{49} = 7$.',
      hi: 'सदिश $\\vec{a}$ का परिमाण $|\\vec{a}| = \\sqrt{2^2 + (-3)^2 + 6^2} = \\sqrt{4 + 9 + 36} = \\sqrt{49} = 7$।',
    },
  },
];

export function getQuestionsForTest(_testId: string): readonly Question[] {
  return SAMPLE_QUESTIONS;
}

export function getTestById(testId: string): MockTest {
  return {
    id: testId,
    title: {
      en: 'JEE Main Sample Mock Test 1',
      hi: 'जेईई मेन सैंपल मॉक टेस्ट 1',
    },
    questions: SAMPLE_QUESTIONS,
  };
}
