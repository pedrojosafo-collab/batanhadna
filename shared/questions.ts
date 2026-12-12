import { QuestionSet } from "../types";

export const QUESTIONS: QuestionSet = {
  easy: [
    {
      q: "O que significa a sigla DNA?",
      options: [
        "Ácido desoxirribonucleico",
        "Ácido ribonucleico",
        "Ácido nucleico aminoácido",
      ],
      correct: 0,
    },
    {
      q: "Qual é a principal função do DNA?",
      options: [
        "Produzir energia para a célula",
        "Armazenar e transmitir informações genéticas",
        "Transportar oxigênio pelo organismo",
      ],
      correct: 1,
    },
    {
      q: "Qual é o formato da molécula de DNA?",
      options: [
        "Cadeia linear simples",
        "Estrutura circular de proteínas",
        "Dupla hélice",
      ],
      correct: 2,
    },
    {
      q: "Quais são as bases nitrogenadas encontradas no DNA?",
      options: [
        "Adenina, timina, citosina e guanina",
        "Adenina, uracila, glicose e guanina",
        "Timina, uracila, ribose e citosina",
      ],
      correct: 0,
    },
    {
      q: "Qual base nitrogenada se liga à adenina no DNA?",
      options: ["Guanina", "Timina", "Citosina"],
      correct: 1,
    },
    {
      q: "Onde está localizado principalmente o DNA das células eucarióticas?",
      options: [
        "No núcleo celular",
        "No citoplasma, exclusivamente",
        "Na membrana plasmática",
      ],
      correct: 0,
    },
    {
      q: "Qual molécula carrega informações genéticas para a produção de proteínas?",
      options: ["Lipídio", "Glicose", "DNA"],
      correct: 2,
    },
    {
      q: "Qual açúcar faz parte da estrutura do DNA?",
      options: ["Ribose", "Desoxirribose", "Glicose"],
      correct: 1,
    },
    {
      q: "Qual base nitrogenada é exclusiva do RNA em relação ao DNA?",
      options: ["Uracila", "Timina", "Adenina"],
      correct: 0,
    },
    {
      q: "Como são chamadas as estruturas que organizam o DNA nas células?",
      options: ["Ribossomos", "Lisossomos", "Cromossomos"],
      correct: 2,
    },
    {
      q: "Qual é a base nitrogenada representada pela letra G?",
      options: ["Glicina", "Guanina", "Glutamina"],
      correct: 1,
    },
    {
      q: "O DNA está relacionado à transmissão de características:",
      options: ["Genéticas", "Digestivas", "Respiratórias"],
      correct: 0,
    },
    {
      q: "Qual estrutura celular contém os cromossomos nas células eucarióticas?",
      options: ["Membrana plasmática", "Núcleo", "Complexo de Golgi"],
      correct: 1,
    },
    {
      q: "Qual molécula participa diretamente da fabricação de proteínas?",
      options: ["RNA", "Celulose", "Colesterol"],
      correct: 0,
    },
    {
      q: "As duas fitas do DNA são:",
      options: [
        "Idênticas e sem ligação",
        "Formadas apenas por proteínas",
        "Complementares",
      ],
      correct: 2,
    },
    {
      q: "Qual é a forma mais comum do DNA encontrado nas células?",
      options: ["Dupla hélice", "Cadeia de aminoácidos", "Membrana dupla"],
      correct: 0,
    },
    {
      q: "O que é um gene?",
      options: [
        "Uma organela responsável pela respiração",
        "Um segmento de DNA com informação funcional",
        "Uma molécula que armazena gordura",
      ],
      correct: 1,
    },
  ],

  medium: [
    {
      q: "Qual é a unidade básica que forma a molécula de DNA?",
      options: ["Aminoácido", "Nucleotídeo", "Ácido graxo"],
      correct: 1,
    },
    {
      q: "Um nucleotídeo do DNA é composto por:",
      options: [
        "Fosfato, desoxirribose e base nitrogenada",
        "Glicose, aminoácido e fosfato",
        "Ribose, proteína e lipídio",
      ],
      correct: 0,
    },
    {
      q: "Quais bases nitrogenadas são complementares no DNA?",
      options: [
        "Adenina e citosina; timina e guanina",
        "Adenina e guanina; citosina e timina",
        "Adenina e timina; citosina e guanina",
      ],
      correct: 2,
    },
    {
      q: "Qual tipo de ligação mantém unidas as bases nitrogenadas complementares?",
      options: [
        "Ligações peptídicas",
        "Ligações de hidrogênio",
        "Ligações iônicas",
      ],
      correct: 1,
    },
    {
      q: "O que acontece durante a replicação do DNA?",
      options: [
        "O DNA é duplicado, formando duas moléculas",
        "O DNA é transformado diretamente em proteína",
        "As bases nitrogenadas são eliminadas",
      ],
      correct: 0,
    },
    {
      q: "Qual enzima participa diretamente da síntese de uma nova fita de DNA?",
      options: ["Amilase", "RNA polimerase", "DNA polimerase"],
      correct: 2,
    },
    {
      q: "Qual é a principal diferença entre DNA e RNA?",
      options: [
        "O DNA possui uracila e o RNA possui timina",
        "O DNA possui desoxirribose e o RNA possui ribose",
        "O RNA não apresenta bases nitrogenadas",
      ],
      correct: 1,
    },
    {
      q: "O que é transcrição na biologia molecular?",
      options: [
        "Produção de RNA a partir de uma sequência de DNA",
        "Duplicação completa dos cromossomos",
        "Produção de lipídios a partir de proteínas",
      ],
      correct: 0,
    },
    {
      q: "Qual é a função dos nucleotídeos na molécula de DNA?",
      options: [
        "Armazenar energia na forma de ATP exclusivamente",
        "Formar as unidades estruturais do DNA",
        "Produzir diretamente proteínas",
      ],
      correct: 1,
    },
    {
      q: "Qual é o pareamento correto das bases nitrogenadas no DNA?",
      options: ["A-T e C-G", "A-C e T-G", "A-G e C-T"],
      correct: 0,
    },
    {
      q: "Qual enzima produz RNA durante a transcrição?",
      options: ["DNA ligase", "Helicase", "RNA polimerase"],
      correct: 2,
    },
    {
      q: "Qual é a função do RNA transportador (RNAt)?",
      options: [
        "Transportar aminoácidos até os ribossomos",
        "Duplicar o DNA",
        "Destruir proteínas defeituosas",
      ],
      correct: 0,
    },
    {
      q: "Onde ocorre a tradução nas células?",
      options: [
        "No núcleo exclusivamente",
        "Nos ribossomos",
        "Na membrana plasmática",
      ],
      correct: 1,
    },
    {
      q: "O que são cromossomos?",
      options: [
        "Estruturas formadas por DNA associado a proteínas",
        "Moléculas formadas apenas por lipídios",
        "Organelas responsáveis pela produção de ATP",
      ],
      correct: 0,
    },
    {
      q: "Qual é a principal função das histonas?",
      options: [
        "Produzir RNA mensageiro",
        "Transportar aminoácidos",
        "Auxiliar na organização e compactação do DNA",
      ],
      correct: 2,
    },
    {
      q: "O que significa dizer que as fitas do DNA são antiparalelas?",
      options: [
        "Elas possuem sentidos opostos de orientação",
        "Elas apresentam exatamente a mesma sequência",
        "Elas não possuem ligações químicas",
      ],
      correct: 0,
    },
    {
      q: "Qual processo permite que uma célula copie seu material genético antes da divisão?",
      options: ["Tradução", "Replicação", "Fermentação"],
      correct: 1,
    },
    {
      q: "Qual é a função do RNA ribossômico (RNAr)?",
      options: [
        "Formar parte da estrutura dos ribossomos e participar da síntese proteica",
        "Armazenar permanentemente a informação genética",
        "Transportar oxigênio para as células",
      ],
      correct: 0,
    },
  ],

  hard: [
    {
      q: "Por que a replicação do DNA é considerada semiconservativa?",
      options: [
        "Porque apenas uma das fitas é copiada",
        "Porque as duas fitas antigas são destruídas",
        "Porque cada molécula formada possui uma fita antiga e uma nova",
      ],
      correct: 2,
    },
    {
      q: "Qual é a função da enzima helicase durante a replicação do DNA?",
      options: [
        "Unir fragmentos de DNA",
        "Separar as duas fitas da dupla hélice",
        "Produzir aminoácidos",
      ],
      correct: 1,
    },
    {
      q: "Qual é a função da DNA ligase?",
      options: [
        "Unir fragmentos de DNA, formando uma cadeia contínua",
        "Separar as bases nitrogenadas",
        "Produzir RNA mensageiro",
      ],
      correct: 0,
    },
    {
      q: "O que são fragmentos de Okazaki?",
      options: [
        "Proteínas que protegem o DNA",
        "Sequências de RNA responsáveis pela tradução",
        "Fragmentos de DNA sintetizados de forma descontínua na fita tardia",
      ],
      correct: 2,
    },
    {
      q: "Durante a transcrição, qual base do RNA substitui a timina do DNA?",
      options: ["Citosina", "Uracila", "Guanina"],
      correct: 1,
    },
    {
      q: "Qual é a função do RNA mensageiro (RNAm)?",
      options: [
        "Levar a informação genética do DNA até os ribossomos",
        "Transportar aminoácidos até o núcleo",
        "Duplicar os cromossomos",
      ],
      correct: 0,
    },
    {
      q: "O que acontece durante a tradução?",
      options: [
        "O DNA é duplicado",
        "O RNA é transformado em DNA",
        "A sequência de códons do RNAm orienta a formação de uma proteína",
      ],
      correct: 2,
    },
    {
      q: "O que é um códon?",
      options: [
        "Uma sequência de três nucleotídeos no RNA mensageiro",
        "Uma proteína que forma a dupla hélice",
        "Uma enzima responsável pela replicação",
      ],
      correct: 0,
    },
    {
      q: "Qual é a importância das ligações de hidrogênio na estrutura do DNA?",
      options: [
        "Formar ligações entre aminoácidos",
        "Manter as bases complementares unidas, permitindo também a separação das fitas",
        "Impedir a duplicação do material genético",
      ],
      correct: 1,
    },
    {
      q: "Uma molécula de DNA apresenta 30% de adenina. Qual será a porcentagem de citosina?",
      options: ["30%", "40%", "20%"],
      correct: 2,
    },
    {
      q: "Qual é o papel dos íntrons em genes eucarióticos?",
      options: [
        "São regiões removidas do RNA durante o processamento antes da tradução",
        "São responsáveis por formar diretamente os ribossomos",
        "São bases nitrogenadas exclusivas do DNA",
      ],
      correct: 0,
    },
    {
      q: "O que caracteriza uma mutação genética?",
      options: [
        "A duplicação normal de todas as células",
        "Uma alteração na sequência de nucleotídeos do material genético",
        "A produção obrigatória de uma nova proteína funcional",
      ],
      correct: 1,
    },
    {
      q: "Qual é a função dos telômeros nos cromossomos?",
      options: [
        "Codificar todas as proteínas celulares",
        "Iniciar a tradução do RNA",
        "Proteger as extremidades dos cromossomos",
      ],
      correct: 2,
    },
    {
      q: "O que é expressão gênica?",
      options: [
        "O processo pelo qual a informação de um gene é utilizada para produzir um produto funcional",
        "A eliminação de todos os genes de uma célula",
        "A transformação de proteínas em cromossomos",
      ],
      correct: 0,
    },
    {
      q: "Qual é a relação entre a sequência de bases do DNA e a estrutura de uma proteína?",
      options: [
        "As bases formam diretamente os aminoácidos",
        "A sequência de DNA orienta a sequência de RNA e, consequentemente, a ordem dos aminoácidos",
        "As proteínas determinam a sequência original do DNA em todas as células",
      ],
      correct: 1,
    },
    {
      q: "Qual é o sentido de síntese de uma nova fita de DNA pela DNA polimerase?",
      options: [
        "3' para 5'",
        "5' para 3'",
        "Nos dois sentidos simultaneamente",
      ],
      correct: 1,
    },
    {
      q: "O que é uma mutação silenciosa?",
      options: [
        "Uma alteração que necessariamente interrompe a proteína",
        "Uma alteração que elimina um cromossomo inteiro",
        "Uma alteração no DNA que não modifica o aminoácido codificado",
      ],
      correct: 2,
    },
    {
      q: "Qual é a função dos primers durante a replicação do DNA?",
      options: [
        "Fornecer uma extremidade inicial para a DNA polimerase",
        "Destruir as fitas antigas",
        "Impedir a separação das bases",
      ],
      correct: 0,
    },
    {
      q: "O que acontece em uma mutação do tipo substituição?",
      options: [
        "Um cromossomo inteiro é duplicado",
        "Um nucleotídeo é trocado por outro",
        "Uma proteína é transformada em DNA",
      ],
      correct: 1,
    },
    {
      q: "Qual é a função dos códons de parada na tradução?",
      options: [
        "Iniciar a replicação do DNA",
        "Adicionar aminoácidos à cadeia",
        "Sinalizar o encerramento da tradução",
      ],
      correct: 2,
    },
    {
      q: "O que caracteriza o splicing alternativo?",
      options: [
        "Diferentes combinações de éxons podem formar RNAs mensageiros distintos",
        "A duplicação de todo o DNA várias vezes",
        "A substituição da timina pela uracila no DNA",
      ],
      correct: 0,
    },
    {
      q: "Qual é a consequência de uma inserção ou deleção de nucleotídeos que não ocorre em múltiplos de três na região codificante?",
      options: [
        "Nenhuma alteração na leitura dos códons",
        "Deslocamento do quadro de leitura",
        "Duplicação automática do gene",
      ],
      correct: 1,
    },
    {
      q: "Qual processo permite controlar quais genes serão ativados ou silenciados?",
      options: [
        "Digestão intracelular",
        "Respiração celular",
        "Regulação da expressão gênica",
      ],
      correct: 2,
    },
    {
      q: "O que é epigenética?",
      options: [
        "Estudo de alterações na atividade dos genes sem mudança na sequência do DNA",
        "Estudo exclusivo das mutações que alteram proteínas",
        "Processo de destruição dos cromossomos",
      ],
      correct: 0,
    },
    {
      q: "Qual é a principal diferença entre eucromatina e heterocromatina?",
      options: [
        "A eucromatina não possui DNA",
        "A eucromatina geralmente é menos compactada e mais acessível à transcrição",
        "A heterocromatina é formada exclusivamente por RNA",
      ],
      correct: 1,
    },
  ],
};

