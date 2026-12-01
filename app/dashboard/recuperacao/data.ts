import { MapNode, QuizQuestion } from '@/app/modulo1/data';

export const podcastQuizQuestions: QuizQuestion[] = [
    {
        id: 'pod-q1',
        question: 'Qual é o elemento mais importante para garantir a qualidade de um podcast educacional?',
        options: [
            'Ter um estúdio profissional com isolamento acústico caro.',
            'Clareza e limpeza do áudio, além de um bom planejamento de conteúdo.',
            'Gravar episódios com mais de duas horas de duração.',
            'Usar apenas efeitos sonoros sem roteiro definido.'
        ],
        correctAnswer: 1,
        explanation: 'Mesmo gravando com o celular em casa ou na escola, um áudio limpo (sem eco excessivo) e um conteúdo bem planejado garantem excelente experiência ao ouvinte.'
    },
    {
        id: 'pod-q2',
        question: 'Qual é a função do "Gancho" nos primeiros 30 segundos de um roteiro de podcast?',
        options: [
            'Ler a lista completa de agradecimentos e referências bibliográficas.',
            'Despertar a curiosidade do ouvinte com uma pergunta instigante ou história marcante logo no início.',
            'Colocar uma música longa de 2 minutos antes de começar a falar.',
            'Pedir desculpas por eventuais problemas técnicos futuros.'
        ],
        correctAnswer: 1,
        explanation: 'O gancho inicial prende a atenção do ouvinte nos primeiros segundos, apresentando o porquê de aquele episódio sobre patrimônio cultural ser relevante.'
    },
    {
        id: 'pod-q3',
        question: 'Qual dica ajuda a melhorar a gravação de áudio usando apenas o celular em um ambiente doméstico ou escolar?',
        options: [
            'Gravar em um salão vazio com bastante eco.',
            'Escolher um cômodo silencioso com cortinas, tapetes ou roupas para absorver o eco.',
            'Deixar o ventilador ligado bem próximo ao microfone.',
            'Falar o mais longe possível do aparelho.'
        ],
        correctAnswer: 1,
        explanation: 'Superfícies macias como cortinas, colchões e roupas absorvem a reverberação (eco) e deixam a voz muito mais nítida.'
    },
    {
        id: 'pod-q4',
        question: 'No editor gratuito Audacity, qual recurso é utilizado para remover chiados constantes de fundo antes de editar as falas?',
        options: [
            'Aumento de velocidade (Change Speed).',
            'Redução de Ruído (Noise Reduction), capturando o perfil de ruído de um trecho em silêncio.',
            'Inversão de faixa (Reverse).',
            'Exportação direta em PDF.'
        ],
        correctAnswer: 1,
        explanation: 'Selecionar alguns segundos de silêncio para capturar o perfil de ruído e aplicar a Redução de Ruído limpa o chiado constante da gravação.'
    },
    {
        id: 'pod-q5',
        question: 'Em qual formato de arquivo de áudio o episódio final costuma ser exportado para publicação em plataformas gratuitas como o Spotify for Podcasters?',
        options: [
            'DOCX',
            'MP3',
            'XLSX',
            'PNG'
        ],
        correctAnswer: 1,
        explanation: 'O formato MP3 oferece ótimo equilíbrio entre qualidade sonora e tamanho leve de arquivo, sendo aceito pelas principais plataformas de podcast.'
    }
];

