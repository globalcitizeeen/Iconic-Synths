# encoding: utf-8
# Textos para buscadores y asistentes de IA, uno por idioma del configurador.
# Español neutro (tú): la página /es la ven hispanohablantes de todas partes; el voseo lo pone la página sola en AR y UY.
# Cada idioma lleva: title y desc (pestaña, Google y vista previa al compartir), card (las dos frases de la portada,
# para la imagen social), alt (texto de esa imagen) y about (la página «acerca», con preguntas frecuentes).

LANGS = %w[es en pt fr it de ru ja zh ar].freeze
LOCALE = {'es' => 'es_ES', 'en' => 'en_US', 'pt' => 'pt_BR', 'fr' => 'fr_FR', 'it' => 'it_IT', 'de' => 'de_DE',
          'ru' => 'ru_RU', 'ja' => 'ja_JP', 'zh' => 'zh_CN', 'ar' => 'ar_AR'}.freeze
HREFLANG = {'zh' => 'zh-Hans'}.freeze
NAMES = {'es' => 'Español', 'en' => 'English', 'pt' => 'Português', 'fr' => 'Français', 'it' => 'Italiano',
         'de' => 'Deutsch', 'ru' => 'Русский', 'ja' => '日本語', 'zh' => '简体中文', 'ar' => 'العربية'}.freeze

