// Política de privacidade e termos de utilização, nas 4 línguas do site.
// Textos escritos à mão (sem tradução automática). Se mudares uma língua, muda as outras três.
// {email} vira um link para o email de contacto; {cnpd} vira um link para a CNPD.

// Quem é responsável pelos dados (RGPD, artigo 13.º). Muda aqui e aparece em todas as línguas.
export const OWNER = "[NOME DO RESPONSÁVEL]";
export const CONTACT_EMAIL = "[EMAIL DE CONTACTO]";
export const UPDATED = { pt: "19 de dezembro de 2026", en: "19 December 2026", es: "19 de diciembre de 2026", fr: "19 décembre 2026" };

export const PRIVACY = {
  pt: {
    title: "Política de privacidade",
    updated: "Última atualização",
    intro: "Esta página explica que dados pessoais o Surfloop recolhe, para quê, com quem os partilha e que direitos tens. Recolhemos só o que é preciso para o site funcionar. Não vendemos dados, não mostramos publicidade e não usamos ferramentas de análise nem de rastreio.",
    sections: [
      { h: "Quem é o responsável", p: [
        `O Surfloop (surfloop.vercel.app, getsurfloop.com e surfloop.pt) é um projeto pessoal de ${OWNER}, em Portugal, que é o responsável pelo tratamento dos teus dados.`,
        "Para qualquer pergunta ou pedido sobre os teus dados, escreve para {email}.",
      ]},
      { h: "Que dados recolhemos", p: [
        "Conta: email, nome público e palavra-passe (guardada cifrada, nunca a vemos). Se entrares com o Google, recebemos o teu nome e email da Google.",
        "Anúncios: título, descrição, preço, fotos, medidas e outras características do material, e a localização que escolhes (concelho e freguesia, nunca a morada). Os anúncios são públicos: qualquer pessoa os vê, com o teu nome público.",
        "Chat: as mensagens que trocas com outros utilizadores, e a data em que foram enviadas e lidas.",
        "Favoritos e pesquisas guardadas, para os teres sempre à mão.",
        "Avaliações: as estrelas (de 1 a 5) que dás e recebes depois de falar com alguém no chat. São públicas, na página de cada utilizador.",
        "Feedback: a mensagem que nos envias, a página onde estavas, a língua e, se quiseres, o teu email.",
        "Dados técnicos: como em qualquer site, os nossos fornecedores registam por pouco tempo o endereço IP, o browser e a hora dos pedidos, para segurança e para resolver erros.",
      ]},
      { h: "Para que usamos os dados e com que base legal", p: [
        "Para criar e gerir a tua conta, publicar os teus anúncios e pôr-te em contacto com quem compra ou vende. Base legal: execução do contrato contigo, ou seja, os termos de utilização (artigo 6.º, n.º 1, alínea b) do RGPD).",
        "Para te avisar de mensagens novas no chat (no site e por email). Os avisos do browser só aparecem se deres autorização no teu browser, e podes retirá-la a qualquer momento.",
        "Para manter o site seguro, evitar fraudes e abusos e responder ao teu feedback. Base legal: interesse legítimo do Surfloop (artigo 6.º, n.º 1, alínea f) do RGPD).",
        "Para cumprir obrigações legais, se uma autoridade o pedir nos termos da lei.",
      ]},
      { h: "Com quem partilhamos", p: [
        "Não vendemos nem alugamos os teus dados. Usamos estes fornecedores, que tratam os dados só em nosso nome:",
        "Supabase: base de dados, contas e fotos, em servidores na União Europeia.",
        "Vercel: alojamento do site, com servidores em Frankfurt (Alemanha).",
        "Google: envio dos emails de aviso (Gmail) e, se o usares, o início de sessão com o Google.",
        "OpenStreetMap: os mapas. O teu browser pede as imagens do mapa diretamente aos servidores do OpenStreetMap, que recebem o teu endereço IP.",
        "A Supabase, a Vercel e a Google são empresas dos Estados Unidos. Quando os dados saem do Espaço Económico Europeu, a transferência está protegida pelo Quadro de Privacidade de Dados UE-EUA ou por cláusulas contratuais-tipo aprovadas pela Comissão Europeia.",
      ]},
      { h: "Quanto tempo guardamos", p: [
        "Os dados da conta, os anúncios, os favoritos, as pesquisas e as mensagens ficam guardados enquanto tiveres conta. Quando apagas um anúncio, ele e as conversas sobre ele são apagados. Quando apagas a conta, apagamos tudo isto.",
        "O feedback é guardado no máximo dois anos. Os registos técnicos dos fornecedores são apagados ao fim de poucos dias ou semanas.",
      ]},
      { h: "Os teus direitos", p: [
        "Podes pedir para ver os teus dados, corrigi-los, apagá-los, limitar o seu uso, opor-te ao seu tratamento e recebê-los num ficheiro para levar para outro serviço. Também podes pedir para apagar a tua conta.",
        "Basta escreveres para {email}. Respondemos no prazo de um mês. Muitas coisas podes fazer tu mesmo no site: mudar o nome no Menu, editar ou apagar anúncios.",
        "Se achares que não tratámos bem os teus dados, podes apresentar queixa à Comissão Nacional de Proteção de Dados ({cnpd}).",
      ]},
      { h: "Cookies e armazenamento no browser", p: [
        "Usamos só o que é estritamente necessário para o site funcionar, por isso não precisamos de te pedir consentimento nem mostramos um aviso de cookies:",
        "\"lang\": guarda a língua que escolheste (1 ano).",
        "\"sb-…\": cookies da Supabase que mantêm a tua sessão iniciada (até saíres).",
        "\"installDismissed\": lembra-se de que fechaste o aviso para instalar o Surfloop no telemóvel (fica no browser até o limpares).",
        "Não usamos cookies de publicidade, de análise nem de redes sociais. As letras do site estão alojadas no nosso próprio servidor.",
      ]},
      { h: "Idade mínima", p: [
        "Tens de ter pelo menos 16 anos para criar conta.",
      ]},
      { h: "Segurança", p: [
        "As ligações ao site são cifradas (HTTPS), as palavras-passe são guardadas cifradas e as regras da base de dados garantem que só tu vês as tuas conversas, favoritos e pesquisas. Nunca te vamos pedir a palavra-passe por email ou chat.",
      ]},
      { h: "Alterações", p: [
        "Se mudarmos esta política, atualizamos a data no topo. Se a mudança for importante, avisamos no site.",
      ]},
    ],
  },
  en: {
    title: "Privacy policy",
    updated: "Last updated",
    intro: "This page explains what personal data Surfloop collects, why, who we share it with and what rights you have. We only collect what the site needs to work. We don't sell data, we don't show ads and we don't use analytics or tracking tools.",
    sections: [
      { h: "Who is responsible", p: [
        `Surfloop (surfloop.vercel.app, getsurfloop.com and surfloop.pt) is a personal project run by ${OWNER}, in Portugal, who is the controller of your data.`,
        "For any question or request about your data, write to {email}.",
      ]},
      { h: "What data we collect", p: [
        "Account: email, public name and password (stored encrypted, we never see it). If you log in with Google, we receive your name and email from Google.",
        "Listings: title, description, price, photos, measurements and other details of the gear, and the location you choose (municipality and parish, never your address). Listings are public: anyone can see them, with your public name.",
        "Chat: the messages you exchange with other users, and when they were sent and read.",
        "Favourites and saved searches, so you always have them at hand.",
        "Ratings: the stars (1 to 5) you give and receive after talking to someone in the chat. They are public, on each user's page.",
        "Feedback: the message you send us, the page you were on, your language and, if you want, your email.",
        "Technical data: as with any website, our providers briefly log the IP address, browser and time of each request, for security and to fix errors.",
      ]},
      { h: "Why we use your data and on what legal basis", p: [
        "To create and manage your account, publish your listings and put you in touch with buyers and sellers. Legal basis: performance of our contract with you, that is, the terms of use (Article 6(1)(b) GDPR).",
        "To let you know about new chat messages (on the site and by email). Browser notifications only appear if you allow them in your browser, and you can withdraw that at any time.",
        "To keep the site secure, prevent fraud and abuse, and reply to your feedback. Legal basis: Surfloop's legitimate interest (Article 6(1)(f) GDPR).",
        "To comply with legal obligations, if an authority asks for it under the law.",
      ]},
      { h: "Who we share it with", p: [
        "We don't sell or rent your data. We use these providers, which only process data on our behalf:",
        "Supabase: database, accounts and photos, on servers in the European Union.",
        "Vercel: website hosting, with servers in Frankfurt (Germany).",
        "Google: sending notification emails (Gmail) and, if you use it, logging in with Google.",
        "OpenStreetMap: the maps. Your browser requests the map images directly from OpenStreetMap's servers, which receive your IP address.",
        "Supabase, Vercel and Google are US companies. When data leaves the European Economic Area, the transfer is protected by the EU-US Data Privacy Framework or by standard contractual clauses approved by the European Commission.",
      ]},
      { h: "How long we keep it", p: [
        "Account data, listings, favourites, searches and messages are kept for as long as you have an account. When you delete a listing, it and the conversations about it are deleted. When you delete your account, we delete all of this.",
        "Feedback is kept for two years at most. Our providers' technical logs are deleted after a few days or weeks.",
      ]},
      { h: "Your rights", p: [
        "You can ask to see your data, correct it, delete it, restrict its use, object to its processing and receive it in a file to take to another service. You can also ask us to delete your account.",
        "Just write to {email}. We reply within one month. You can do many things yourself on the site: change your name in the Menu, edit or delete listings.",
        "If you think we haven't handled your data properly, you can complain to the Portuguese data protection authority, CNPD ({cnpd}), or to the authority in your own country.",
      ]},
      { h: "Cookies and browser storage", p: [
        "We only use what is strictly necessary for the site to work, so we don't need to ask for your consent or show a cookie banner:",
        "\"lang\": remembers the language you chose (1 year).",
        "\"sb-…\": Supabase cookies that keep you logged in (until you log out).",
        "\"installDismissed\": remembers that you closed the prompt to install Surfloop on your phone (stays in your browser until you clear it).",
        "We don't use advertising, analytics or social media cookies. The site's fonts are hosted on our own server.",
      ]},
      { h: "Minimum age", p: [
        "You must be at least 16 years old to create an account.",
      ]},
      { h: "Security", p: [
        "Connections to the site are encrypted (HTTPS), passwords are stored encrypted and the database rules make sure only you can see your conversations, favourites and searches. We will never ask for your password by email or chat.",
      ]},
      { h: "Changes", p: [
        "If we change this policy, we update the date at the top. If the change is significant, we'll let you know on the site.",
      ]},
    ],
  },
  es: {
    title: "Política de privacidad",
    updated: "Última actualización",
    intro: "Esta página explica qué datos personales recoge Surfloop, para qué, con quién los compartimos y qué derechos tienes. Solo recogemos lo necesario para que la web funcione. No vendemos datos, no mostramos publicidad y no usamos herramientas de análisis ni de seguimiento.",
    sections: [
      { h: "Quién es el responsable", p: [
        `Surfloop (surfloop.vercel.app, getsurfloop.com y surfloop.pt) es un proyecto personal de ${OWNER}, en Portugal, que es el responsable del tratamiento de tus datos.`,
        "Para cualquier pregunta o solicitud sobre tus datos, escribe a {email}.",
      ]},
      { h: "Qué datos recogemos", p: [
        "Cuenta: email, nombre público y contraseña (guardada cifrada, nunca la vemos). Si entras con Google, recibimos tu nombre y email de Google.",
        "Anuncios: título, descripción, precio, fotos, medidas y otras características del material, y la ubicación que eliges (municipio y parroquia, nunca la dirección). Los anuncios son públicos: cualquiera puede verlos, con tu nombre público.",
        "Chat: los mensajes que intercambias con otros usuarios, y cuándo se enviaron y se leyeron.",
        "Favoritos y búsquedas guardadas, para tenerlos siempre a mano.",
        "Valoraciones: las estrellas (de 1 a 5) que das y recibes después de hablar con alguien en el chat. Son públicas, en la página de cada usuario.",
        "Opiniones: el mensaje que nos envías, la página en la que estabas, el idioma y, si quieres, tu email.",
        "Datos técnicos: como en cualquier web, nuestros proveedores registran durante poco tiempo la dirección IP, el navegador y la hora de cada petición, por seguridad y para corregir errores.",
      ]},
      { h: "Para qué usamos los datos y con qué base legal", p: [
        "Para crear y gestionar tu cuenta, publicar tus anuncios y ponerte en contacto con quien compra o vende. Base legal: ejecución del contrato contigo, es decir, las condiciones de uso (artículo 6.1.b del RGPD).",
        "Para avisarte de mensajes nuevos en el chat (en la web y por email). Las notificaciones del navegador solo aparecen si las autorizas en tu navegador, y puedes retirar ese permiso cuando quieras.",
        "Para mantener la web segura, evitar fraudes y abusos y responder a tus opiniones. Base legal: interés legítimo de Surfloop (artículo 6.1.f del RGPD).",
        "Para cumplir obligaciones legales, si una autoridad lo solicita conforme a la ley.",
      ]},
      { h: "Con quién los compartimos", p: [
        "No vendemos ni alquilamos tus datos. Usamos estos proveedores, que tratan los datos solo en nuestro nombre:",
        "Supabase: base de datos, cuentas y fotos, en servidores de la Unión Europea.",
        "Vercel: alojamiento de la web, con servidores en Fráncfort (Alemania).",
        "Google: envío de los emails de aviso (Gmail) y, si lo usas, el inicio de sesión con Google.",
        "OpenStreetMap: los mapas. Tu navegador pide las imágenes del mapa directamente a los servidores de OpenStreetMap, que reciben tu dirección IP.",
        "Supabase, Vercel y Google son empresas de Estados Unidos. Cuando los datos salen del Espacio Económico Europeo, la transferencia está protegida por el Marco de Privacidad de Datos UE-EE. UU. o por cláusulas contractuales tipo aprobadas por la Comisión Europea.",
      ]},
      { h: "Cuánto tiempo los guardamos", p: [
        "Los datos de la cuenta, los anuncios, los favoritos, las búsquedas y los mensajes se guardan mientras tengas cuenta. Cuando borras un anuncio, se borran también él y las conversaciones sobre él. Cuando borras la cuenta, borramos todo esto.",
        "Las opiniones se guardan como máximo dos años. Los registros técnicos de los proveedores se borran al cabo de unos días o semanas.",
      ]},
      { h: "Tus derechos", p: [
        "Puedes pedir ver tus datos, corregirlos, borrarlos, limitar su uso, oponerte a su tratamiento y recibirlos en un archivo para llevarlos a otro servicio. También puedes pedir que borremos tu cuenta.",
        "Solo tienes que escribir a {email}. Respondemos en el plazo de un mes. Muchas cosas puedes hacerlas tú mismo en la web: cambiar tu nombre en el Menú, editar o borrar anuncios.",
        "Si crees que no hemos tratado bien tus datos, puedes presentar una reclamación ante la autoridad portuguesa de protección de datos, la CNPD ({cnpd}), o ante la de tu país (en España, la AEPD).",
      ]},
      { h: "Cookies y almacenamiento en el navegador", p: [
        "Solo usamos lo estrictamente necesario para que la web funcione, así que no necesitamos pedirte consentimiento ni mostramos un aviso de cookies:",
        "\"lang\": guarda el idioma que has elegido (1 año).",
        "\"sb-…\": cookies de Supabase que mantienen tu sesión iniciada (hasta que salgas).",
        "\"installDismissed\": recuerda que cerraste el aviso para instalar Surfloop en el móvil (se queda en el navegador hasta que lo borres).",
        "No usamos cookies de publicidad, de análisis ni de redes sociales. Las fuentes de la web están alojadas en nuestro propio servidor.",
      ]},
      { h: "Edad mínima", p: [
        "Tienes que tener al menos 16 años para crear una cuenta.",
      ]},
      { h: "Seguridad", p: [
        "Las conexiones con la web van cifradas (HTTPS), las contraseñas se guardan cifradas y las reglas de la base de datos garantizan que solo tú ves tus conversaciones, favoritos y búsquedas. Nunca te pediremos la contraseña por email ni por chat.",
      ]},
      { h: "Cambios", p: [
        "Si cambiamos esta política, actualizamos la fecha de arriba. Si el cambio es importante, avisaremos en la web.",
      ]},
    ],
  },
  fr: {
    title: "Politique de confidentialité",
    updated: "Dernière mise à jour",
    intro: "Cette page explique quelles données personnelles Surfloop collecte, pourquoi, avec qui nous les partageons et quels sont tes droits. Nous ne collectons que ce dont le site a besoin pour fonctionner. Nous ne vendons pas de données, nous n'affichons pas de publicité et nous n'utilisons aucun outil d'analyse ni de pistage.",
    sections: [
      { h: "Qui est responsable", p: [
        `Surfloop (surfloop.vercel.app, getsurfloop.com et surfloop.pt) est un projet personnel de ${OWNER}, au Portugal, qui est responsable du traitement de tes données.`,
        "Pour toute question ou demande concernant tes données, écris à {email}.",
      ]},
      { h: "Quelles données nous collectons", p: [
        "Compte : e-mail, nom public et mot de passe (stocké chiffré, nous ne le voyons jamais). Si tu te connectes avec Google, nous recevons ton nom et ton e-mail de Google.",
        "Annonces : titre, description, prix, photos, dimensions et autres caractéristiques du matériel, et l'emplacement que tu choisis (commune et paroisse, jamais ton adresse). Les annonces sont publiques : tout le monde peut les voir, avec ton nom public.",
        "Chat : les messages que tu échanges avec d'autres utilisateurs, et quand ils ont été envoyés et lus.",
        "Favoris et recherches enregistrées, pour les avoir toujours sous la main.",
        "Évaluations : les étoiles (de 1 à 5) que tu donnes et reçois après avoir échangé avec quelqu'un dans le chat. Elles sont publiques, sur la page de chaque utilisateur.",
        "Avis : le message que tu nous envoies, la page où tu étais, ta langue et, si tu le souhaites, ton e-mail.",
        "Données techniques : comme sur tout site, nos prestataires enregistrent pendant une courte durée l'adresse IP, le navigateur et l'heure de chaque requête, pour la sécurité et pour corriger les erreurs.",
      ]},
      { h: "Pourquoi nous utilisons tes données et sur quelle base légale", p: [
        "Pour créer et gérer ton compte, publier tes annonces et te mettre en contact avec les acheteurs et les vendeurs. Base légale : exécution du contrat qui nous lie, c'est-à-dire les conditions d'utilisation (article 6, paragraphe 1, point b) du RGPD).",
        "Pour te prévenir des nouveaux messages dans le chat (sur le site et par e-mail). Les notifications du navigateur n'apparaissent que si tu les autorises dans ton navigateur, et tu peux retirer cette autorisation à tout moment.",
        "Pour assurer la sécurité du site, éviter la fraude et les abus et répondre à tes avis. Base légale : intérêt légitime de Surfloop (article 6, paragraphe 1, point f) du RGPD).",
        "Pour respecter nos obligations légales, si une autorité le demande conformément à la loi.",
      ]},
      { h: "Avec qui nous les partageons", p: [
        "Nous ne vendons ni ne louons tes données. Nous faisons appel à ces prestataires, qui ne traitent les données que pour notre compte :",
        "Supabase : base de données, comptes et photos, sur des serveurs situés dans l'Union européenne.",
        "Vercel : hébergement du site, avec des serveurs à Francfort (Allemagne).",
        "Google : envoi des e-mails de notification (Gmail) et, si tu l'utilises, la connexion avec Google.",
        "OpenStreetMap : les cartes. Ton navigateur demande les images de la carte directement aux serveurs d'OpenStreetMap, qui reçoivent ton adresse IP.",
        "Supabase, Vercel et Google sont des entreprises américaines. Lorsque des données quittent l'Espace économique européen, le transfert est encadré par le cadre de protection des données UE-États-Unis ou par des clauses contractuelles types approuvées par la Commission européenne.",
      ]},
      { h: "Combien de temps nous les gardons", p: [
        "Les données du compte, les annonces, les favoris, les recherches et les messages sont conservés tant que tu as un compte. Quand tu supprimes une annonce, elle est supprimée avec les conversations qui la concernent. Quand tu supprimes ton compte, nous supprimons tout cela.",
        "Les avis sont conservés deux ans au maximum. Les journaux techniques de nos prestataires sont supprimés au bout de quelques jours ou semaines.",
      ]},
      { h: "Tes droits", p: [
        "Tu peux demander à consulter tes données, à les corriger, à les effacer, à en limiter l'utilisation, à t'opposer à leur traitement et à les recevoir dans un fichier pour les transférer à un autre service. Tu peux aussi demander la suppression de ton compte.",
        "Il suffit d'écrire à {email}. Nous répondons dans un délai d'un mois. Tu peux faire beaucoup de choses toi-même sur le site : changer ton nom dans le Menu, modifier ou supprimer tes annonces.",
        "Si tu estimes que nous n'avons pas traité tes données correctement, tu peux déposer une réclamation auprès de l'autorité portugaise de protection des données, la CNPD ({cnpd}), ou de celle de ton pays (en France, la CNIL).",
      ]},
      { h: "Cookies et stockage dans le navigateur", p: [
        "Nous n'utilisons que ce qui est strictement nécessaire au fonctionnement du site. Nous n'avons donc pas besoin de ton consentement et n'affichons pas de bandeau cookies :",
        "« lang » : garde en mémoire la langue que tu as choisie (1 an).",
        "« sb-… » : cookies de Supabase qui te gardent connecté (jusqu'à ce que tu te déconnectes).",
        "« installDismissed » : se souvient que tu as fermé le message pour installer Surfloop sur ton téléphone (reste dans ton navigateur jusqu'à ce que tu l'effaces).",
        "Nous n'utilisons pas de cookies publicitaires, d'analyse ni de réseaux sociaux. Les polices du site sont hébergées sur notre propre serveur.",
      ]},
      { h: "Âge minimum", p: [
        "Tu dois avoir au moins 16 ans pour créer un compte.",
      ]},
      { h: "Sécurité", p: [
        "Les connexions au site sont chiffrées (HTTPS), les mots de passe sont stockés chiffrés et les règles de la base de données garantissent que toi seul vois tes conversations, tes favoris et tes recherches. Nous ne te demanderons jamais ton mot de passe par e-mail ou par chat.",
      ]},
      { h: "Modifications", p: [
        "Si nous modifions cette politique, nous mettons à jour la date en haut de la page. Si le changement est important, nous te prévenons sur le site.",
      ]},
    ],
  },
};

