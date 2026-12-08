import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { fadeUpItemVariants, staggerContainerVariants } from '../components/MotionPrimitives';

// ─────────────────────────────────────────────────────────────────────────────
// Pages légales d'Astrolia (correctif rapport v5, n°7) : mentions légales,
// conditions d'utilisation et politique de confidentialité. Textes simples
// et honnêtes : Astrolia est le projet d'une développeuse indépendante —
// aucune société, aucune adresse et aucun numéro d'immatriculation
// inventés. Le contact se fait par le formulaire de contact du site.
// ─────────────────────────────────────────────────────────────────────────────

const LegalShell: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => {
  const { navigate } = useApp();
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto max-w-3xl space-y-6"
    >
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-amber-200/80 bg-white/95 p-6 sm:p-8"
      >
        <h1 className="font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-700">{children}</div>
        <div className="mt-8 flex flex-wrap gap-4 border-t border-slate-200 pt-5 text-xs font-semibold">
          <button type="button" onClick={() => navigate('mentions-legales')} className="text-indigo-700 hover:underline">
            Mentions légales
          </button>
          <button type="button" onClick={() => navigate('cgu')} className="text-indigo-700 hover:underline">
            Conditions d’utilisation
          </button>
          <button type="button" onClick={() => navigate('confidentialite')} className="text-indigo-700 hover:underline">
            Politique de confidentialité
          </button>
          <button type="button" onClick={() => navigate('accueil')} className="text-indigo-700 hover:underline">
            Retour à l’accueil
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
};

const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="font-editorial text-base font-semibold text-slate-900">{children}</h2>
);

export const MentionsLegalesPage: React.FC = () => (
  <LegalShell title="Mentions légales">
    <div>
      <H2>Éditeur du site</H2>
      <p className="mt-1">
        Astrolia est un site personnel, créé et édité par Marilyne Aniambossou, développeuse
        web indépendante basée au Bénin. Il ne s’agit pas d’une société : aucun numéro
        d’immatriculation n’est donc applicable.
      </p>
      <p className="mt-2">
        Pour toute question, vous pouvez écrire via le formulaire de contact présent sur la
        page d’accueil du site (« Contactez-nous »).
      </p>
    </div>
    <div>
      <H2>Hébergement</H2>
      <p className="mt-1">
        Le site est hébergé par Vercel Inc. (États-Unis). Les données des comptes sont
        conservées sur l’infrastructure de Supabase (base de données et authentification).
      </p>
    </div>
    <div>
      <H2>Objet du site</H2>
      <p className="mt-1">
        Astrolia propose des outils de découverte de soi : thème natal calculé à partir de la
        date, de l’heure et du lieu de naissance, tests de personnalité, et communautés
        d’échange entre membres. Ces contenus ont une visée ludique et réflexive ; ils ne
        constituent ni un avis médical, ni un avis psychologique, ni un conseil
        professionnel.
      </p>
    </div>
    <div>
      <H2>Propriété intellectuelle</H2>
      <p className="mt-1">
        Les textes, illustrations et la structure du site appartiennent à son éditrice, sauf
        mention contraire. Les contenus publiés par les membres dans les communautés
        restent la propriété de leurs auteurs ; en les publiant, ils autorisent leur
        affichage aux autres membres du site.
      </p>
    </div>
    <div>
      <H2>Responsabilité</H2>
      <p className="mt-1">
        L’éditrice s’efforce de maintenir le site accessible et les calculs exacts, sans
        pouvoir garantir une disponibilité permanente ni l’absence totale d’erreurs. Les
        résultats des tests et des thèmes sont fournis à titre indicatif.
      </p>
    </div>
  </LegalShell>
);

