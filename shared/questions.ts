import { QuestionSet } from "../types";

export const QUESTIONS: QuestionSet = {
  easy: [
    { q: "Qual é a capital do Brasil?", options: ["Rio de Janeiro", "Brasília", "São Paulo"], correct: 1, explanation: "Brasília é a capital federal do Brasil desde 1960." },
    { q: "Quantos dias tem uma semana?", options: ["Cinco", "Sete", "Oito"], correct: 1, explanation: "A semana convencional é formada por sete dias." },
    { q: "Qual planeta é conhecido como Planeta Vermelho?", options: ["Marte", "Vênus", "Júpiter"], correct: 0, explanation: "Marte tem aparência avermelhada devido à presença de óxidos de ferro em sua superfície." },
    { q: "Qual é o maior animal terrestre atualmente?", options: ["Elefante-africano", "Girafa", "Rinoceronte"], correct: 0, explanation: "O elefante-africano é o maior animal terrestre vivo." },
    { q: "Em qual continente fica o Egito?", options: ["Europa", "África", "América"], correct: 1, explanation: "A maior parte do território egípcio fica no nordeste da África." },
    { q: "Qual oceano banha o litoral brasileiro?", options: ["Pacífico", "Índico", "Atlântico"], correct: 2, explanation: "Todo o litoral brasileiro é banhado pelo Oceano Atlântico." },
    { q: "Quantas cores tem o arco-íris na divisão tradicional?", options: ["Cinco", "Sete", "Nove"], correct: 1, explanation: "A divisão tradicional identifica sete cores no arco-íris." },
    { q: "Qual é a língua oficial do Brasil?", options: ["Espanhol", "Português", "Inglês"], correct: 1, explanation: "O português é a língua oficial do Brasil." },
    { q: "Qual destes animais é um mamífero?", options: ["Tubarão", "Sapo", "Baleia"], correct: 2, explanation: "Baleias são mamíferos: respiram por pulmões e amamentam seus filhotes." },
    { q: "Quanto é 9 × 8?", options: ["72", "64", "81"], correct: 0, explanation: "Nove vezes oito é igual a 72." },
    { q: "Qual é o maior planeta do Sistema Solar?", options: ["Terra", "Saturno", "Júpiter"], correct: 2, explanation: "Júpiter é o maior planeta do Sistema Solar em diâmetro e massa." },
    { q: "Qual órgão bombeia o sangue pelo corpo?", options: ["Pulmão", "Coração", "Fígado"], correct: 1, explanation: "O coração impulsiona o sangue através do sistema circulatório." },
    { q: "Qual é a moeda oficial do Japão?", options: ["Yuan", "Won", "Iene"], correct: 2, explanation: "A moeda oficial japonesa é o iene." },
    { q: "Qual gás as plantas absorvem na fotossíntese?", options: ["Oxigênio", "Gás carbônico", "Hidrogênio"], correct: 1, explanation: "Na fotossíntese, as plantas utilizam dióxido de carbono, água e energia luminosa para produzir matéria orgânica." },
    { q: "Quem escreveu O Pequeno Príncipe?", options: ["Antoine de Saint-Exupéry", "Monteiro Lobato", "Machado de Assis"], correct: 0, explanation: "O livro foi escrito pelo autor francês Antoine de Saint-Exupéry." }
  ],
  medium: [
    { q: "Em que ano ocorreu a Proclamação da República no Brasil?", options: ["1889", "1822", "1500"], correct: 0, explanation: "A Proclamação da República ocorreu em 15 de novembro de 1889." },
    { q: "Qual é o rio com maior volume de água do mundo?", options: ["Nilo", "Amazonas", "Mississippi"], correct: 1, explanation: "O Rio Amazonas possui a maior vazão de água do planeta." },
    { q: "Quem pintou a obra Guernica?", options: ["Salvador Dalí", "Pablo Picasso", "Claude Monet"], correct: 1, explanation: "Guernica é uma obra de Pablo Picasso, criada em 1937." },
    { q: "Em qual camada da atmosfera fica a camada de ozônio?", options: ["Troposfera", "Estratosfera", "Mesosfera"], correct: 1, explanation: "A maior concentração de ozônio atmosférico fica na estratosfera." },
    { q: "Qual é a capital da Austrália?", options: ["Sydney", "Melbourne", "Camberra"], correct: 2, explanation: "Camberra é a capital australiana, embora Sydney e Melbourne sejam mais populosas." },
    { q: "Quem foi o primeiro ser humano a viajar para o espaço?", options: ["Neil Armstrong", "Yuri Gagarin", "Buzz Aldrin"], correct: 1, explanation: "Yuri Gagarin realizou o primeiro voo espacial humano em 1961." },
    { q: "Qual cientista formulou as leis clássicas do movimento?", options: ["Isaac Newton", "Charles Darwin", "Louis Pasteur"], correct: 0, explanation: "Isaac Newton formulou as leis do movimento e a lei da gravitação universal." },
    { q: "Qual é o principal gás da atmosfera terrestre?", options: ["Oxigênio", "Nitrogênio", "Gás carbônico"], correct: 1, explanation: "O nitrogênio representa aproximadamente 78% do ar atmosférico seco." },
    { q: "Quem escreveu Dom Casmurro?", options: ["José de Alencar", "Machado de Assis", "Carlos Drummond de Andrade"], correct: 1, explanation: "Dom Casmurro é um romance de Machado de Assis, publicado em 1899." },
    { q: "Qual é a unidade de medida da resistência elétrica?", options: ["Volt", "Ohm", "Ampere"], correct: 1, explanation: "A resistência elétrica é medida em ohms, cujo símbolo é Ω." },
    { q: "Qual civilização construiu Machu Picchu?", options: ["Maia", "Inca", "Asteca"], correct: 1, explanation: "Machu Picchu foi construída pelos incas na região dos Andes, no atual Peru." },
    { q: "Qual é o menor país do mundo em área?", options: ["Mônaco", "Vaticano", "Malta"], correct: 1, explanation: "O Estado da Cidade do Vaticano é o menor país do mundo em área territorial." },
    { q: "Qual órgão produz a insulina?", options: ["Pâncreas", "Baço", "Rim"], correct: 0, explanation: "A insulina é produzida pelas células beta das ilhotas pancreáticas." },
    { q: "Qual elemento químico tem o símbolo Fe?", options: ["Flúor", "Ferro", "Fósforo"], correct: 1, explanation: "Fe é o símbolo químico do ferro, derivado do nome latino ferrum." },
    { q: "Que movimento da Terra causa a sucessão dos dias e das noites?", options: ["Translação", "Rotação", "Precessão"], correct: 1, explanation: "A rotação é o giro da Terra em torno do próprio eixo." }
  ],
  hard: [
    { q: "Qual tratado dividiu áreas de expansão entre Portugal e Espanha em 1494?", options: ["Tratado de Utrecht", "Tratado de Tordesilhas", "Tratado de Madri"], correct: 1, explanation: "O Tratado de Tordesilhas definiu uma linha de demarcação para as áreas de expansão portuguesa e espanhola." },
    { q: "Qual físico propôs a equação fundamental da mecânica quântica conhecida por seu sobrenome?", options: ["Erwin Schrödinger", "Niels Bohr", "Michael Faraday"], correct: 0, explanation: "A equação de Schrödinger descreve a evolução da função de onda na mecânica quântica." },
    { q: "Qual cidade-estado grega é associada ao desenvolvimento da democracia direta?", options: ["Esparta", "Atenas", "Corinto"], correct: 1, explanation: "Atenas desenvolveu instituições de democracia direta para parte de seus cidadãos na Antiguidade." },
    { q: "Qual é a fronteira entre a crosta terrestre e o manto?", options: ["Descontinuidade de Mohorovičić", "Descontinuidade de Gutenberg", "Descontinuidade de Lehmann"], correct: 0, explanation: "A descontinuidade de Mohorovičić, ou Moho, marca o limite entre a crosta e o manto." },
    { q: "Qual naturalista desenvolveu a teoria da seleção natural independentemente de Darwin?", options: ["Gregor Mendel", "Alfred Russel Wallace", "Jean-Baptiste Lamarck"], correct: 1, explanation: "Alfred Russel Wallace formulou ideias sobre seleção natural de maneira independente e apresentou seus trabalhos em conjunto com Darwin." },
    { q: "Qual império tinha Constantinopla como capital?", options: ["Império Bizantino", "Império Carolíngio", "Império Mongol"], correct: 0, explanation: "Constantinopla foi a capital do Império Bizantino, também chamado de Império Romano do Oriente." },
    { q: "Qual é o valor aproximado da constante de Avogadro por mol?", options: ["6,02 × 10²³", "3,00 × 10⁸", "9,81 × 10²"], correct: 0, explanation: "A constante de Avogadro é aproximadamente 6,022 × 10²³ entidades por mol." },
    { q: "Qual filósofo é associado à alegoria da caverna?", options: ["Aristóteles", "Platão", "Sócrates"], correct: 1, explanation: "A alegoria da caverna aparece na obra A República, de Platão." },
    { q: "Qual processo está relacionado à formação de rochas metamórficas?", options: ["Resfriamento do magma", "Transformação por pressão e temperatura", "Compactação simples de sedimentos"], correct: 1, explanation: "Rochas metamórficas resultam da transformação de rochas preexistentes sob pressão e temperatura, sem fusão completa." },
    { q: "Qual conferência de 1884–1885 regulamentou a partilha colonial europeia da África?", options: ["Conferência de Berlim", "Conferência de Bandung", "Congresso de Viena"], correct: 0, explanation: "A Conferência de Berlim estabeleceu regras para a ocupação colonial europeia de territórios africanos." },
    { q: "Qual cientista formulou o princípio da incerteza?", options: ["Werner Heisenberg", "James Clerk Maxwell", "Max Planck"], correct: 0, explanation: "O princípio da incerteza de Heisenberg estabelece limites para a precisão simultânea de pares de grandezas, como posição e momento." },
    { q: "Qual é a capital do Cazaquistão?", options: ["Tashkent", "Astana", "Bishkek"], correct: 1, explanation: "Astana é a capital do Cazaquistão; a cidade já se chamou Nur-Sultan entre 2019 e 2022." },
    { q: "Na linguística, qual unidade sonora pode distinguir significados?", options: ["Morfema", "Fonema", "Sintagma"], correct: 1, explanation: "O fonema é uma unidade sonora abstrata capaz de diferenciar palavras em uma língua." },
    { q: "Quem propôs o teorema que afirma não haver inteiros positivos não nulos que satisfaçam aⁿ + bⁿ = cⁿ para n maior que 2?", options: ["Leonhard Euler", "Pierre de Fermat", "Carl Friedrich Gauss"], correct: 1, explanation: "O Último Teorema de Fermat foi proposto por Pierre de Fermat e demonstrado séculos depois por Andrew Wiles." },
    { q: "Qual evento é considerado um marco inicial da Revolução Francesa?", options: ["A queda da Bastilha", "A coroação de Napoleão", "A Batalha de Waterloo"], correct: 0, explanation: "A tomada da Bastilha, em 14 de julho de 1789, tornou-se um símbolo do início da Revolução Francesa." },
    { q: "Como se chama o fenômeno em que a luz muda de direção ao passar de um meio para outro?", options: ["Difração", "Refração", "Polarização"], correct: 1, explanation: "A refração ocorre quando a luz passa entre meios com índices de refração diferentes, alterando sua velocidade e geralmente sua direção." },
    { q: "Qual tratado criou formalmente a União Europeia?", options: ["Tratado de Maastricht", "Tratado de Lisboa", "Tratado de Roma de 1957"], correct: 0, explanation: "O Tratado de Maastricht, assinado em 1992 e em vigor desde 1993, criou formalmente a União Europeia." },
    { q: "Qual estrutura celular modifica, classifica e empacota proteínas?", options: ["Complexo de Golgi", "Ribossomo", "Centríolo"], correct: 0, explanation: "O complexo de Golgi modifica, classifica e empacota proteínas e lipídios em vesículas." },
    { q: "Qual escala é usada para expressar a acidez ou basicidade de uma solução?", options: ["Escala Richter", "Escala de pH", "Escala Kelvin"], correct: 1, explanation: "A escala de pH é usada para caracterizar a acidez e a basicidade de soluções aquosas." },
    { q: "Qual pesquisadora recebeu dois Prêmios Nobel em áreas científicas distintas, Física e Química?", options: ["Rosalind Franklin", "Marie Curie", "Lise Meitner"], correct: 1, explanation: "Marie Curie recebeu o Nobel de Física em 1903 e o Nobel de Química em 1911." }
  ]
};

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
