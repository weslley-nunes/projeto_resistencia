import { MapNode, QuizQuestion } from '@/app/modulo1/data';

// --- BANCO DE QUESTÕES DA AVALIAÇÃO DE RECUPERAÇÃO (12 questões abrangendo todo o curso) ---
export const recoveryQuizQuestions: QuizQuestion[] = [
    // Etapa 01: Direito à Memória
    {
        id: 'rec-q1',
        question: 'No estudo do "Direito à Memória", o que caracteriza o etnocentrismo cultural?',
        options: [
            'A valorização equilibrada de todas as manifestações culturais.',
            'A postura de colocar a própria cultura como superior e julgar as demais a partir dos próprios valores.',
            'A pesquisa científica imparcial de povos tradicionais.',
            'O reconhecimento das memórias de povos silenciados pela historiografia.'
        ],
        correctAnswer: 1,
        explanation: 'O etnocentrismo ocorre quando um grupo utiliza seus próprios valores como régua para julgar outras culturas como inferiores, gerando apagamento e silenciamento.'
    },
    {
        id: 'rec-q2',
        question: 'Qual é o princípio central do Relativismo Cultural proposto por Franz Boas?',
        options: [
            'Definir uma cultura universal superior para padronizar a sociedade.',
            'Compreender cada cultura dentro do seu próprio contexto, lógica e significado.',
            'Desconsiderar a importância das tradições orais e populares.',
            'Restringir o conceito de cultura às grandes civilizações europeias.'
        ],
        correctAnswer: 1,
        explanation: 'O relativismo cultural afirma que toda sociedade produz cultura e que cada expressão cultural deve ser respeitada e compreendida em seu próprio contexto.'
    },
    {
        id: 'rec-q3',
        question: 'Segundo Emília Viotti da Costa, qual o risco enfrentado por um povo sem memória?',
        options: [
            'Aumentar a produção de bens materiais sem preservação.',
            'Ficar fadado a repetir no presente os mesmos erros cometidos no passado.',
            'Perder exclusivamente os monumentos arquitetônicos de pedra e cal.',
            'Deixar de participar de festivais culturais escolares.'
        ],
        correctAnswer: 1,
        explanation: 'A memória histórica é fundamental para a consciência crítica coletiva; sem ela, a sociedade corre o risco de repetir erros e injustiças do passado.'
    },

    // Etapa 02: Memória e Paisagem
    {
        id: 'rec-q4',
        question: 'Na relação entre cultura material e identidade, qual papel desempenham os objetos do cotidiano?',
        options: [
            'Servem apenas como elementos decorativos desprovidos de história.',
            'Atuam como suportes da memória, evocando afetos, vivências e pertencimento.',
            'Substituem a necessidade da transmissão oral entre gerações.',
            'Possuem valor patrimonial apenas quando tombados por órgãos federais.'
        ],
        correctAnswer: 1,
        explanation: 'Objetos cotidianos (como fotografias, utensílios e lembranças) funcionam como suportes materiais da nossa memória individual e coletiva.'
    },
    {
        id: 'rec-q5',
        question: 'Conforme trabalhado na Etapa 02, quais são as três dimensões que constituem os "lugares de memória"?',
        options: [
            'Econômica, turística e comercial.',
            'Material, simbólica e funcional.',
            'Arquitetônica, privada e exclusiva.',
            'Monumental, estatal e obrigatória.'
        ],
        correctAnswer: 1,
        explanation: 'Os lugares de memória articulam materialidade (espaço físico), simbolismo (significados afetivos e culturais) e funcionalidade (uso e transmissão social).'
    },
    {
        id: 'rec-q6',
        question: 'Como a paisagem cultural é compreendida pela antropologia e pela educação patrimonial?',
        options: [
            'Como uma área natural totalmente intocada pela ação humana.',
            'Como parte do patrimônio cultural onde estão inscritas as crenças, os saberes e os fazeres de um grupo.',
            'Como um cenário estático sem relação com a identidade das comunidades locais.',
            'Apenas como um território destinado à exploração econômica.'
        ],
        correctAnswer: 1,
        explanation: 'A paisagem torna-se cultural quando carrega as marcas da convivência, dos saberes, das crenças e da história das populações que nela vivem.'
    },

    // Etapa 03: Educação Patrimonial
    {
        id: 'rec-q7',
        question: 'Para Bezerra Menezes, qual é o sentido profundo de "educar" no contexto da Educação Patrimonial?',
        options: [
            'Repassar datas históricas para memorização passiva pelos estudantes.',
            'Promover a autonomia dos indivíduos, garantindo condições para que continuem a educar-se.',
            'Padronizar os costumes locais segundo modelos externos.',
            'Limitar o ensino do patrimônio às visitas ocasionais a museus.'
        ],
        correctAnswer: 1,
        explanation: 'Educar significa promover autonomia, permitindo que os sujeitos interpretem criticamente sua realidade e reconheçam o valor da própria cultura.'
    },
    {
        id: 'rec-q8',
        question: 'No contexto regional do Tocantins, qual é o papel social da Educação Patrimonial?',
        options: [
            'Uniformizar a identidade regional, apagando diferenças comunitárias.',
            'Atuar como mediação entre memória, identidade e patrimônio, valorizando povos indígenas, quilombolas e comunidades tradicionais.',
            'Priorizar apenas bens reconhecidos internacionalmente pela UNESCO.',
            'Substituir o currículo escolar regular por atividades exclusivamente turísticas.'
        ],
        correctAnswer: 1,
        explanation: 'No Tocantins, a Educação Patrimonial legitima e valoriza as heranças históricas de comunidades quilombolas, indígenas, ribeirinhas e saberes populares locais.'
    },
    {
        id: 'rec-q9',
        question: 'Em consonância com a Portaria IPHAN nº 137/2016 e as Leis 10.639/2003 e 11.645/2008, o trabalho educativo com patrimônio na escola deve:',
        options: [
            'Focar somente em grandes monumentos oficiais da capital.',
            'Promover equidade, inclusão social, diálogo com o território educativo e valorização das matrizes afro-brasileiras e indígenas.',
            'Evitar a participação de mestres de ofício e lideranças comunitárias.',
            'Tratar a cultura popular como expressão secundária diante da cultura erudita.'
        ],
        correctAnswer: 1,
        explanation: 'A legislação e as diretrizes do IPHAN defendem o território educativo, a participação social e o reconhecimento pleno das matrizes indígenas e afro-brasileiras.'
    },

    // Etapa 04: Gestão Participativa do Patrimônio
    {
        id: 'rec-q10',
        question: 'O que expressa a frase de Nego Bispo (2023) — "Nós somos o começo, o meio e o começo" — no contexto da preservação cultural?',
        options: [
            'Que as culturas tradicionais são estáticas e destinadas ao desaparecimento.',
            'A circularidade e continuidade das gerações: somos herdeiros dos que vieram antes e elo para os que virão.',
            'Que cada geração deve romper completamente com a memória de seus ancestrais.',
            'Que o patrimônio só existe quando registrado em documentos oficiais.'
        ],
        correctAnswer: 1,
        explanation: 'A concepção de Nego Bispo evidencia a continuidade ancestral e comunitária: a cultura se renova em fluxo circular por meio das gerações.'
    },
    {
        id: 'rec-q11',
        question: 'Qual instrumento de planejamento urbano tornou-se obrigatório após a Constituição Federal de 1988 (e Estatuto da Cidade) para municípios com mais de 20 mil habitantes?',
        options: [
            'Plano de Padronização Arquitetônica.',
            'Plano Diretor.',
            'Estatuto do Turismo Monumental.',
            'Código Exclusivo de Restauração.'
        ],
        correctAnswer: 1,
        explanation: 'O Plano Diretor é o instrumento básico da política urbana que deve articular desenvolvimento municipal e preservação da memória e do patrimônio local.'
    },
    {
        id: 'rec-q12',
        question: 'Na gestão participativa do patrimônio cultural, quem deve atuar na proteção e valorização dos bens culturais?',
        options: [
            'Apenas técnicos do IPHAN e arquitetos especialistas.',
            'Exclusivamente o setor turístico privado.',
            'Diversos atores em conjunto: poder público, instituições e, sobretudo, a comunidade local como principal guardiã.',
            'Somente o governo federal por meio de decretos.'
        ],
        correctAnswer: 2,
        explanation: 'A preservação só é efetiva e legítima quando envolve a comunidade local — que reconhece, vive e defende seu patrimônio — em diálogo com o poder público.'
    }
];