export const CguPage: React.FC = () => (
  <LegalShell title="Conditions générales d’utilisation">
    <div>
      <H2>1. Le service</H2>
      <p className="mt-1">
        Astrolia est un service gratuit de découverte de soi (astrologie, tests de
        personnalité) et de mise en relation entre membres autour de centres d’intérêt et
        de signes astrologiques. La création d’un compte est gratuite.
      </p>
    </div>
    <div>
      <H2>2. Votre compte</H2>
      <p className="mt-1">
        Vous êtes responsable des informations que vous enregistrez (elles doivent être
        les vôtres) et de l’activité réalisée depuis votre compte. Conservez votre mot de
        passe secret ; il n’est jamais demandé par l’équipe du site.
      </p>
    </div>
    <div>
      <H2>3. Conduite dans les communautés</H2>
      <p className="mt-1">
        Les échanges doivent rester respectueux. Sont notamment interdits : les insultes et
        le harcèlement, les contenus haineux ou discriminatoires, le spam et la publicité
        non sollicitée, les contenus illégaux et l’usurpation d’identité. Tout membre peut
        signaler une publication : le signalement est examiné par la modération, et la
        publication reste en place pendant cet examen. En cas d’abus répété, un compte peut
        être suspendu.
      </p>
    </div>
    <div>
      <H2>4. Contributions volontaires</H2>
      <p className="mt-1">
        Le site peut proposer, via la page « Aider l’application », de contribuer
        volontairement à son développement, pour le montant libre de votre choix, par
        Mobile Money ou carte via le prestataire de paiement FedaPay. Il ne s’agit ni d’un
        abonnement ni de l’achat d’une fonctionnalité : l’application reste la même pour
        tout le monde.
      </p>
    </div>
    <div>
      <H2>5. Nature des contenus</H2>
      <p className="mt-1">
        Les thèmes astraux, compatibilités et résultats de tests sont des outils de
        réflexion personnelle et de divertissement. Ils ne remplacent en aucun cas l’avis
        d’un professionnel de santé, d’un psychologue ou d’un conseiller d’orientation.
      </p>
    </div>
    <div>
      <H2>6. Évolution du service</H2>
      <p className="mt-1">
        Le service peut évoluer ou être interrompu à tout moment. Ces conditions peuvent
        être mises à jour ; la version publiée sur cette page est celle qui s’applique.
      </p>
    </div>
  </LegalShell>
);

export const ConfidentialitePage: React.FC = () => (
  <LegalShell title="Politique de confidentialité">
    <div>
      <H2>Données que nous conservons</H2>
      <p className="mt-1">
        Pour faire fonctionner votre compte, Astrolia conserve : votre adresse e-mail et
        votre prénom ; vos données de naissance (date, heure et lieu) et votre ville, que
        vous renseignez vous-même ; vos résultats de tests et vos badges ; vos
        publications, vos soutiens, vos demandes d’amitié, vos messages privés et vos
        blocages ; vos réglages de confidentialité.
      </p>
    </div>
    <div>
      <H2>À quoi elles servent</H2>
      <p className="mt-1">
        Uniquement au fonctionnement du service : calculer votre thème natal et vos
        compatibilités, afficher votre profil aux autres membres selon vos réglages de
        confidentialité, faire fonctionner les communautés et la messagerie, et enregistrer
        votre progression (points d’expérience et badges). Vos données ne sont ni vendues,
        ni cédées à des tiers à des fins publicitaires.
      </p>
    </div>
    <div>
      <H2>Ce que les autres membres voient</H2>
      <p className="mt-1">
        Votre prénom, votre signe, votre ville et vos centres d’intérêt peuvent apparaître
        dans les sections Communautés et Rencontres, selon les réglages que vous choisissez
        dans « Profil &amp; Confidentialité » (vous pouvez notamment rendre votre profil
        non public, ou masquer votre ville et votre date de naissance). Votre adresse
        e-mail n’est jamais affichée aux autres membres.
      </p>
    </div>
    <div>
      <H2>Où elles sont stockées</H2>
      <p className="mt-1">
        Les données sont stockées chez Supabase (authentification et base de données) et le
        site est servi par Vercel. Les paiements éventuels sont traités par FedaPay :
        Astrolia ne voit ni ne conserve vos coordonnées bancaires ou Mobile Money.
      </p>
    </div>
    <div>
      <H2>Vos droits</H2>
      <p className="mt-1">
        Vous pouvez consulter et corriger vos informations à tout moment depuis la page
        « Profil &amp; Confidentialité ». Pour demander l’export ou la suppression
        complète de votre compte et de vos données, écrivez via le formulaire de contact
        de la page d’accueil : la demande est traitée manuellement par l’éditrice du site.
      </p>
    </div>
    <div>
      <H2>Cookies et stockage local</H2>
      <p className="mt-1">
        Le site utilise le stockage local de votre navigateur pour conserver votre session
        de connexion et vos préférences d’affichage. Aucun cookie publicitaire n’est
        déposé.
      </p>
    </div>
  </LegalShell>
);