T = {
  'es' => {
    title: 'Iconic Synths · Diseña tu Minimoog en 3D',
    desc: 'Configurador 3D gratis del Minimoog Model D: elige colores, 10 materiales y 12 tramas, tócalo en el navegador y comparte tu versión en la galería.',
    card: ['Un ícono', 'Infinitas versiones'],
    alt: 'El Minimoog Model D en 3D, con su madera original de 1970',
    about: {
      title: 'Acerca de Iconic Synths · Configurador 3D del Minimoog',
      desc: 'Qué es Iconic Synths, qué puedes personalizar del Minimoog Model D en 3D y respuestas a las preguntas más comunes.',
      h1: 'Iconic Synths: tu propia versión del Minimoog Model D',
      lede: 'Iconic Synths es un configurador 3D gratuito que corre en el navegador. Toma el Minimoog Model D, el sintetizador analógico portátil de 1970, y te deja vestirlo pieza por pieza como si fuera una obra de diseño: color, material y trama, con texturas realistas y luz de estudio.',
      can_h: 'Qué puedes hacer',
      can: [
        ['Color pieza por pieza', 'Laterales, panel, perillas, teclas y cada parte de la caja, con una paleta curada de maderas, neutros y colores setentosos, o el color que quieras.'],
        ['10 materiales', 'Oro, cromo espejo, acrílico translúcido, madera carbonizada, césped, peluche, vidrio dicroico, porcelana esmaltada, hormigón crudo y cobre oxidado, además de la madera original de 1970.'],
        ['12 tramas', 'Azul Delft, suminagashi, pintura gestual, wildstyle, sticker bomb, camuflaje dazzle, confeti, animal print, op art, puntillismo, Supersurface y serigrafía, con escala, densidad, grosor y ángulo.'],
        ['Tócalo', 'Gira las perillas, mueve las ruedas y toca el teclado con el mouse, la pantalla o el teclado de la computadora.'],
        ['Tres escenas', 'Estudio, hora dorada y noche, con el panel inclinable de 0° a 80°.'],
        ['Galería', 'Guarda tu versión con tu nombre y tu ciudad, mira las de la comunidad y compártela en X, Instagram, WhatsApp o Telegram.']
      ],
      faq_h: 'Preguntas frecuentes',
      faq: [
        ['¿Qué es Iconic Synths?', 'Un configurador 3D gratuito y un homenaje independiente al Minimoog Model D: eliges colores, materiales y tramas para cada pieza del sintetizador y ves el resultado al instante, en tiempo real.'],
        ['¿Cuesta algo o hace falta una cuenta?', 'No. Es gratis, funciona en el navegador y no pide registrarse. Para guardar en la galería solo se pide un nombre o apodo.'],
        ['¿Se puede tocar el sintetizador?', 'Sí. Las teclas suenan y se pueden tocar con el mouse, en la pantalla táctil o con el teclado de la computadora; las perillas y las ruedas también se mueven.'],
        ['¿En qué dispositivos funciona?', 'En cualquier navegador moderno con WebGL, en computadora, tableta o teléfono, y en 10 idiomas.'],
        ['¿Está afiliado a Moog Music?', 'No. Es un proyecto independiente de fans, hecho en Buenos Aires. Minimoog y Model D son marcas de Moog Music Inc.']
      ],
      cta: 'Crea tu versión', gallery: 'Ver la galería', langs: 'Otros idiomas',
      legal: 'Proyecto independiente, un homenaje a este hermoso instrumento. Minimoog y Model D son marcas de Moog Music Inc.',
      made: 'Hecho con cariño desde Buenos Aires, Argentina',
      crumb: 'Acerca de'
    }
  },
  'en' => {
    title: 'Iconic Synths · Design your own Minimoog in 3D',
    desc: 'Free 3D configurator for the Minimoog Model D synthesizer: pick colors, 10 materials and 12 patterns, play it in your browser and share your version.',
    card: ['One icon', 'Infinite versions'],
    alt: 'The Minimoog Model D in 3D, in its original 1970 wood',
    about: {
      title: 'About Iconic Synths · 3D Minimoog configurator',
      desc: 'What Iconic Synths is, what you can customize on the 3D Minimoog Model D, and answers to the most common questions.',
      h1: 'Iconic Synths: your own version of the Minimoog Model D',
      lede: 'Iconic Synths is a free 3D configurator that runs in your browser. It takes the Minimoog Model D, the portable analog synthesizer from 1970, and lets you dress it piece by piece like a design object: color, material and pattern, with realistic textures and studio lighting.',
      can_h: 'What you can do',
      can: [
        ['Color, piece by piece', 'Side panels, front panel, knobs, keys and every part of the case, from a curated palette of woods, neutrals and seventies colors, or any color you like.'],
        ['10 materials', 'Gold, mirror chrome, translucent acrylic, charred wood, grass, plush, dichroic glass, glazed porcelain, raw concrete and oxidized copper, plus the original 1970 wood.'],
        ['12 patterns', 'Delft blue, suminagashi, gestural paint, wildstyle, sticker bomb, dazzle camouflage, confetti, animal print, op art, pointillism, Supersurface and screen print, with scale, density, thickness and angle.'],
        ['Play it', 'Turn the knobs, move the wheels and play the keys with your mouse, touchscreen or computer keyboard.'],
        ['Three scenes', 'Studio, golden hour and night, with a front panel that tilts from 0° to 80°.'],
        ['Gallery', 'Save your version with your name and city, browse the community’s and share it on X, Instagram, WhatsApp or Telegram.']
      ],
      faq_h: 'Frequently asked questions',
      faq: [
        ['What is Iconic Synths?', 'A free 3D configurator and an independent tribute to the Minimoog Model D: you choose colors, materials and patterns for every part of the synthesizer and see the result instantly, in real time.'],
        ['Does it cost anything or need an account?', 'No. It is free, runs in the browser and needs no sign-up. Saving to the gallery only asks for a name or nickname.'],
        ['Can I play the synthesizer?', 'Yes. The keys make sound and can be played with a mouse, a touchscreen or your computer keyboard; the knobs and wheels move too.'],
        ['Which devices does it work on?', 'Any modern browser with WebGL, on desktop, tablet or phone, in 10 languages.'],
        ['Is it affiliated with Moog Music?', 'No. It is an independent fan project made in Buenos Aires. Minimoog and Model D are trademarks of Moog Music Inc.']
      ],
      cta: 'Make your own', gallery: 'See the gallery', langs: 'Other languages',
      legal: 'An independent project, a tribute to this beautiful instrument. Minimoog and Model D are trademarks of Moog Music Inc.',
      made: 'Made with love in Buenos Aires, Argentina',
      crumb: 'About'
    }
  },
  'pt' => {
    title: 'Iconic Synths · Crie seu Minimoog em 3D',
    desc: 'Configurador 3D grátis do sintetizador Minimoog Model D: escolha cores, 10 materiais e 12 estampas, toque no navegador e compartilhe sua versão.',
    card: ['Um ícone', 'Infinitas versões'],
    alt: 'O Minimoog Model D em 3D, com sua madeira original de 1970',
    about: {
      title: 'Sobre o Iconic Synths · Configurador 3D do Minimoog',
      desc: 'O que é o Iconic Synths, o que você pode personalizar no Minimoog Model D em 3D e respostas às perguntas mais comuns.',
      h1: 'Iconic Synths: a sua versão do Minimoog Model D',
      lede: 'O Iconic Synths é um configurador 3D gratuito que roda no navegador. Ele pega o Minimoog Model D, o sintetizador analógico portátil de 1970, e deixa você vesti-lo peça por peça como um objeto de design: cor, material e estampa, com texturas realistas e luz de estúdio.',
      can_h: 'O que você pode fazer',
      can: [
        ['Cor peça por peça', 'Laterais, painel, botões, teclas e cada parte da caixa, com uma paleta curada de madeiras, neutros e cores dos anos 70, ou a cor que quiser.'],
        ['10 materiais', 'Ouro, cromo espelhado, acrílico translúcido, madeira carbonizada, grama, pelúcia, vidro dicroico, porcelana esmaltada, concreto aparente e cobre oxidado, além da madeira original de 1970.'],
        ['12 estampas', 'Azul Delft, suminagashi, pintura gestual, wildstyle, sticker bomb, camuflagem dazzle, confete, animal print, op art, pontilhismo, Supersurface e serigrafia, com escala, densidade, espessura e ângulo.'],
        ['Toque', 'Gire os botões, mova as rodas e toque o teclado com o mouse, a tela ou o teclado do computador.'],
        ['Três cenas', 'Estúdio, hora dourada e noite, com o painel inclinável de 0° a 80°.'],
        ['Galeria', 'Salve sua versão com seu nome e sua cidade, veja as da comunidade e compartilhe no X, Instagram, WhatsApp ou Telegram.']
      ],
      faq_h: 'Perguntas frequentes',
      faq: [
        ['O que é o Iconic Synths?', 'Um configurador 3D gratuito e uma homenagem independente ao Minimoog Model D: você escolhe cores, materiais e estampas para cada peça do sintetizador e vê o resultado na hora, em tempo real.'],
        ['Custa alguma coisa ou precisa de conta?', 'Não. É grátis, funciona no navegador e não pede cadastro. Para salvar na galeria basta um nome ou apelido.'],
        ['Dá para tocar o sintetizador?', 'Sim. As teclas soam e podem ser tocadas com o mouse, na tela sensível ao toque ou com o teclado do computador; os botões e as rodas também se movem.'],
        ['Em quais dispositivos funciona?', 'Em qualquer navegador moderno com WebGL, no computador, tablet ou celular, em 10 idiomas.'],
        ['Tem vínculo com a Moog Music?', 'Não. É um projeto independente de fãs, feito em Buenos Aires. Minimoog e Model D são marcas da Moog Music Inc.']
      ],
      cta: 'Crie sua versão', gallery: 'Ver a galeria', langs: 'Outros idiomas',
      legal: 'Projeto independente, uma homenagem a este lindo instrumento. Minimoog e Model D são marcas da Moog Music Inc.',
      made: 'Feito com carinho em Buenos Aires, Argentina',
      crumb: 'Sobre'
    }
  },
  'fr' => {
    title: 'Iconic Synths · Créez votre Minimoog en 3D',
    desc: 'Configurateur 3D gratuit du synthétiseur Minimoog Model D : couleurs, 10 matières et 12 motifs, jouez-en dans le navigateur et partagez votre version.',
    card: ['Une icône', 'Des versions infinies'],
    alt: 'Le Minimoog Model D en 3D, avec son bois d’origine de 1970',
    about: {
      title: 'À propos d’Iconic Synths · Configurateur 3D du Minimoog',
      desc: 'Ce qu’est Iconic Synths, ce que vous pouvez personnaliser sur le Minimoog Model D en 3D et les réponses aux questions fréquentes.',
      h1: 'Iconic Synths : votre propre version du Minimoog Model D',
      lede: 'Iconic Synths est un configurateur 3D gratuit qui fonctionne dans le navigateur. Il reprend le Minimoog Model D, le synthétiseur analogique portable de 1970, et vous laisse l’habiller pièce par pièce comme un objet de design : couleur, matière et motif, avec des textures réalistes et un éclairage de studio.',
      can_h: 'Ce que vous pouvez faire',
      can: [
        ['La couleur pièce par pièce', 'Joues, panneau, boutons, touches et chaque partie du boîtier, avec une palette choisie de bois, de neutres et de couleurs seventies, ou la couleur de votre choix.'],
        ['10 matières', 'Or, chrome miroir, acrylique translucide, bois brûlé, gazon, peluche, verre dichroïque, porcelaine émaillée, béton brut et cuivre oxydé, en plus du bois d’origine de 1970.'],
        ['12 motifs', 'Bleu de Delft, suminagashi, peinture gestuelle, wildstyle, sticker bomb, camouflage dazzle, confettis, animal print, op art, pointillisme, Supersurface et sérigraphie, avec échelle, densité, épaisseur et angle.'],
        ['Jouez-en', 'Tournez les boutons, bougez les molettes et jouez du clavier à la souris, sur l’écran tactile ou avec le clavier de l’ordinateur.'],
        ['Trois ambiances', 'Studio, heure dorée et nuit, avec un panneau inclinable de 0° à 80°.'],
        ['Galerie', 'Enregistrez votre version avec votre nom et votre ville, découvrez celles de la communauté et partagez-la sur X, Instagram, WhatsApp ou Telegram.']
      ],
      faq_h: 'Questions fréquentes',
      faq: [
        ['Qu’est-ce qu’Iconic Synths ?', 'Un configurateur 3D gratuit et un hommage indépendant au Minimoog Model D : vous choisissez couleurs, matières et motifs pour chaque pièce du synthétiseur et voyez le résultat aussitôt, en temps réel.'],
        ['Est-ce payant ? Faut-il un compte ?', 'Non. C’est gratuit, cela fonctionne dans le navigateur et sans inscription. Pour enregistrer dans la galerie, il suffit d’un nom ou d’un pseudo.'],
        ['Peut-on jouer du synthétiseur ?', 'Oui. Les touches sonnent et se jouent à la souris, sur un écran tactile ou au clavier de l’ordinateur ; les boutons et les molettes bougent aussi.'],
        ['Sur quels appareils fonctionne-t-il ?', 'Dans tout navigateur récent compatible WebGL, sur ordinateur, tablette ou téléphone, en 10 langues.'],
        ['Est-il affilié à Moog Music ?', 'Non. C’est un projet indépendant de fans, fait à Buenos Aires. Minimoog et Model D sont des marques de Moog Music Inc.']
      ],
      cta: 'Créez votre version', gallery: 'Voir la galerie', langs: 'Autres langues',
      legal: 'Projet indépendant, un hommage à ce magnifique instrument. Minimoog et Model D sont des marques de Moog Music Inc.',
      made: 'Fait avec amour à Buenos Aires, Argentine',
      crumb: 'À propos'
    }
  },
  'it' => {
    title: 'Iconic Synths · Crea il tuo Minimoog in 3D',
    desc: 'Configuratore 3D gratuito del sintetizzatore Minimoog Model D: colori, 10 materiali e 12 trame, suonalo nel browser e condividi la tua versione.',
    card: ["Un'icona", 'Infinite versioni'],
    alt: 'Il Minimoog Model D in 3D, con il suo legno originale del 1970',
    about: {
      title: 'Informazioni su Iconic Synths · Configuratore 3D del Minimoog',
      desc: 'Cos’è Iconic Synths, cosa puoi personalizzare del Minimoog Model D in 3D e le risposte alle domande più frequenti.',
      h1: 'Iconic Synths: la tua versione del Minimoog Model D',
      lede: 'Iconic Synths è un configuratore 3D gratuito che funziona nel browser. Prende il Minimoog Model D, il sintetizzatore analogico portatile del 1970, e ti permette di vestirlo pezzo per pezzo come un oggetto di design: colore, materiale e trama, con texture realistiche e luce da studio.',
      can_h: 'Cosa puoi fare',
      can: [
        ['Colore pezzo per pezzo', 'Fianchi, pannello, manopole, tasti e ogni parte della cassa, con una palette curata di legni, neutri e colori anni Settanta, o il colore che vuoi.'],
        ['10 materiali', 'Oro, cromo a specchio, acrilico traslucido, legno carbonizzato, prato, peluche, vetro dicroico, porcellana smaltata, cemento grezzo e rame ossidato, oltre al legno originale del 1970.'],
        ['12 trame', 'Blu di Delft, suminagashi, pittura gestuale, wildstyle, sticker bomb, mimetica dazzle, coriandoli, animalier, op art, puntinismo, Supersurface e serigrafia, con scala, densità, spessore e angolo.'],
        ['Suonalo', 'Gira le manopole, muovi le rotelle e suona la tastiera con il mouse, lo schermo o la tastiera del computer.'],
        ['Tre scene', 'Studio, ora dorata e notte, con il pannello inclinabile da 0° a 80°.'],
        ['Galleria', 'Salva la tua versione con nome e città, guarda quelle della community e condividila su X, Instagram, WhatsApp o Telegram.']
      ],
      faq_h: 'Domande frequenti',
      faq: [
        ['Che cos’è Iconic Synths?', 'Un configuratore 3D gratuito e un omaggio indipendente al Minimoog Model D: scegli colori, materiali e trame per ogni pezzo del sintetizzatore e vedi subito il risultato, in tempo reale.'],
        ['Costa qualcosa o serve un account?', 'No. È gratis, funziona nel browser e non richiede registrazione. Per salvare nella galleria basta un nome o un soprannome.'],
        ['Si può suonare il sintetizzatore?', 'Sì. I tasti suonano e si possono suonare con il mouse, sul touchscreen o con la tastiera del computer; anche manopole e rotelle si muovono.'],
        ['Su quali dispositivi funziona?', 'Su qualsiasi browser moderno con WebGL, da computer, tablet o telefono, in 10 lingue.'],
        ['È affiliato a Moog Music?', 'No. È un progetto indipendente di fan, fatto a Buenos Aires. Minimoog e Model D sono marchi di Moog Music Inc.']
      ],
      cta: 'Crea la tua versione', gallery: 'Vedi la galleria', langs: 'Altre lingue',
      legal: 'Progetto indipendente, un omaggio a questo splendido strumento. Minimoog e Model D sono marchi di Moog Music Inc.',
      made: 'Fatto con amore a Buenos Aires, Argentina',
      crumb: 'Informazioni'
    }
  },
  'de' => {
    title: 'Iconic Synths · Gestalte deinen Minimoog in 3D',
    desc: 'Kostenloser 3D-Konfigurator für den Minimoog Model D: Farben, 10 Materialien und 12 Muster wählen, im Browser spielen und deine Version teilen.',
    card: ['Eine Ikone', 'Unendlich viele Versionen'],
    alt: 'Der Minimoog Model D in 3D, im Originalholz von 1970',
    about: {
      title: 'Über Iconic Synths · 3D-Konfigurator für den Minimoog',
      desc: 'Was Iconic Synths ist, was du am Minimoog Model D in 3D gestalten kannst, und Antworten auf die häufigsten Fragen.',
      h1: 'Iconic Synths: deine eigene Version des Minimoog Model D',
      lede: 'Iconic Synths ist ein kostenloser 3D-Konfigurator, der im Browser läuft. Er nimmt den Minimoog Model D, den tragbaren Analogsynthesizer von 1970, und lässt dich ihn Teil für Teil wie ein Designobjekt gestalten: Farbe, Material und Muster, mit realistischen Texturen und Studiolicht.',
      can_h: 'Was du machen kannst',
      can: [
        ['Farbe Teil für Teil', 'Seitenteile, Bedienfeld, Drehknöpfe, Tasten und jedes Teil des Gehäuses, aus einer kuratierten Palette von Hölzern, Neutraltönen und Siebziger-Farben oder in jeder Wunschfarbe.'],
        ['10 Materialien', 'Gold, Spiegelchrom, transluzentes Acryl, verkohltes Holz, Rasen, Plüsch, dichroitisches Glas, glasiertes Porzellan, Sichtbeton und oxidiertes Kupfer, dazu das Originalholz von 1970.'],
        ['12 Muster', 'Delfter Blau, Suminagashi, gestische Malerei, Wildstyle, Sticker Bomb, Dazzle-Tarnung, Konfetti, Animal Print, Op-Art, Pointillismus, Supersurface und Siebdruck, mit Größe, Dichte, Stärke und Winkel.'],
        ['Spiel ihn', 'Dreh die Knöpfe, beweg die Räder und spiel die Tasten mit Maus, Touchscreen oder Computertastatur.'],
        ['Drei Szenen', 'Studio, goldene Stunde und Nacht, mit einem Bedienfeld, das sich von 0° bis 80° neigen lässt.'],
        ['Galerie', 'Speichere deine Version mit Namen und Stadt, sieh dir die der Community an und teile sie auf X, Instagram, WhatsApp oder Telegram.']
      ],
      faq_h: 'Häufige Fragen',
      faq: [
        ['Was ist Iconic Synths?', 'Ein kostenloser 3D-Konfigurator und eine unabhängige Hommage an den Minimoog Model D: Du wählst Farben, Materialien und Muster für jedes Teil des Synthesizers und siehst das Ergebnis sofort, in Echtzeit.'],
        ['Kostet es etwas oder braucht man ein Konto?', 'Nein. Es ist kostenlos, läuft im Browser und braucht keine Anmeldung. Zum Speichern in der Galerie genügt ein Name oder Spitzname.'],
        ['Kann man den Synthesizer spielen?', 'Ja. Die Tasten klingen und lassen sich mit der Maus, auf dem Touchscreen oder mit der Computertastatur spielen; auch Knöpfe und Räder bewegen sich.'],
        ['Auf welchen Geräten funktioniert es?', 'In jedem aktuellen Browser mit WebGL, auf Computer, Tablet oder Smartphone, in 10 Sprachen.'],
        ['Gehört es zu Moog Music?', 'Nein. Es ist ein unabhängiges Fanprojekt aus Buenos Aires. Minimoog und Model D sind Marken von Moog Music Inc.']
      ],
      cta: 'Gestalte deine Version', gallery: 'Zur Galerie', langs: 'Andere Sprachen',
      legal: 'Ein unabhängiges Projekt, eine Hommage an dieses wunderschöne Instrument. Minimoog und Model D sind Marken von Moog Music Inc.',
      made: 'Mit Liebe gemacht in Buenos Aires, Argentinien',
      crumb: 'Über'
    }
  },
  'ru' => {
    title: 'Iconic Synths · Создайте свой Minimoog в 3D',
    desc: 'Бесплатный 3D-конфигуратор синтезатора Minimoog Model D: цвета, 10 материалов и 12 узоров, играйте прямо в браузере и делитесь своей версией.',
    card: ['Одна икона', 'Бесконечные версии'],
    alt: 'Minimoog Model D в 3D в оригинальном деревянном корпусе 1970 года',
    about: {
      title: 'Об Iconic Synths · 3D-конфигуратор Minimoog',
      desc: 'Что такое Iconic Synths, что можно настроить в Minimoog Model D в 3D, и ответы на частые вопросы.',
      h1: 'Iconic Synths: ваша собственная версия Minimoog Model D',
      lede: 'Iconic Synths — бесплатный 3D-конфигуратор, который работает в браузере. Он берёт Minimoog Model D, портативный аналоговый синтезатор 1970 года, и позволяет оформить его деталь за деталью, как дизайнерский объект: цвет, материал и узор, с реалистичными текстурами и студийным светом.',
      can_h: 'Что можно сделать',
      can: [
        ['Цвет каждой детали', 'Боковины, панель, ручки, клавиши и каждая часть корпуса: подобранная палитра из дерева, нейтральных тонов и цветов семидесятых или любой свой цвет.'],
        ['10 материалов', 'Золото, зеркальный хром, полупрозрачный акрил, обожжённое дерево, газон, плюш, дихроичное стекло, глазурованный фарфор, сырой бетон и окисленная медь, а также оригинальное дерево 1970 года.'],
        ['12 узоров', 'Дельфтский синий, суминагаси, жестовая живопись, уайлдстайл, стикербомбинг, камуфляж «даззл», конфетти, анимал-принт, оп-арт, пуантилизм, Supersurface и шелкография — с масштабом, плотностью, толщиной и углом.'],
        ['Играйте на нём', 'Крутите ручки, двигайте колёса и играйте на клавишах мышью, на сенсорном экране или с клавиатуры компьютера.'],
        ['Три сцены', 'Студия, золотой час и ночь, а панель наклоняется от 0° до 80°.'],
        ['Галерея', 'Сохраните свою версию с именем и городом, смотрите работы сообщества и делитесь в X, Instagram, WhatsApp или Telegram.']
      ],
      faq_h: 'Частые вопросы',
      faq: [
        ['Что такое Iconic Synths?', 'Бесплатный 3D-конфигуратор и независимая дань уважения Minimoog Model D: вы выбираете цвета, материалы и узоры для каждой детали синтезатора и сразу видите результат в реальном времени.'],
        ['Это платно? Нужна ли учётная запись?', 'Нет. Это бесплатно, работает в браузере и не требует регистрации. Для сохранения в галерею нужно только имя или псевдоним.'],
        ['Можно ли играть на синтезаторе?', 'Да. Клавиши звучат, играть можно мышью, на сенсорном экране или с клавиатуры компьютера; ручки и колёса тоже двигаются.'],
        ['На каких устройствах он работает?', 'В любом современном браузере с поддержкой WebGL — на компьютере, планшете или телефоне, на 10 языках.'],
        ['Связан ли проект с Moog Music?', 'Нет. Это независимый фанатский проект из Буэнос-Айреса. Minimoog и Model D — товарные знаки Moog Music Inc.']
      ],
      cta: 'Создать свою версию', gallery: 'Открыть галерею', langs: 'Другие языки',
      legal: 'Независимый проект, дань уважения этому прекрасному инструменту. Minimoog и Model D — товарные знаки Moog Music Inc.',
      made: 'Сделано с любовью в Буэнос-Айресе, Аргентина',
      crumb: 'О проекте'
    }
  },
  'ja' => {
    title: 'Iconic Synths · 自分だけのMinimoogを3Dでデザイン',
    desc: 'シンセサイザーMinimoog Model Dの無料3Dコンフィギュレーター。カラー、10種の素材、12種のパターンを選び、ブラウザで演奏して作品をシェアできます。',
    card: ['ひとつのアイコン', '無限のバージョン'],
    alt: '1970年のオリジナルの木目をまとった3DのMinimoog Model D',
    about: {
      title: 'Iconic Synthsについて · Minimoogの3Dコンフィギュレーター',
      desc: 'Iconic Synthsとは何か、3DのMinimoog Model Dで何をカスタマイズできるか、よくある質問への回答。',
      h1: 'Iconic Synths：自分だけのMinimoog Model D',
      lede: 'Iconic Synthsはブラウザで動く無料の3Dコンフィギュレーターです。1970年に登場したポータブル・アナログシンセサイザー、Minimoog Model Dを、デザインオブジェクトのようにパーツごとに着せ替えられます。カラー、素材、パターンを、リアルな質感とスタジオの光で。',
      can_h: 'できること',
      can: [
        ['パーツごとのカラー', 'サイドパネル、フロントパネル、ノブ、鍵盤、ケースの各部を、木目・ニュートラル・70年代カラーの厳選パレット、または好きな色で。'],
        ['10種の素材', 'ゴールド、鏡面クローム、半透明アクリル、焼杉、芝生、ぬいぐるみ、ダイクロイックガラス、釉薬磁器、打ち放しコンクリート、緑青の銅。1970年のオリジナルの木目も。'],
        ['12種のパターン', 'デルフトブルー、墨流し、ジェスチャーペインティング、ワイルドスタイル、ステッカーボム、ダズル迷彩、紙吹雪、アニマルプリント、オプアート、点描、スーパースタジオ風グリッド、シルクスクリーン。スケール・密度・太さ・角度を調整できます。'],
        ['演奏できる', 'ノブを回し、ホイールを動かし、マウス、タッチ画面、パソコンのキーボードで鍵盤を弾けます。'],
        ['3つのシーン', 'スタジオ、ゴールデンアワー、夜。フロントパネルは0°から80°まで傾けられます。'],
        ['ギャラリー', '名前と街を添えて作品を保存し、コミュニティの作品を見て、X、Instagram、WhatsApp、Telegramでシェアできます。']
      ],
      faq_h: 'よくある質問',
      faq: [
        ['Iconic Synthsとは？', 'Minimoog Model Dへの独立したオマージュである無料の3Dコンフィギュレーターです。シンセサイザーの各パーツにカラー・素材・パターンを選び、その結果をリアルタイムで確認できます。'],
        ['料金やアカウントは必要？', '不要です。無料でブラウザ上で動き、登録もいりません。ギャラリーに保存するときに名前かニックネームを入力するだけです。'],
        ['シンセサイザーは演奏できる？', 'はい。鍵盤は音が鳴り、マウス、タッチ画面、パソコンのキーボードで弾けます。ノブやホイールも動きます。'],
        ['どのデバイスで使える？', 'WebGLに対応した最新のブラウザなら、パソコン、タブレット、スマートフォンで使えます。10言語に対応しています。'],
        ['Moog Musicと関係がある？', 'いいえ。ブエノスアイレスで作られた独立したファンプロジェクトです。MinimoogおよびModel DはMoog Music Inc.の商標です。']
      ],
      cta: '自分のバージョンを作る', gallery: 'ギャラリーを見る', langs: 'ほかの言語',
      legal: 'この美しい楽器へのオマージュとして作られた独立したプロジェクトです。MinimoogおよびModel DはMoog Music Inc.の商標です。',
      made: 'アルゼンチン・ブエノスアイレスより愛をこめて',
      crumb: 'Iconic Synthsについて'
    }
  },
  'zh' => {
    title: 'Iconic Synths · 在3D中定制你的Minimoog',
    desc: 'Minimoog Model D合成器的免费3D配置器：选择颜色、10种材质和12种纹样，在浏览器里弹奏，并分享你的版本。',
    card: ['一件经典', '无限版本'],
    alt: '采用1970年原版木材的3D Minimoog Model D',
    about: {
      title: '关于 Iconic Synths · Minimoog 3D配置器',
      desc: 'Iconic Synths是什么、在3D Minimoog Model D上可以定制什么，以及常见问题解答。',
      h1: 'Iconic Synths：属于你的Minimoog Model D',
      lede: 'Iconic Synths是一个在浏览器中运行的免费3D配置器。它以1970年问世的便携式模拟合成器Minimoog Model D为原型，让你像对待设计作品一样逐个部件为它换装：颜色、材质和纹样，配以逼真的质感和影棚灯光。',
      can_h: '你可以做什么',
      can: [
        ['逐个部件上色', '侧板、面板、旋钮、琴键以及机身的每个部分，可从精选的木色、中性色和七十年代色彩中挑选，也可以用任意颜色。'],
        ['10种材质', '黄金、镜面铬、半透明亚克力、碳化木、草坪、毛绒、二向色玻璃、釉面瓷、清水混凝土和氧化铜，还有1970年的原版木材。'],
        ['12种纹样', '代尔夫特蓝、墨流、姿态绘画、狂野风格涂鸦、贴纸轰炸、炫目迷彩、彩色纸屑、动物纹、欧普艺术、点彩、Supersurface网格和丝网印刷，可调节比例、密度、粗细和角度。'],
        ['弹奏它', '转动旋钮、拨动滚轮，用鼠标、触摸屏或电脑键盘弹奏琴键。'],
        ['三种场景', '影棚、黄金时刻和夜晚，面板可在0°到80°之间倾斜。'],
        ['画廊', '署上名字和城市保存你的版本，浏览社区作品，并分享到X、Instagram、WhatsApp或Telegram。']
      ],
      faq_h: '常见问题',
      faq: [
        ['Iconic Synths是什么？', '一个免费的3D配置器，也是对Minimoog Model D的独立致敬：你为合成器的每个部件选择颜色、材质和纹样，并实时看到效果。'],
        ['需要付费或注册吗？', '不需要。完全免费，在浏览器中运行，无需注册。保存到画廊时只需填写名字或昵称。'],
        ['可以弹奏这台合成器吗？', '可以。琴键会发声，可以用鼠标、触摸屏或电脑键盘弹奏；旋钮和滚轮也能转动。'],
        ['支持哪些设备？', '任何支持WebGL的现代浏览器，电脑、平板或手机都可以，支持10种语言。'],
        ['它与Moog Music有关联吗？', '没有。这是在布宜诺斯艾利斯制作的独立粉丝项目。Minimoog和Model D是Moog Music Inc.的商标。']
      ],
      cta: '定制你的版本', gallery: '查看画廊', langs: '其他语言',
      legal: '这是一个独立项目，向这件美丽的乐器致敬。Minimoog和Model D是Moog Music Inc.的商标。',
      made: '在阿根廷布宜诺斯艾利斯用心制作',
      crumb: '关于'
    }
  },
  'ar' => {
    title: 'Iconic Synths · صمّم نسختك من Minimoog بالأبعاد الثلاثية',
    desc: 'أداة مجانية لتخصيص مُركِّب الصوت Minimoog Model D بالأبعاد الثلاثية: اختر الألوان و10 خامات و12 نقشة، واعزف عليه في المتصفح وشارك نسختك.',
    card: ['أيقونة واحدة', 'نسخ لا تُحصى'],
    alt: 'مُركِّب Minimoog Model D ثلاثي الأبعاد بخشبه الأصلي من عام 1970',
    about: {
      title: 'عن Iconic Synths · أداة تخصيص Minimoog ثلاثية الأبعاد',
      desc: 'ما هو Iconic Synths، وما الذي يمكنك تخصيصه في Minimoog Model D ثلاثي الأبعاد، وإجابات عن الأسئلة الشائعة.',
      h1: 'Iconic Synths: نسختك الخاصة من Minimoog Model D',
      lede: 'Iconic Synths أداة تخصيص مجانية ثلاثية الأبعاد تعمل في المتصفح. تأخذ Minimoog Model D، مُركِّب الصوت التناظري المحمول الذي ظهر عام 1970، وتتيح لك أن تُلبسه قطعةً قطعة كأنه قطعة تصميم: اللون والخامة والنقشة، بملمس واقعي وإضاءة استوديو.',
      can_h: 'ما الذي يمكنك فعله',
      can: [
        ['لون لكل قطعة', 'الجانبان واللوحة والمقابض والمفاتيح وكل جزء من الهيكل، من لوحة ألوان مختارة من الأخشاب والألوان المحايدة وألوان السبعينيات، أو أي لون تريده.'],
        ['10 خامات', 'ذهب، كروم مرآتي، أكريليك شفاف، خشب محروق، عشب، وبر، زجاج ثنائي اللون، بورسلين مزجّج، خرسانة خام ونحاس مؤكسد، إضافةً إلى الخشب الأصلي من عام 1970.'],
        ['12 نقشة', 'أزرق دلفت، سوميناغاشي، رسم إيمائي، وايلدستايل، ستيكر بومب، تمويه «دازل»، قصاصات ملوّنة، جلد حيوان، فن بصري، تنقيط، Supersurface وطباعة حريرية، مع التحكم في المقياس والكثافة والسماكة والزاوية.'],
        ['اعزف عليه', 'أدِر المقابض وحرّك العجلات واعزف على المفاتيح بالفأرة أو بشاشة اللمس أو بلوحة مفاتيح الحاسوب.'],
        ['ثلاثة مشاهد', 'الاستوديو والساعة الذهبية والليل، مع لوحة أمامية تميل من 0° إلى 80°.'],
        ['المعرض', 'احفظ نسختك باسمك ومدينتك، وتصفّح نسخ المجتمع، وشاركها على X وInstagram وWhatsApp وTelegram.']
      ],
      faq_h: 'أسئلة شائعة',
      faq: [
        ['ما هو Iconic Synths؟', 'أداة تخصيص مجانية ثلاثية الأبعاد وتحية مستقلة لـ Minimoog Model D: تختار الألوان والخامات والنقوش لكل قطعة من المُركِّب وترى النتيجة فورًا وفي الوقت الحقيقي.'],
        ['هل هو مدفوع أو يحتاج إلى حساب؟', 'لا. إنه مجاني ويعمل في المتصفح دون تسجيل. للحفظ في المعرض يكفي اسم أو لقب.'],
        ['هل يمكن العزف على المُركِّب؟', 'نعم. المفاتيح تُصدر صوتًا ويمكن العزف عليها بالفأرة أو بشاشة اللمس أو بلوحة مفاتيح الحاسوب، كما تتحرك المقابض والعجلات.'],
        ['على أي أجهزة يعمل؟', 'على أي متصفح حديث يدعم WebGL، في الحاسوب أو الجهاز اللوحي أو الهاتف، وبعشر لغات.'],
        ['هل له علاقة بشركة Moog Music؟', 'لا. إنه مشروع مستقل من المعجبين صُنع في بوينس آيرس. Minimoog وModel D علامتان تجاريتان لشركة Moog Music Inc.']
      ],
      cta: 'اصنع نسختك', gallery: 'شاهد المعرض', langs: 'لغات أخرى',
      legal: 'مشروع مستقل، تحية لهذه الآلة الجميلة. Minimoog وModel D علامتان تجاريتان لشركة Moog Music Inc.',
      made: 'صُنع بحب في بوينس آيرس، الأرجنتين',
      crumb: 'عن المشروع'
    }
  }
}.freeze