export const TERMS = {
  pt: {
    title: "Termos de utilização",
    updated: "Última atualização",
    intro: "Ao usar o Surfloop e ao criar conta, aceitas estes termos. São curtos e escritos para se perceberem. Se tiveres dúvidas, escreve para {email}.",
    sections: [
      { h: "O que é o Surfloop", p: [
        `O Surfloop é um site gratuito onde particulares anunciam e procuram material de surf e de outros desportos de prancha. É um projeto pessoal de ${OWNER}, em Portugal.`,
        "O Surfloop só põe compradores e vendedores em contacto. Não vende, não compra, não recebe pagamentos e não faz entregas. Não cobramos comissões. O negócio é feito diretamente entre quem compra e quem vende, que são os únicos responsáveis por ele.",
      ]},
      { h: "A tua conta", p: [
        "Tens de ter pelo menos 16 anos. Os dados que dás têm de ser verdadeiros, e a conta é só tua: guarda bem a palavra-passe.",
        "Podes apagar a conta quando quiseres, escrevendo para {email}.",
      ]},
      { h: "Regras para os anúncios", p: [
        "Só podes anunciar material que é teu ou que tens autorização para vender, com fotos e descrição verdadeiras e um preço real.",
        "É proibido anunciar material roubado, contrafeito ou ilegal, ou qualquer coisa que não tenha a ver com surf e desportos de prancha.",
        "Não podes usar o Surfloop para enviar spam, enganar outras pessoas, pedir dados pessoais ou bancários sem necessidade, nem para insultar ou assediar ninguém.",
        "Os textos e fotos continuam a ser teus. Ao publicá-los, autorizas o Surfloop a mostrá-los no site e a partilhar links para eles, enquanto o anúncio estiver publicado.",
      ]},
      { h: "Comprar e vender com segurança", p: [
        "Vê o material ao vivo antes de pagar, desconfia de preços bons demais e de quem pede pagamentos adiantados por transferência. Combina a entrega num sítio público.",
        "O Surfloop não verifica cada anúncio nem cada utilizador, e não garante o estado, a qualidade ou a legalidade do material anunciado.",
      ]},
      { h: "Denunciar conteúdo", p: [
        "Se vires um anúncio ou uma mensagem ilegal, enganadora ou que viole estes termos, avisa-nos para {email}, com o link e o motivo. Analisamos e respondemos o mais depressa possível.",
        "Podemos retirar anúncios ou suspender contas que não cumpram estes termos ou a lei. Se isso acontecer, dizemos-te porquê, e podes responder-nos se não concordares.",
      ]},
      { h: "Responsabilidade", p: [
        "Fazemos o possível para o site funcionar bem, mas ele é oferecido tal como está, sem garantias de que esteja sempre disponível ou sem erros.",
        "Dentro do que a lei permite, o Surfloop não é responsável pelos negócios entre utilizadores nem pelos prejuízos que deles resultem. Nada nestes termos limita os direitos que a lei te dá como consumidor.",
      ]},
      { h: "Privacidade", p: [
        "A forma como tratamos os teus dados está explicada na Política de privacidade.",
      ]},
      { h: "Alterações e lei aplicável", p: [
        "Podemos mudar estes termos. Se a mudança for importante, avisamos no site antes de ela entrar em vigor.",
        "Estes termos regem-se pela lei portuguesa. Isto não te tira a proteção das regras obrigatórias do país onde vives.",
      ]},
    ],
  },
  en: {
    title: "Terms of use",
    updated: "Last updated",
    intro: "By using Surfloop and creating an account, you accept these terms. They're short and written to be understood. If you have questions, write to {email}.",
    sections: [
      { h: "What Surfloop is", p: [
        `Surfloop is a free website where individuals list and look for surf gear and gear for other board sports. It is a personal project run by ${OWNER}, in Portugal.`,
        "Surfloop only puts buyers and sellers in touch. It doesn't sell, buy, take payments or deliver anything. We charge no fees. Each deal is made directly between buyer and seller, who are solely responsible for it.",
      ]},
      { h: "Your account", p: [
        "You must be at least 16 years old. The information you give must be true, and the account is yours alone: keep your password safe.",
        "You can delete your account whenever you want by writing to {email}.",
      ]},
      { h: "Listing rules", p: [
        "You may only list gear that is yours or that you're allowed to sell, with real photos, an honest description and a real price.",
        "You may not list stolen, counterfeit or illegal goods, or anything unrelated to surfing and board sports.",
        "You may not use Surfloop to send spam, deceive people, ask for personal or bank details without need, or insult or harass anyone.",
        "Your texts and photos remain yours. By posting them, you allow Surfloop to show them on the site and share links to them while the listing is published.",
      ]},
      { h: "Buying and selling safely", p: [
        "See the gear in person before paying, be wary of prices that look too good and of anyone asking for payment up front by bank transfer. Meet in a public place.",
        "Surfloop doesn't check every listing or user, and doesn't guarantee the condition, quality or legality of the gear listed.",
      ]},
      { h: "Reporting content", p: [
        "If you see a listing or message that is illegal, misleading or breaks these terms, let us know at {email}, with the link and the reason. We'll look into it and reply as soon as possible.",
        "We may remove listings or suspend accounts that break these terms or the law. If that happens, we'll tell you why, and you can reply if you disagree.",
      ]},
      { h: "Liability", p: [
        "We do our best to keep the site working well, but it is provided as is, with no guarantee that it will always be available or free of errors.",
        "To the extent permitted by law, Surfloop is not liable for deals between users or for any loss arising from them. Nothing in these terms limits your statutory rights as a consumer.",
      ]},
      { h: "Privacy", p: [
        "How we handle your data is explained in the Privacy policy.",
      ]},
      { h: "Changes and governing law", p: [
        "We may change these terms. If the change is significant, we'll let you know on the site before it takes effect.",
        "These terms are governed by Portuguese law. This doesn't take away the protection of the mandatory rules of the country where you live.",
      ]},
    ],
  },
  es: {
    title: "Condiciones de uso",
    updated: "Última actualización",
    intro: "Al usar Surfloop y crear una cuenta, aceptas estas condiciones. Son cortas y están escritas para entenderse. Si tienes dudas, escribe a {email}.",
    sections: [
      { h: "Qué es Surfloop", p: [
        `Surfloop es una web gratuita donde particulares anuncian y buscan material de surf y de otros deportes de tabla. Es un proyecto personal de ${OWNER}, en Portugal.`,
        "Surfloop solo pone en contacto a compradores y vendedores. No vende, no compra, no cobra pagos y no hace envíos. No cobramos comisiones. El trato se cierra directamente entre quien compra y quien vende, que son los únicos responsables de él.",
      ]},
      { h: "Tu cuenta", p: [
        "Tienes que tener al menos 16 años. Los datos que des tienen que ser verdaderos, y la cuenta es solo tuya: guarda bien la contraseña.",
        "Puedes borrar la cuenta cuando quieras escribiendo a {email}.",
      ]},
      { h: "Normas para los anuncios", p: [
        "Solo puedes anunciar material que sea tuyo o que tengas permiso para vender, con fotos y descripción reales y un precio real.",
        "Está prohibido anunciar material robado, falsificado o ilegal, o cualquier cosa que no tenga que ver con el surf y los deportes de tabla.",
        "No puedes usar Surfloop para enviar spam, engañar a otras personas, pedir datos personales o bancarios sin necesidad, ni para insultar o acosar a nadie.",
        "Los textos y fotos siguen siendo tuyos. Al publicarlos, autorizas a Surfloop a mostrarlos en la web y a compartir enlaces a ellos mientras el anuncio esté publicado.",
      ]},
      { h: "Comprar y vender con seguridad", p: [
        "Mira el material en persona antes de pagar, desconfía de precios demasiado buenos y de quien pida pagos por adelantado por transferencia. Quedad en un sitio público.",
        "Surfloop no revisa cada anuncio ni cada usuario, y no garantiza el estado, la calidad ni la legalidad del material anunciado.",
      ]},
      { h: "Denunciar contenido", p: [
        "Si ves un anuncio o un mensaje ilegal, engañoso o que incumpla estas condiciones, avísanos en {email}, con el enlace y el motivo. Lo revisaremos y responderemos lo antes posible.",
        "Podemos retirar anuncios o suspender cuentas que incumplan estas condiciones o la ley. Si ocurre, te diremos por qué, y puedes respondernos si no estás de acuerdo.",
      ]},
      { h: "Responsabilidad", p: [
        "Hacemos lo posible para que la web funcione bien, pero se ofrece tal cual, sin garantía de que esté siempre disponible o libre de errores.",
        "En la medida en que lo permita la ley, Surfloop no es responsable de los tratos entre usuarios ni de los perjuicios que se deriven de ellos. Nada en estas condiciones limita los derechos que la ley te da como consumidor.",
      ]},
      { h: "Privacidad", p: [
        "Cómo tratamos tus datos se explica en la Política de privacidad.",
      ]},
      { h: "Cambios y ley aplicable", p: [
        "Podemos cambiar estas condiciones. Si el cambio es importante, avisaremos en la web antes de que entre en vigor.",
        "Estas condiciones se rigen por la ley portuguesa. Esto no te quita la protección de las normas obligatorias del país donde vives.",
      ]},
    ],
  },
  fr: {
    title: "Conditions d'utilisation",
    updated: "Dernière mise à jour",
    intro: "En utilisant Surfloop et en créant un compte, tu acceptes ces conditions. Elles sont courtes et écrites pour être comprises. Si tu as des questions, écris à {email}.",
    sections: [
      { h: "Ce qu'est Surfloop", p: [
        `Surfloop est un site gratuit où des particuliers publient et cherchent du matériel de surf et d'autres sports de glisse sur planche. C'est un projet personnel de ${OWNER}, au Portugal.`,
        "Surfloop met seulement en relation acheteurs et vendeurs. Il ne vend rien, n'achète rien, ne reçoit aucun paiement et ne fait aucune livraison. Nous ne prenons aucune commission. La vente se fait directement entre l'acheteur et le vendeur, qui en sont seuls responsables.",
      ]},
      { h: "Ton compte", p: [
        "Tu dois avoir au moins 16 ans. Les informations que tu donnes doivent être exactes, et le compte n'appartient qu'à toi : garde bien ton mot de passe.",
        "Tu peux supprimer ton compte quand tu veux en écrivant à {email}.",
      ]},
      { h: "Règles pour les annonces", p: [
        "Tu ne peux publier que du matériel qui t'appartient ou que tu es autorisé à vendre, avec de vraies photos, une description honnête et un prix réel.",
        "Il est interdit de publier du matériel volé, contrefait ou illégal, ou tout ce qui n'a rien à voir avec le surf et les sports de glisse.",
        "Tu ne peux pas utiliser Surfloop pour envoyer du spam, tromper d'autres personnes, demander des données personnelles ou bancaires sans raison, ni pour insulter ou harceler qui que ce soit.",
        "Tes textes et tes photos restent à toi. En les publiant, tu autorises Surfloop à les afficher sur le site et à partager des liens vers eux tant que l'annonce est en ligne.",
      ]},
      { h: "Acheter et vendre en sécurité", p: [
        "Vois le matériel en vrai avant de payer, méfie-toi des prix trop beaux et de quiconque demande un paiement d'avance par virement. Donne rendez-vous dans un lieu public.",
        "Surfloop ne vérifie pas chaque annonce ni chaque utilisateur, et ne garantit ni l'état, ni la qualité, ni la légalité du matériel proposé.",
      ]},
      { h: "Signaler un contenu", p: [
        "Si tu vois une annonce ou un message illégal, trompeur ou contraire à ces conditions, préviens-nous à {email}, avec le lien et le motif. Nous l'examinerons et te répondrons le plus vite possible.",
        "Nous pouvons retirer des annonces ou suspendre des comptes qui ne respectent pas ces conditions ou la loi. Dans ce cas, nous te dirons pourquoi, et tu pourras nous répondre si tu n'es pas d'accord.",
      ]},
      { h: "Responsabilité", p: [
        "Nous faisons de notre mieux pour que le site fonctionne bien, mais il est fourni tel quel, sans garantie qu'il soit toujours disponible ou sans erreurs.",
        "Dans les limites permises par la loi, Surfloop n'est pas responsable des ventes entre utilisateurs ni des préjudices qui en découlent. Rien dans ces conditions ne limite les droits que la loi te reconnaît en tant que consommateur.",
      ]},
      { h: "Confidentialité", p: [
        "La façon dont nous traitons tes données est expliquée dans la Politique de confidentialité.",
      ]},
      { h: "Modifications et droit applicable", p: [
        "Nous pouvons modifier ces conditions. Si le changement est important, nous te prévenons sur le site avant qu'il ne s'applique.",
        "Ces conditions sont régies par le droit portugais. Cela ne te prive pas de la protection des règles impératives du pays où tu vis.",
      ]},
    ],
  },
};