export const podcastNodes: MapNode[] = [
    {
        id: 'rec-podcast-1',
        title: '1. O Poder do Podcast',
        description: 'Planejamento, tema patrimonial e visão geral do processo.',
        x: 15,
        y: 80,
        type: 'start',
        educoinsReward: 30,
        slides: [
            {
                type: 'cover',
                title: 'Recuperação: Produção de Podcast',
                content: 'Bem-vindo(a) à Trilha de Recuperação!\n\nAqui você vai transformar saberes locais, memórias escolares e educação patrimonial em um episódio real de podcast — passo a passo, mesmo começando do zero.\n\nAo concluir esta trilha, você substitui atividades pendentes das etapas anteriores.',
                image: '/assets/podcast_intro.jpg'
            },
            {
                type: 'text',
                title: 'Por que criar um Podcast Patrimonial?',
                content: 'O podcast é uma mídia acessível, democrática e profundamente conectada à tradição oral.\n\nAntes de apertar o botão de gravar, defina 3 pilares:\n1. **Tema:** Qual história, festa, ofício ou memória da sua comunidade/escola será contada?\n2. **Público-alvo:** Alunos, colegas professores ou a comunidade local?\n3. **Formato:** Solo (narração), Entrevista (com um mestre de ofício ou morador) ou Roda de Conversa (2 ou mais pessoas).',
                image: '/assets/podcast_intro.jpg'
            },
            {
                type: 'video',
                title: 'Vídeo: Visão Geral de Como Fazer um Podcast',
                content: 'Assista ao vídeo abaixo para entender todo o fluxo de gravação, montagem e publicação gratuita de um podcast:',
                videoUrl: 'https://www.youtube.com/embed/kn1K_aKFnUI'
            }
        ]
    },
    {
        id: 'rec-podcast-2',
        title: '2. Roteiro e História',
        description: 'Estruture a narrativa em blocos e envie seu esboço.',
        x: 32,
        y: 55,
        type: 'lesson',
        educoinsReward: 40,
        slides: [
            {
                type: 'image-text',
                title: 'A Estrutura de um Bom Roteiro',
                content: 'Um roteiro de podcast não precisa ser um texto engessado para leitura robótica — escreva em **tópicos claros** para soar como uma conversa natural!\n\nDivida seu episódio em 4 blocos:\n• **1. Gancho (0:00 - 0:30):** Pergunta instigante ou curiosidade para prender o ouvinte.\n• **2. Apresentação (0:30 - 1:00):** Quem fala e qual é o tema do episódio.\n• **3. Desenvolvimento (2 a 5 min):** 2 ou 3 tópicos centrais, entrevistas ou causos locais.\n• **4. Encerramento:** Síntese da mensagem, créditos e convite à reflexão.',
                image: '/assets/podcast_roteiro.jpg'
            },
            {
                type: 'text',
                title: 'Dica de Ouro: Marcações Sonoras',
                content: 'No seu roteiro, anote entre colchetes onde entrarão sons especiais, por exemplo:\n\n`[Vinheta de abertura - 5 segundos]`\n`[Trilha sonora suave ao fundo]`\n`[Áudio de entrevista com morador local]`\n\nEssas marcações facilitam muito na hora da edição!',
                image: '/assets/podcast_roteiro.jpg'
            },
            {
                type: 'activity',
                title: 'Prática: Esboço do Seu Roteiro',
                content: 'Crie o planejamento inicial do seu episódio de podcast.',
                activity: {
                    type: 'open-text',
                    question: 'Escreva o título do seu episódio, o formato escolhido (solo, entrevista ou conversa) e os 4 blocos resumidos do seu roteiro (Gancho, Apresentação, Desenvolvimento e Encerramento):'
                }
            }
        ]
    },
    {
        id: 'rec-podcast-3',
        title: '3. Gravação na Prática',
        description: 'Captação de áudio limpa usando celular ou computador.',
        x: 50,
        y: 72,
        type: 'lesson',
        educoinsReward: 40,
        slides: [
            {
                type: 'image-text',
                title: 'Gravando com Qualidade sem Estúdio Caro',
                content: 'Você só precisa do seu celular ou computador! Siga estes cuidados essenciais:\n\n• **Ambiente:** Prefira um quarto com cortinas, tapetes ou guarda-roupa aberto para absorver o eco.\n• **Silêncio:** Desligue ventiladores e feche janelas durante os minutos de gravação.\n• **Distância:** Mantenha o celular ou fone com microfone a cerca de 15 cm da boca, levemente inclinado para evitar sopros fortes.\n• **Teste rápido:** Grave 10 segundos e ouça com fones antes de gravar o episódio inteiro.',
                image: '/assets/podcast_gravacao.jpg'
            },
            {
                type: 'video',
                title: 'Vídeo: Primeiros Passos no Audacity',
                content: 'Se você for gravar ou importar seu áudio no computador, o Audacity é gratuito e leve. Veja como utilizá-lo passo a passo:',
                videoUrl: 'https://www.youtube.com/embed/9Pbqe6g81bc'
            }
        ]
    },
    {
        id: 'rec-podcast-4',
        title: '4. Edição e Trilha',
        description: 'Cortes, limpeza de ruído, vinheta e música de fundo.',
        x: 68,
        y: 44,
        type: 'challenge',
        educoinsReward: 50,
        slides: [
            {
                type: 'image-text',
                title: 'Deixando o Áudio Profissional',
                content: 'Na edição você transforma a gravação bruta em uma experiência agradável:\n\n1. **Limpeza de Ruído:** Use um trecho de silêncio para remover chiados constantes.\n2. **Cortes Dinâmicos:** Apague pausas muito longas, tosses ou erros de fala.\n3. **Trilha Sonora e Vinheta:** Adicione música livre de direitos autorais (como na Biblioteca de Áudio do YouTube ou Pixabay) em volume baixo atrás da voz.\n4. **Fade In / Fade Out:** Faça a música subir e descer suavemente no início e no fim.',
                image: '/assets/podcast_edicao.jpg'
            },
            {
                type: 'video',
                title: 'Vídeo: Como Editar Podcast no Audacity',
                content: 'Aprenda na prática a cortar, aplicar redução de ruído, fade in/out e usar o Auto Duck para abaixar a música automaticamente quando você fala:',
                videoUrl: 'https://www.youtube.com/embed/xRU7unCj3_A'
            },
            {
                type: 'video',
                title: 'Vídeo Extra: Criando Vinheta / Jingle no Audacity',
                content: 'Quer dar uma identidade sonora marcante ao seu podcast? Veja como montar uma vinheta simples:',
                videoUrl: 'https://www.youtube.com/embed/-UYhBBf9sm4'
            }
        ]
    },
    {
        id: 'rec-podcast-5',
        title: '5. Publicação e Entrega',
        description: 'Publique seu episódio e envie o arquivo ou link final.',
        x: 84,
        y: 66,
        type: 'challenge',
        educoinsReward: 80,
        slides: [
            {
                type: 'image-text',
                title: 'Exportando e Publicando Gratuitamente',
                content: 'Com o áudio editado e exportado em **MP3**, você pode hospedá-lo gratuitamente no **Spotify for Podcasters** (antigo Anchor) ou transformá-lo em vídeo com imagem de capa (usando CapCut ou Canva) para publicar no **YouTube**.\n\nAssim, seus alunos e a comunidade poderão ouvir de qualquer lugar!',
                image: '/assets/podcast_publicacao.jpg'
            },
            {
                type: 'video',
                title: 'Vídeo: Publicando no Spotify for Podcasters',
                content: 'Veja como criar sua conta gratuita, subir seu episódio em MP3 e disponibilizá-lo nas plataformas:',
                videoUrl: 'https://www.youtube.com/embed/9ITztqeRhrM'
            },
            {
                type: 'activity',
                title: 'Entrega Final do Seu Podcast',
                content: 'Envie o arquivo do seu podcast (áudio MP3/M4A/WAV, vídeo curto ou documento PDF com o link publicado e roteiro final) para validar sua recuperação:',
                activity: {
                    type: 'file-upload',
                    question: 'Anexe seu episódio de podcast (ou PDF contendo o link de publicação + roteiro):'
                }
            }
        ]
    },
    {
        id: 'rec-podcast-final',
        title: '6. Desafio Final',
        description: 'Avaliação da Trilha de Recuperação (Podcast).',
        x: 92,
        y: 28,
        type: 'final',
        educoinsReward: 100,
        slides: []
    }
];
