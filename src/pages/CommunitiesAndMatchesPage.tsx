import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Ban,
  Flag,
  Heart,
  Image as ImageIcon,
  MessageSquare,
  Send,
  ShieldAlert,
  ThumbsUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { IMAGES } from '../data/catalog';
import type { Community } from '../types';
import { useApp } from '../context/AppContext';
import {
  computeMemberCompatibility,
  getSuggestedCommunities,
} from '../utils/engines';
import { MemberAvatar, SmartImage } from '../components/VisualAssets';
import {
  EDITORIAL_EASE,
  fadeUpItemVariants,
  staggerContainerVariants,
} from '../components/MotionPrimitives';

export const CommunitiesPage: React.FC = () => {
  const {
    user,
    isAuthenticated,
    communities,
    posts,
    latestTraits,
    joinCommunity,
    leaveCommunity,
    createCommunityPost,
    toggleLikePost,
    reportPost,
  } = useApp();

  const userSign = user?.zodiacSign || 'Gémeaux';
  const suggestions = getSuggestedCommunities(userSign, latestTraits);

  /* ── Résolution des suggestions vers les VRAIES communautés ──────────
     getSuggestedCommunities renvoie les objets du catalogue local (ids
     « comm-… »). La liste `communities` du contexte contient, pour un
     compte connecté, les communautés SERVEUR (ids UUID) : ce sont elles
     qui portent les adhésions et les publications persistées. Chaque
     suggestion est donc retrouvée par son slug dans la vraie liste.
     Avant ce correctif, les boutons des cartes pointaient sur les objets
     catalogue, absents de la liste affichée : le mur cherché n’existait
     pas, le clic semblait sans effet, et les publications écrites depuis
     ces cartes n’atteignaient jamais le serveur. */
  const resolveCommunity = (candidate?: Community): Community | undefined =>
    candidate
      ? (communities.find((c) => c.slug === candidate.slug) ?? candidate)
      : undefined;

  const astroCommunity = resolveCommunity(suggestions.astroCommunity);
  const thematicCommunities = suggestions.thematicCommunities
    .map((c) => resolveCommunity(c))
    .filter((c): c is Community => Boolean(c));

  const [selectedCommunityId, setSelectedCommunityId] = useState<string>(
    astroCommunity?.id || communities[0]?.id || 'comm-gemeaux'
  );

  // Quand les communautés serveur arrivent, la sélection par défaut
  // (identifiant catalogue) migre vers l’équivalent serveur de même slug.
  const catalogAstroId = suggestions.astroCommunity?.id;
  const resolvedAstroId = astroCommunity?.id;
  useEffect(() => {
    if (
      resolvedAstroId &&
      catalogAstroId &&
      selectedCommunityId === catalogAstroId &&
      resolvedAstroId !== catalogAstroId
    ) {
      setSelectedCommunityId(resolvedAstroId);
    }
  }, [resolvedAstroId, catalogAstroId, selectedCommunityId]);

  // Le mur vit SOUS les cartes de suggestion : ouvrir une communauté
  // fait défiler jusqu’à lui, sinon le clic semble ne rien faire
  // (surtout sur mobile, où le mur est hors écran).
  const wallRef = useRef<HTMLDivElement | null>(null);
  const scrollToWall = () => {
    window.setTimeout(() => {
      wallRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };
  const openCommunityWall = (community: Community) => {
    joinCommunity(community);
    setSelectedCommunityId(community.id);
    scrollToWall();
  };
  const selectCommunity = (communityId: string) => {
    setSelectedCommunityId(communityId);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      scrollToWall();
    }
  };
  const [postContent, setPostContent] = useState('');
  const [topicTag, setTopicTag] = useState('Expérience personnelle');
  const [attachPhoto, setAttachPhoto] = useState(false);
  const [moderationNotice, setModerationNotice] = useState('');
  // Panneau de signalement : publication visée + motif choisi (rien n'est
  // envoyé tant que l'utilisatrice n'a pas confirmé).
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('Contenu inapproprié');

  const allDisplayCommunities = (() => {
    if (!astroCommunity) return communities;
    const exists = communities.some((c) => c.id === astroCommunity.id);
    return exists ? communities : [astroCommunity, ...communities];
  })();

  const activeCommunity =
    allDisplayCommunities.find((c) => c.id === selectedCommunityId) || allDisplayCommunities[0];

  const isMember = user ? user.joinedCommunityIds.includes(activeCommunity.id) : false;

  // Signalement (correctif rapport v5, n°3) : un signalement NE supprime
  // PLUS la publication et ne la masque plus — il est enregistré pour
  // examen par la modération, après choix d'un motif et confirmation.
  // La publication reste en place, visible de tous, pendant l'examen.
  const filteredPosts = posts.filter((p) => p.communityId === activeCommunity.id);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postContent.trim()) return;
    // Porte d’authentification (B7) : la publication exige un compte réel.
    if (!isAuthenticated) {
      setModerationNotice(
        'Créez un compte gratuit (ou connectez-vous) pour publier : en mode découverte, la consultation des communautés reste libre, en lecture seule.'
      );
      setTimeout(() => setModerationNotice(''), 5000);
      return;
    }
    if (user && !isMember) {
      joinCommunity(activeCommunity);
    }
    createCommunityPost(
      activeCommunity.id,
      postContent,
      topicTag,
      attachPhoto ? IMAGES.courtyardFriends : undefined
    );
    setPostContent('');
    setAttachPhoto(false);
  };

  const handleReportPost = (postId: string) => {
    if (!isAuthenticated) {
      setModerationNotice(
        'Créez un compte gratuit (ou connectez-vous) pour signaler une publication.'
      );
      setTimeout(() => setModerationNotice(''), 5000);
      return;
    }
    // Ouvre le panneau de confirmation (motif + validation explicite) :
    // aucun signalement n'est envoyé à ce stade.
    setReportReason('Contenu inapproprié');
    setReportTargetId(postId);
  };

  const confirmReportPost = () => {
    if (!reportTargetId) return;
    reportPost(reportTargetId, reportReason);
    setReportTargetId(null);
    setModerationNotice(
      'Signalement enregistré pour examen par l’équipe de modération. La publication reste en place pendant la vérification — elle n’est pas supprimée.'
    );
    setTimeout(() => setModerationNotice(''), 6000);
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Suggestions intelligentes illustrées : Signe Astrologique + Intérêts */}
      <motion.section
        variants={fadeUpItemVariants}
        className="rounded-2xl border border-amber-300/40 bg-gradient-to-br from-night-800/85 via-night-800/80 to-night-900/90 p-5 backdrop-blur-xs sm:p-7"
      >
        <p className="text-xs font-semibold text-rose-700">
          Algorithme de Suggestion · Signe Natal &amp; Affinités de Profil
        </p>
        <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
          Vos Communautés Astrales &amp; Thématiques Illustrées
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-700">
          Échangez par messages et photos autour de votre signe ({userSign}) ou rejoignez les
          groupes recommandés d’après vos traits dominants et vos orientations de carrière.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {astroCommunity && (
            <motion.div
              whileHover={{ y: -4, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-amber-300/40 bg-night-800/85 shadow-xs"
            >
              <div>
                <div className="h-32 w-full overflow-hidden border-b border-amber-300/40">
                  <SmartImage
                    src={astroCommunity.coverImage}
                    alt={astroCommunity.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold text-rose-700">
                    Votre Signe Natal
                    {astroCommunity.memberCount > 0
                      ? ` · ${astroCommunity.memberCount} membres`
                      : ''}
                  </p>
                  <h2 className="mt-1 font-editorial text-lg font-semibold text-slate-900">
                    {astroCommunity.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {astroCommunity.description}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openCommunityWall(astroCommunity)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap sm:w-auto"
                >
                  Ouvrir le mur {userSign}
                </motion.button>
              </div>
            </motion.div>
          )}

          {thematicCommunities.slice(0, 2).map((comm, idx) => (
            <motion.div
              key={comm.id}
              whileHover={{ y: -4, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
              className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-night-800/85 shadow-xs ${
                idx === 0 ? 'border-emerald-300/40' : 'border-indigo-300/40'
              }`}
            >
              <div>
                <div className="h-32 w-full overflow-hidden border-b border-slate-900/10">
                  <SmartImage
                    src={comm.coverImage}
                    alt={comm.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <p
                    className={`text-xs font-semibold ${
                      idx === 0 ? 'text-emerald-700' : 'text-indigo-700'
                    }`}
                  >
                    Recommandé
                    {comm.memberCount > 0 ? (
                      <>
                        {' · '}
                        <span className="tabular-nums">{comm.memberCount}</span> membres
                      </>
                    ) : null}
                  </p>
                  <h2 className="mt-1 font-editorial text-lg font-semibold text-slate-900">
                    {comm.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{comm.description}</p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openCommunityWall(comm)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/10 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-400/15 whitespace-nowrap sm:w-auto"
                >
                  Rejoindre &amp; lire
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Sélecteur de communauté + Mur d'échange */}
      <motion.div
        ref={wallRef}
        variants={fadeUpItemVariants}
        className="grid scroll-mt-20 grid-cols-1 gap-8 lg:grid-cols-12"
      >
        <aside className="space-y-2.5 lg:col-span-4">
          <p className="px-1 text-xs font-semibold text-slate-600">Toutes les communautés</p>
          {allDisplayCommunities.map((comm) => {
            const active = comm.id === activeCommunity.id;
            const joined = user?.joinedCommunityIds.includes(comm.id);
            return (
              <motion.button
                key={comm.id}
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
                onClick={() => selectCommunity(comm.id)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-rose-400 bg-gradient-to-r from-night-800/85 via-rose-50/60 to-white font-semibold text-slate-900 shadow-xs'
                    : 'border-slate-900/10 bg-night-800/85 text-slate-700 hover:bg-night-800/85'
                }`}
              >
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-900/10">
                  <SmartImage
                    src={comm.coverImage}
                    alt={comm.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 pr-1">
                  <p className="truncate text-sm">{comm.name}</p>
                  <p className="mt-0.5 text-xs font-normal text-slate-500">
                    {comm.category === 'astrology' ? 'Signe astrologique' : 'Intérêts & Carrière'} ·{' '}
                    <span className="tabular-nums">{comm.memberCount}</span>
                  </p>
                </div>
                {joined && (
                  <span className="text-[11px] font-semibold text-emerald-700 shrink-0">Membre</span>
                )}
              </motion.button>
            );
          })}
        </aside>

        {/* Mur de la communauté sélectionnée */}
        <section className="space-y-6 lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCommunity.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="overflow-hidden rounded-2xl border border-slate-900/10 bg-night-800/85"
            >
              <div className="relative h-48 w-full overflow-hidden border-b border-slate-900/10">
                <SmartImage
                  src={activeCommunity.coverImage}
                  alt={activeCommunity.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                <p className="absolute bottom-3 left-6 text-xs font-medium text-amber-700">
                  {activeCommunity.category === 'astrology'
                    ? 'Cercle Astrologique'
                    : 'Atelier Thématique'}{' '}
                  · {activeCommunity.memberCount} membres actifs
                </p>
              </div>
              <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-slate-900">
                    {activeCommunity.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">{activeCommunity.description}</p>
                </div>
                {user && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      isMember
                        ? leaveCommunity(activeCommunity.id)
                        : joinCommunity(activeCommunity)
                    }
                    className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 sm:w-auto ${
                      isMember
                        ? 'border border-slate-900/15 bg-night-800/85 text-slate-700 hover:bg-night-700/60'
                        : 'bg-gradient-to-r from-indigo-900 to-rose-800 text-white hover:opacity-95'
                    }`}
                  >
                    {isMember ? 'Membre inscrit (Quitter)' : 'Rejoindre cette communauté'}
                  </motion.button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence>
            {moderationNotice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="status"
                className="rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-3 text-xs font-medium text-amber-800"
              >
                {moderationNotice}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Panneau de signalement : motif + confirmation explicite.
              La publication signalée RESTE en place pendant l'examen. */}
          <AnimatePresence>
            {reportTargetId && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="dialog"
                aria-label="Signaler une publication"
                className="rounded-xl border border-rose-300/60 bg-rose-400/10 px-4 py-4"
              >
                <p className="text-sm font-semibold text-slate-900">
                  Signaler cette publication
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Choisissez un motif, puis confirmez. Le signalement est transmis à
                  l’équipe de modération pour examen : la publication reste visible
                  pendant la vérification et n’est pas supprimée automatiquement.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  {[
                    'Contenu inapproprié',
                    'Spam ou publicité',
                    'Harcèlement ou propos haineux',
                    'Autre motif',
                  ].map((reason) => (
                    <label
                      key={reason}
                      className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700"
                    >
                      <input
                        type="radio"
                        name="report-reason"
                        value={reason}
                        checked={reportReason === reason}
                        onChange={() => setReportReason(reason)}
                        className="h-4 w-4 accent-rose-700"
                      />
                      <span>{reason}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={confirmReportPost}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
                  >
                    Confirmer le signalement
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportTargetId(null)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-900/15 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
                  >
                    Annuler
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Formulaire de publication coloré */}
          <form
            onSubmit={handlePublish}
            className="rounded-2xl border border-amber-300/40 bg-gradient-to-br from-night-800/85 via-night-800/80 to-night-900/90 p-5 backdrop-blur-xs sm:p-6"
          >
            <label htmlFor="new-post-input" className="block text-xs font-semibold text-amber-800">
              Publier un message, une question ou un conseil dans {activeCommunity.name}
            </label>
            <textarea
              id="new-post-input"
              rows={3}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Partagez votre réflexion, une question liée à votre signe ou une expérience..."
              className="field-amber mt-2 w-full px-4 py-3 text-base sm:text-sm"
            />
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <select
                  aria-label="Thème de la publication"
                  value={topicTag}
                  onChange={(e) => setTopicTag(e.target.value)}
                  className="field-indigo w-full px-3.5 py-2 text-base font-semibold sm:w-auto sm:text-xs"
                >
                  <option value="Expérience personnelle">Expérience personnelle</option>
                  <option value="Question au groupe">Question au groupe</option>
                  <option value="Conseil & Lecture">Conseil &amp; Lecture</option>
                </select>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setAttachPhoto((v) => !v)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${
                    attachPhoto
                      ? 'border-rose-500 bg-rose-400/10 text-rose-800'
                      : 'border-rose-300/40 bg-rose-400/10 text-rose-800 hover:bg-rose-400/15'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                  <span>{attachPhoto ? 'Photo jointe ✓' : 'Joindre une photo illustrée'}</span>
                </motion.button>
              </div>

              <motion.button
                type="submit"
                disabled={!postContent.trim()}
                whileHover={postContent.trim() ? { scale: 1.02 } : undefined}
                whileTap={postContent.trim() ? { scale: 0.98 } : undefined}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 transition-opacity whitespace-nowrap sm:w-auto"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publier sur le mur</span>
              </motion.button>
            </div>
          </form>

          {/* Liste des publications */}
          <div className="space-y-4">
            {filteredPosts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-amber-300/40 bg-amber-400/10 p-8 text-center">
                <Users className="mx-auto h-7 w-7 text-amber-600" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-slate-800">
                  Soyez la première personne à lancer une discussion dans ce cercle !
                </p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {filteredPosts.map((post) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="rounded-2xl border border-slate-900/10 bg-night-800/85 p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <MemberAvatar name={post.authorName} sign={post.authorSign} size="sm" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{post.authorName}</p>
                          <p className="text-xs text-slate-500">
                            <span className="font-medium text-indigo-700">{post.authorSign}</span> ·{' '}
                            {post.topicTag} · {post.createdAt}
                          </p>
                        </div>
                      </div>

                      {user && post.authorId === user.id ? null : post.isReported ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
                          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Signalé · en cours d’examen</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleReportPost(post.id)}
                          aria-label={`Signaler le message de ${post.authorName}`}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-300 transition-colors"
                        >
                          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Signaler</span>
                        </button>
                      )}
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{post.content}</p>

                    {post.isReported && (
                      <p className="mt-3 rounded-lg border border-rose-300/50 bg-rose-400/10 px-3 py-2 text-xs text-rose-800">
                        Vous avez signalé cette publication : elle reste en place pendant
                        son examen par l’équipe de modération.
                      </p>
                    )}

                    {post.imageUrl && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-slate-900/10">
                        <SmartImage
                          src={post.imageUrl}
                          alt={`Illustration partagée par ${post.authorName}`}
                          className="h-56 w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="mt-4 flex items-center gap-4 border-t border-slate-900/10 pt-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleLikePost(post.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          post.likedByMe
                            ? 'text-rose-700 font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="tabular-nums">{post.likesCount} Soutien(s)</span>
                      </motion.button>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            )}
          </div>
        </section>
      </motion.div>
    </motion.div>
  );
};

export const MatchesAndMessagesPage: React.FC = () => {
  const {
    user,
    members,
    latestTraits,
    friendships,
    messages,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    reportMember,
    sendPrivateMessage,
    blockMember,
    refreshSocialData,
  } = useApp();

  // À chaque ouverture de la page, on recharge amitiés et messages
  // depuis le serveur : une demande d’ami reçue pendant que le compte
  // était déjà connecté devient visible sans reconnexion.
  useEffect(() => {
    void refreshSocialData();
    // Une seule fois à l’ouverture de la page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [modeFilter, setModeFilter] = useState<'all' | 'friendship' | 'romance'>('all');
  const [cityFilter, setCityFilter] = useState('');
  const [interestSearch, setInterestSearch] = useState('');
  const [maxAge, setMaxAge] = useState<number>(45);
  const [activeChatMemberId, setActiveChatMemberId] = useState<string>(
    members[0]?.id || 'member-claire'
  );
  const [draftMessage, setDraftMessage] = useState('');
  const [chatError, setChatError] = useState('');
  const [safetyToast, setSafetyToast] = useState('');

  const userSign = user?.zodiacSign || 'Gémeaux';
  const userInterests = user?.interests || ['Écriture', 'Psychologie', 'Astronomie'];

  const enrichedMembers = members
    .map((m) => ({
      member: m,
      compat: computeMemberCompatibility(userSign, latestTraits, userInterests, m),
    }))
    .filter(({ member }) => {
      if (modeFilter === 'friendship' && member.relationshipGoal === 'romance') return false;
      if (modeFilter === 'romance' && member.relationshipGoal === 'friendship') return false;
      if (member.age > maxAge) return false;
      if (cityFilter && !member.city.toLowerCase().includes(cityFilter.toLowerCase())) return false;
      if (
        interestSearch &&
        !member.interests.some((i) => i.toLowerCase().includes(interestSearch.toLowerCase()))
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) =>
      modeFilter === 'romance'
        ? b.compat.romanticScore - a.compat.romanticScore
        : b.compat.friendshipScore - a.compat.friendshipScore
    );

  const selectedChatMember =
    members.find((m) => m.id === activeChatMemberId) || enrichedMembers[0]?.member;

  // Demandes d’amis REÇUES, en attente de réponse : elles ont désormais
  // leur propre section visible en haut de la page (avec compteur),
  // au lieu d’être cachées dans la fiche de chaque membre, soumise aux
  // filtres de recherche.
  const pendingReceived = friendships
    .filter((f) => f.status === 'pending_received')
    .map((f) => ({
      friendship: f,
      member: members.find((m) => m.id === f.memberId),
    }));

  const threadMessages = messages.filter(
    (msg) => msg.memberId === selectedChatMember?.id
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChatMember) return;
    setChatError('');
    const res = sendPrivateMessage(selectedChatMember.id, draftMessage);
    if (!res.ok && res.error) {
      setChatError(res.error);
      return;
    }
    setDraftMessage('');
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* En-tête illustré + Filtres de recherche colorés */}
      <motion.section
        variants={fadeUpItemVariants}
        className="overflow-hidden rounded-2xl border border-rose-300/40 bg-night-800/85 backdrop-blur-xs"
      >
        <div className="grid grid-cols-1 border-b border-slate-900/10 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-rose-700">
                  Mise en Relation par Compatibilité · Amitié &amp; Amour
                </p>
                <h1 className="mt-1 font-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                  Profils Compatibles &amp; Messagerie Privée
                </h1>
              </div>

              {/* Segmented Filter with Animated Pill */}
              <div className="grid w-full grid-cols-3 items-center gap-1 rounded-xl border border-rose-300/40 bg-rose-400/10 p-1 sm:flex sm:w-auto sm:shrink-0">
                {[
                  { id: 'all', label: 'Tous' },
                  { id: 'friendship', label: 'Amitié' },
                  { id: 'romance', label: 'Amour' },
                ].map((tab) => {
                  const active = modeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setModeFilter(tab.id as 'all' | 'friendship' | 'romance')}
                      className={`relative min-h-[38px] rounded-lg px-3 py-1.5 text-center text-xs font-semibold transition-colors whitespace-nowrap ${
                        active ? 'text-rose-800' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="matches-filter-pill"
                          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                          className="absolute inset-0 rounded-lg bg-night-800/85 shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="filter-city" className="block text-xs font-semibold text-emerald-800">
                  Localisation (ville)
                </label>
                <input
                  id="filter-city"
                  type="text"
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  placeholder="Toutes villes (ex. Lyon...)"
                  className="field-emerald mt-1.5 w-full px-3.5 py-2.5 text-base font-medium sm:text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="filter-interest"
                  className="block text-xs font-semibold text-rose-800"
                >
                  Intérêt commun
                </label>
                <input
                  id="filter-interest"
                  type="text"
                  value={interestSearch}
                  onChange={(e) => setInterestSearch(e.target.value)}
                  placeholder="Ex. Écriture, Astronomie..."
                  className="field-rose mt-1.5 w-full px-3.5 py-2.5 text-base font-medium sm:text-xs"
                />
              </div>
              <div>
                <label htmlFor="filter-age" className="block text-xs font-semibold text-indigo-800">
                  Âge maximum : <span className="font-mono tabular-nums">{maxAge} ans</span>
                </label>
                <input
                  id="filter-age"
                  type="range"
                  min={20}
                  max={60}
                  value={maxAge}
                  onChange={(e) => setMaxAge(Number(e.target.value))}
                  className="mt-3 h-2.5 w-full cursor-pointer accent-rose-700"
                />
              </div>
            </div>
          </div>

          <div className="min-h-[190px] overflow-hidden lg:col-span-4 lg:border-l lg:border-slate-900/10">
            <SmartImage
              src={IMAGES.courtyardFriends}
              alt="Rencontre chaleureuse autour d'une table en mosaïque fleurie au soleil"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </motion.section>

      <AnimatePresence>
        {safetyToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            className="rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-3 text-xs font-medium text-amber-800"
          >
            {safetyToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Demandes d’amis reçues : section dédiée, visible immédiatement */}
      {pendingReceived.length > 0 && (
        <motion.section
          variants={fadeUpItemVariants}
          className="rounded-2xl border border-emerald-300/50 bg-emerald-400/10 p-5 sm:p-6"
          aria-label="Demandes d’amis reçues"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="font-editorial text-lg font-semibold text-slate-900">
              Demandes d’amis reçues
              <span className="ml-2 inline-flex min-w-[24px] items-center justify-center rounded-full bg-emerald-600 px-1.5 py-0.5 align-middle text-xs font-bold text-white tabular-nums">
                {pendingReceived.length}
              </span>
            </h2>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Ces membres souhaitent se connecter avec vous. Une fois la demande acceptée, vous
            pourrez vous écrire en privé.
          </p>
          <ul className="mt-4 space-y-3">
            {pendingReceived.map(({ friendship, member }) => (
              <li
                key={friendship.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-300/40 bg-night-800/85 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <MemberAvatar
                    name={member?.firstName || 'Membre'}
                    sign={member?.zodiacSign || 'Gémeaux'}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {member?.firstName || 'Un membre ASTROLIA'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {member
                        ? `${member.zodiacSign} · ${member.age} ans · ${member.city}`
                        : 'Profil membre'}{' '}
                      · demande {friendship.intent === 'romance' ? '« Amour »' : '« Amitié »'} ·{' '}
                      {friendship.updatedAt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => acceptFriendRequest(friendship.memberId)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-700 to-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
                  >
                    <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Accepter</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => declineFriendRequest(friendship.memberId)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-900/15 bg-slate-900/5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-900/10 whitespace-nowrap"
                  >
                    <span>Refuser</span>
                  </motion.button>
                </div>
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      {/* Grille des membres compatibles + Messagerie privée textuelle */}
      <motion.div variants={fadeUpItemVariants} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {enrichedMembers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-900/15 bg-night-800/85 p-8 text-center text-sm text-slate-600">
              Aucun profil ne correspond à ces filtres précis. Essayez d’élargir la ville ou l’âge.
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {enrichedMembers.map(({ member, compat }) => {
                const friendship = friendships.find((f) => f.memberId === member.id);
                const isFriend = friendship?.status === 'accepted';
                return (
                  <motion.article
                    key={member.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    whileHover={{ y: -3, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="rounded-2xl border border-slate-900/10 bg-night-800/85 p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex items-start gap-3.5">
                        <MemberAvatar name={member.firstName} sign={member.zodiacSign} size="md" />
                        <div>
                          <h2 className="font-editorial text-xl font-semibold text-slate-900">
                            {member.firstName}
                          </h2>
                          <p className="text-xs text-slate-600">
                            <span className="font-semibold text-indigo-700">{member.zodiacSign}</span>{' '}
                            · <span className="tabular-nums">{member.age} ans</span> · {member.city} ·{' '}
                            {member.valueArchetype}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs tabular-nums shrink-0">
                        <div className="rounded-xl border border-emerald-300/40 bg-emerald-400/10 px-3 py-1.5">
                          <span className="block text-[10px] font-sans font-medium text-emerald-700">
                            Amitié
                          </span>
                          <span className="text-sm font-bold text-emerald-800">
                            {compat.friendshipScore} %
                          </span>
                        </div>
                        <div className="rounded-xl border border-rose-300/40 bg-rose-400/10 px-3 py-1.5">
                          <span className="block text-[10px] font-sans font-medium text-rose-700">
                            Amour
                          </span>
                          <span className="text-sm font-bold text-rose-800">
                            {compat.romanticScore} %
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">{member.bio}</p>

                    <p className="mt-2 text-xs font-medium text-amber-700">
                      Intérêts : {member.interests.join(' · ')}
                    </p>

                    <div className="mt-3 rounded-xl border border-amber-300/40 bg-gradient-to-r from-night-800/85 via-rose-50/40 to-night-900/90 p-3 text-xs text-slate-700">
                      <strong className="text-slate-900">Pourquoi vous êtes compatibles :</strong>{' '}
                      {compat.reason}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {isFriend ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Connectés</span>
                          </span>
                        ) : friendship?.status === 'pending_sent' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-400/10 px-3.5 py-2 text-xs font-semibold text-amber-700">
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Demande envoyée · en attente</span>
                          </span>
                        ) : friendship?.status === 'pending_received' ? (
                          <>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => acceptFriendRequest(member.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-700 to-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
                            >
                              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Accepter sa demande</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => declineFriendRequest(member.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-900/15 bg-slate-900/5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-900/10 whitespace-nowrap"
                            >
                              <span>Refuser</span>
                            </motion.button>
                          </>
                        ) : (
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              sendFriendRequest(
                                member.id,
                                modeFilter === 'romance' ? 'romance' : 'friendship'
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-900 to-rose-800 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
                          >
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Demander en ami</span>
                          </motion.button>
                        )}

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setActiveChatMemberId(member.id);
                            setChatError('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-900/15 bg-night-800/85 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-amber-400/10 whitespace-nowrap"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                          <span>Message privé</span>
                        </motion.button>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <button
                          type="button"
                          onClick={() => {
                            reportMember(member.id, 'Signalement de profil depuis la mise en relation');
                            setSafetyToast(
                              `Signalement enregistré concernant le profil de ${member.firstName}. Nos modérateurs vont l’examiner.`
                            );
                          }}
                          className="inline-flex items-center gap-1 hover:text-amber-700"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Signaler</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            blockMember(member.id);
                            setSafetyToast(
                              `${member.firstName} a été ajouté(e) à votre liste de blocage. Vous pouvez gérer vos blocages dans l’onglet Profil & Confidentialité.`
                            );
                          }}
                          className="inline-flex items-center gap-1 hover:text-red-300"
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Bloquer</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* Panneau Messagerie Privée Texte (Section 7 : texte exclusivement, sans appel audio/vidéo) */}
        <aside className="lg:col-span-5">
          <div className="sticky top-20 flex flex-col overflow-hidden rounded-2xl border border-indigo-300/40 bg-night-800/85 shadow-xs">
            <div className="border-b border-slate-900/10 bg-gradient-to-r from-night-800/85 via-rose-50/60 to-night-900/90 p-5">
              <p className="text-xs font-semibold text-indigo-700">Messagerie Privée Textuelle</p>
              {selectedChatMember ? (
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <MemberAvatar
                      name={selectedChatMember.firstName}
                      sign={selectedChatMember.zodiacSign}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {selectedChatMember.firstName}
                      </p>
                      <p className="text-xs text-slate-600">
                        {selectedChatMember.zodiacSign} ·{' '}
                        {selectedChatMember.allowMessagesFrom === 'friends_only'
                          ? 'Messages réservés aux amis'
                          : 'Ouvert aux messages'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-sm text-slate-600">Sélectionnez un membre</p>
              )}
            </div>

            <div className="h-72 space-y-3 overflow-y-auto bg-night-800/85 p-5">
              {threadMessages.length === 0 ? (
                <p className="py-12 text-center text-xs text-slate-500">
                  Aucun message échangé pour le moment. Écrivez un premier mot bienveillant !
                </p>
              ) : (
                <AnimatePresence initial={false}>
                  {threadMessages.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                        m.sender === 'me'
                          ? 'ml-auto bg-gradient-to-r from-indigo-900 to-rose-800 text-white'
                          : 'border border-amber-300/40 bg-night-800/85 text-slate-800'
                      }`}
                    >
                      <p>{m.content}</p>
                      <span
                        className={`mt-1 block text-[10px] ${
                          m.sender === 'me' ? 'text-white/70' : 'text-slate-500'
                        }`}
                      >
                        {m.createdAt}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            <AnimatePresence>
              {chatError && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="border-t border-red-100 bg-red-400/10 px-5 py-2.5 text-xs text-red-700"
                >
                  {chatError}
                </motion.div>
              )}
            </AnimatePresence>

            <form
              onSubmit={handleSend}
              className="border-t border-sky-300/40 bg-gradient-to-r from-night-800/85 via-night-800/80 to-night-900/90 p-4"
            >
              <div className="flex flex-col gap-2 min-[400px]:flex-row min-[400px]:items-center">
                <input
                  type="text"
                  aria-label="Votre message privé"
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder={
                    selectedChatMember
                      ? `Écrire à ${selectedChatMember.firstName}...`
                      : 'Sélectionnez un contact'
                  }
                  className="field-sky flex-1 px-3.5 py-2.5 text-base font-medium sm:text-xs"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  aria-label="Envoyer le message privé"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-900 to-rose-800 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Envoyer</span>
                </motion.button>
              </div>
              <p className="mt-2 text-[11px] text-slate-600">
                Conformément à la charte V1, les échanges se font exclusivement par écrit (pas d’appel audio/vidéo).
              </p>
            </form>
          </div>
        </aside>
      </motion.div>
    </motion.div>
  );
};