// --- UNIDADES DE REVISÃO E RECUPERAÇÃO ---
export interface RecoveryUnit {
    id: string;
    stepNumber: number;
    etapaRef: string;
    title: string;
    subtitle: string;
    summary: string;
    keyPoints: string[];
    quote?: {
        text: string;
        author: string;
    };
    educoinsReward: number;
}

export const recoveryUnits: RecoveryUnit[] = [
    {
        id: 'rec-etapa1',
        stepNumber: 1,
        etapaRef: 'Revisão • Etapa 01',
        title: 'Direito à Memória, Cultura e Alteridade',
        subtitle: 'Fundamentos antropológicos, etnocentrismo e relativismo cultural',
        summary:
            'A memória é um direito fundamental. Construções historiográficas excludentes historicamente silenciaram povos indígenas, africanos e comunidades tradicionais. Superar o etnocentrismo — a tendência de julgar outras culturas como inferiores — exige adotar o relativismo cultural (Franz Boas) e a vocação holística de respeito à alteridade.',
        keyPoints: [
            'Ubuntu ("Eu sou porque somos"): a identidade nasce na relação com a coletividade.',
            'Etnocentrismo x Relativismo Cultural: cada cultura possui lógica própria e deve ser compreendida em seu contexto.',
            'Emília Viotti da Costa: um povo sem memória corre o risco de repetir os mesmos erros do passado.',
            'As Leis 10.639/2003 e 11.645/2008 fortalecem o reconhecimento das histórias afro-brasileira e indígena na escola.'
        ],
        quote: {
            text: 'Um povo sem memória é um povo sem história. E um povo sem história está fadado a cometer, no presente e no futuro, os mesmos erros do passado.',
            author: 'Emília Viotti da Costa'
        },
        educoinsReward: 40
    },
    {
        id: 'rec-etapa2',
        stepNumber: 2,
        etapaRef: 'Revisão • Etapa 02',
        title: 'Memória, Suportes e Paisagem Cultural',
        subtitle: 'Objetos afetivos, lugares de memória e pertencimento territorial',
        summary:
            'Nossa memória se apoia em objetos, narrativas, cheiros, cantigas e paisagens. Os "lugares de memória" reúnem três sentidos inseparáveis: material, simbólico e funcional. Quando as crenças, os saberes e os fazeres de uma comunidade se inscrevem no espaço, a paisagem natural transforma-se em paisagem cultural.',
        keyPoints: [
            'Objetos como suportes de memória: guardam vínculos afetivos e histórias familiares e coletivas.',
            'Lugares de memória: possuem dimensões material, simbólica e funcional.',
            'Paisagem cultural: resultado da interação viva entre a comunidade, seus saberes e o território.',
            'Conhecer e reconhecer o valor simbólico de um patrimônio é o primeiro passo para preservá-lo.'
        ],
        quote: {
            text: 'A memória é contrária ao tempo: enquanto o tempo passa, a memória eterniza o que realmente importa.',
            author: 'Reflexão a partir de Adélia Prado'
        },
        educoinsReward: 40
    },
    {
        id: 'rec-etapa3',
        stepNumber: 3,
        etapaRef: 'Revisão • Etapa 03',
        title: 'Educação Patrimonial no Contexto Regional',
        subtitle: 'Autonomia, alfabetização cultural e territórios do Tocantins',
        summary:
            'A Educação Patrimonial aproxima a escola da vida comunitária por meio da "alfabetização cultural" (Paulo Freire) e da promoção da autonomia (Bezerra Menezes). No Tocantins, investir em Educação Patrimonial significa reconhecer o território como espaço de memória viva, valorizando comunidades quilombolas como Kalunga do Mimoso e Lagoa da Pedra, povos indígenas e mestres de ofício.',
        keyPoints: [
            'Bezerra Menezes: educar é promover a autonomia para que o sujeito continue a educar-se.',
            'Função social: transformar informação em conhecimento para apropriação democrática do patrimônio.',
            'Portaria IPHAN nº 137/2016: estimula participação social, território educativo e intersetorialidade.',
            'Oficinas de artes e ofícios, contação de histórias e roteiros culturais conectam teoria e prática na escola.'
        ],
        quote: {
            text: 'Educar é garantir ao indivíduo condições para que ele continue a educar-se. Em outras palavras, educar é promover a autonomia dos indivíduos.',
            author: 'Ulpiano Bezerra de Meneses'
        },
        educoinsReward: 40
    },
    {
        id: 'rec-etapa4',
        stepNumber: 4,
        etapaRef: 'Revisão • Etapa 04',
        title: 'Gestão Participativa do Patrimônio Cultural',
        subtitle: 'Legislação, Plano Diretor, teorias da preservação e protagonismo comunitário',
        summary:
            'O conceito de patrimônio ampliou-se do monumento isolado para o patrimônio imaterial, natural e territorial. A Constituição Federal de 1988 (Art. 215 e 216) e o Estatuto da Cidade (Plano Diretor) consagram a participação cidadã. Preservar não é tarefa exclusiva de especialistas: a comunidade é a principal guardiã do seu legado.',
        keyPoints: [
            'Nego Bispo (2023): "Nós somos o começo, o meio e o começo" — circularidade e continuidade ancestral.',
            'Correntes teóricas: Viollet-le-Duc (intervencionismo/restauração ideal) vs. John Ruskin (conservação e respeito à autenticidade).',
            'Plano Diretor: instrumento obrigatório para municípios acima de 20 mil habitantes, articulando cidade e memória.',
            'Gestão participativa: atuação conjunta de comunidade, escola, conselhos municipais e poder público.'
        ],
        quote: {
            text: 'Nós somos o começo, o meio e o começo.',
            author: 'Antônio Bispo dos Santos (Nego Bispo, 2023)'
        },
        educoinsReward: 40
    }
];

export const recoveryMapNodes: MapNode[] = [
    ...recoveryUnits.map((unit, idx) => ({
        id: unit.id,
        title: unit.title,
        description: unit.subtitle,
        x: 15 + idx * 18,
        y: idx % 2 === 0 ? 75 : 40,
        type: (idx === 0 ? 'start' : 'lesson') as MapNode['type'],
        educoinsReward: unit.educoinsReward,
        slides: [
            {
                type: 'text' as const,
                title: unit.title,
                content: unit.summary
            }
        ]
    })),
    {
        id: 'rec-pratica',
        title: 'Atividade Prática Integradora',
        description: 'Entrega consolidada para regularização de atividades práticas atrasadas.',
        x: 82,
        y: 65,
        type: 'challenge',
        educoinsReward: 80,
        slides: []
    },
    {
        id: 'rec-prova-final',
        title: 'Avaliação Final de Recuperação',
        description: 'Prova integradora cuja nota substitui a nota de todo o curso.',
        x: 90,
        y: 25,
        type: 'final',
        educoinsReward: 200,
        slides: []
    }
];