const EXPLANATIONS: Record<keyof QuestionSet, string[]> = {
  easy: [
    "DNA significa ácido desoxirribonucleico, molécula responsável por armazenar as informações genéticas dos seres vivos.",
    "O DNA armazena as instruções genéticas e permite que elas sejam transmitidas durante a reprodução e a divisão celular.",
    "A molécula de DNA apresenta duas fitas enroladas uma ao redor da outra, formando uma estrutura chamada dupla hélice.",
    "As quatro bases nitrogenadas do DNA são adenina (A), timina (T), citosina (C) e guanina (G).",
    "No DNA, a adenina se liga à timina por meio de ligações de hidrogênio.",
    "Nas células eucarióticas, a maior parte do DNA está localizada no núcleo, organizado em cromossomos.",
    "O DNA contém genes com informações que orientam a produção de RNA e, em muitos casos, de proteínas.",
    "O açúcar presente no DNA é a desoxirribose. No RNA, o açúcar encontrado é a ribose.",
    "O RNA possui uracila no lugar da timina, que é encontrada no DNA.",
    "Os cromossomos são estruturas formadas por DNA associado a proteínas e organizam o material genético celular.",
    "A letra G representa a guanina, uma das quatro bases nitrogenadas presentes no DNA.",
    "O DNA participa da transmissão de características genéticas dos organismos para seus descendentes.",
    "Nas células eucarióticas, os cromossomos ficam principalmente no núcleo celular.",
    "O RNA participa diretamente da produção de proteínas, atuando em diferentes etapas da síntese proteica.",
    "As fitas do DNA são complementares: a adenina se liga à timina e a citosina se liga à guanina.",
    "A estrutura mais comum do DNA celular é a dupla hélice, formada por duas fitas complementares.",
    "Um gene é um segmento de DNA que contém informação para produzir um RNA funcional ou orientar a produção de um produto funcional.",
  ],

  medium: [
    "Os nucleotídeos são as unidades básicas que se repetem para formar as longas cadeias de DNA.",
    "Cada nucleotídeo do DNA possui três componentes: um grupo fosfato, uma molécula de desoxirribose e uma base nitrogenada.",
    "O pareamento complementar do DNA ocorre entre adenina e timina, e entre citosina e guanina.",
    "As ligações de hidrogênio mantêm as bases nitrogenadas complementares unidas nas duas fitas do DNA.",
    "Na replicação, a molécula de DNA é copiada, produzindo duas moléculas que carregam a informação genética.",
    "A DNA polimerase adiciona nucleotídeos para construir uma nova fita de DNA durante a replicação.",
    "O DNA possui desoxirribose, enquanto o RNA possui ribose. Essa é uma das principais diferenças entre as moléculas.",
    "A transcrição é o processo em que uma sequência de DNA serve de molde para a produção de uma molécula de RNA.",
    "Os nucleotídeos são as unidades estruturais que se unem para formar as cadeias de DNA.",
    "No DNA, o pareamento correto é A com T e C com G. Essa complementaridade ajuda a manter a estrutura da molécula.",
    "A RNA polimerase utiliza uma fita de DNA como molde para produzir uma molécula de RNA durante a transcrição.",
    "O RNA transportador leva aminoácidos até os ribossomos, onde eles são organizados para formar proteínas.",
    "A tradução acontece nos ribossomos, que leem a informação do RNA mensageiro para orientar a formação de proteínas.",
    "Os cromossomos são compostos por DNA associado a proteínas, principalmente histonas, que ajudam a organizar o material genético.",
    "As histonas são proteínas que auxiliam no enrolamento, na organização e na compactação do DNA dentro das células.",
    "As fitas do DNA são antiparalelas porque apresentam orientações químicas opostas: uma segue no sentido 5' para 3' e a outra no sentido 3' para 5'.",
    "A replicação copia o DNA antes da divisão celular, permitindo que as células resultantes recebam material genético.",
    "O RNA ribossômico compõe os ribossomos e também participa de sua atividade durante a síntese de proteínas.",
  ],

  hard: [
    "A replicação é semiconservativa porque cada molécula nova de DNA conserva uma fita da molécula original e possui uma fita recém-sintetizada.",
    "A helicase rompe as interações entre as bases complementares, separando as duas fitas do DNA para permitir a replicação.",
    "A DNA ligase une fragmentos de DNA, formando ligações na estrutura açúcar-fosfato e contribuindo para a continuidade da fita.",
    "Os fragmentos de Okazaki são pequenos segmentos de DNA produzidos de maneira descontínua na fita tardia durante a replicação.",
    "No RNA, a uracila ocupa o lugar da timina. Por isso, durante a transcrição, a sequência de RNA utiliza uracila em vez de timina.",
    "O RNA mensageiro transporta a informação genética transcrita do DNA até os ribossomos, onde ela será utilizada na síntese proteica.",
    "Na tradução, os ribossomos interpretam os códons do RNA mensageiro e organizam os aminoácidos para formar uma proteína.",
    "Um códon é uma sequência de três nucleotídeos do RNA mensageiro que corresponde a um aminoácido ou a um sinal de início ou parada da tradução.",
    "As ligações de hidrogênio mantêm as bases complementares unidas, mas podem ser rompidas para permitir processos como replicação e transcrição.",
    "Pela regra de Chargaff, a quantidade de adenina é igual à de timina, e a quantidade de citosina é igual à de guanina. Se A corresponde a 30%, T também corresponde a 30%; restam 40% para C e G, divididos igualmente. Portanto, C corresponde a 20%.",
    "Em muitos genes eucarióticos, os íntrons são removidos do RNA precursor durante o processamento, antes que o RNA mensageiro maduro seja traduzido.",
    "Uma mutação genética é uma alteração na sequência de nucleotídeos do material genético. Seus efeitos podem variar conforme a região e o tipo de alteração.",
    "Os telômeros são regiões localizadas nas extremidades dos cromossomos que ajudam a protegê-los e a preservar sua estabilidade.",
    "Expressão gênica é o processo pelo qual a informação contida em um gene é utilizada para produzir um RNA ou outro produto funcional.",
    "A sequência de bases do DNA orienta a produção de RNA. No caso dos genes que codificam proteínas, essa informação determina a ordem dos aminoácidos.",
    "A DNA polimerase adiciona nucleotídeos à extremidade 3' da nova fita. Por isso, a síntese da nova fita ocorre no sentido 5' para 3'.",
    "Uma mutação silenciosa é uma alteração na sequência de DNA que não modifica o aminoácido especificado pelo códon, devido à redundância do código genético.",
    "Os primers fornecem uma extremidade inicial com grupo 3'-OH livre para que a DNA polimerase consiga começar a adicionar nucleotídeos.",
    "Na mutação por substituição, um nucleotídeo é trocado por outro na sequência do material genético.",
    "Os códons de parada sinalizam ao ribossomo que a tradução deve terminar, encerrando a formação da cadeia polipeptídica.",
    "No splicing alternativo, diferentes combinações de éxons de um mesmo RNA precursor podem originar diferentes moléculas de RNA mensageiro.",
    "Quando uma inserção ou deleção na região codificante não envolve um número de nucleotídeos múltiplo de três, o quadro de leitura pode ser deslocado, alterando os códons seguintes.",
    "A regulação da expressão gênica controla quando, onde e em que intensidade os genes são utilizados pelas células.",
    "A epigenética estuda alterações na atividade dos genes que não exigem mudanças na sequência de nucleotídeos do DNA, como modificações químicas no DNA e nas histonas.",
    "A eucromatina geralmente apresenta menor compactação e maior acessibilidade para a transcrição. A heterocromatina costuma ser mais compactada e menos acessível.",
  ],
};

QUESTIONS.easy.forEach((question, index) => {
  question.explanation = EXPLANATIONS.easy[index];
});

QUESTIONS.medium.forEach((question, index) => {
  question.explanation = EXPLANATIONS.medium[index];
});

QUESTIONS.hard.forEach((question, index) => {
  question.explanation = EXPLANATIONS.hard[index];
});

export const AVATARS = ["🐔", "🐓", "🐤", "🐥", "🦢", "🦃", "🦚", "🦆"];

export const PLAYER_COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#4400ff",
  "#FFA07A",
  "#fc0000",
  "#ffe371",
  "#00fd00",
  "#85C1E2",
];
