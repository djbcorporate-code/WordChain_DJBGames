import {
  GameType,
  LyricsCategoryId,
  LyricsDifficultyFilter,
  LyricsSoloMode,
  NoRepeatCategoryId,
  NoRepeatSoloMode,
  TriviaCategoryId,
} from '@wordchain/shared';
import React, { useState } from 'react';
import { AdminModal } from './components/admin/AdminModal.js';
import { AuthModal } from './components/AuthModal.js';
import { BrandLogo } from './components/BrandLogo.js';
import { LeaderboardModal } from './components/leaderboard/LeaderboardModal.js';
import { ImpostorIntroOverlay } from './components/impostor/ImpostorIntroOverlay.js';
import { LyricsSplashOverlay } from './components/lyrics/LyricsSplashOverlay.js';
import { ChessLobbyRoomView } from './components/lobby/ChessLobbyRoomView.js';
import { ChessPrivateRoomModal } from './components/lobby/ChessPrivateRoomModal.js';
import { ImpostorLobbyView } from './components/lobby/ImpostorLobbyView.js';
import { LobbyRoomView } from './components/lobby/LobbyRoomView.js';
import { LyricsLobbyRoomView } from './components/lobby/LyricsLobbyRoomView.js';
import { LyricsPrivateRoomModal } from './components/lobby/LyricsPrivateRoomModal.js';
import { MathLobbyRoomView } from './components/lobby/MathLobbyRoomView.js';
import { MathPrivateRoomModal } from './components/lobby/MathPrivateRoomModal.js';
import { NoRepeatLobbyRoomView } from './components/lobby/NoRepeatLobbyRoomView.js';
import { NoRepeatPrivateRoomModal } from './components/lobby/NoRepeatPrivateRoomModal.js';
import { PrivateRoomModal } from './components/lobby/PrivateRoomModal.js';
import { QueueModal } from './components/lobby/QueueModal.js';
import { TriviaLobbyRoomView } from './components/lobby/TriviaLobbyRoomView.js';
import { TriviaPrivateRoomModal } from './components/lobby/TriviaPrivateRoomModal.js';
import { Navbar } from './components/Navbar.js';
import { ProfileModal } from './components/profile/ProfileModal.js';
import { AuthProvider } from './context/AuthContext.js';
import { ChessGameProvider, useChessGame } from './context/ChessGameContext.js';
import { GameProvider, useGame } from './context/GameContext.js';
import { ImpostorGameProvider, useImpostorGame } from './context/ImpostorGameContext.js';
import { LyricsGameProvider, useLyricsGame } from './context/LyricsGameContext.js';
import { MathGameProvider, useMathGame } from './context/MathGameContext.js';
import { NoRepeatGameProvider, useNoRepeatGame } from './context/NoRepeatGameContext.js';
import { TriviaGameProvider, useTriviaGame } from './context/TriviaGameContext.js';
import { VoiceChatProvider } from './context/VoiceChatContext.js';
import { ChessDashboard } from './pages/ChessDashboard.js';
import { ChessLiveArena } from './pages/ChessLiveArena.js';
import { ChessPracticeArena } from './pages/ChessPracticeArena.js';
import { Dashboard } from './pages/Dashboard.js';
import { GameCatalogPage } from './pages/GameCatalogPage.js';
import { ImpostorDashboard } from './pages/ImpostorDashboard.js';
import { ImpostorLiveArena } from './pages/ImpostorLiveArena.js';
import { LiveMultiplayerArena } from './pages/LiveMultiplayerArena.js';
import { LyricsDashboard } from './pages/LyricsDashboard.js';
import { LyricsLiveArena } from './pages/LyricsLiveArena.js';
import { LyricsSoloArena } from './pages/LyricsSoloArena.js';
import { MathDashboard } from './pages/MathDashboard.js';
import { MathLiveArena } from './pages/MathLiveArena.js';
import { MathPracticeArena } from './pages/MathPracticeArena.js';
import { NoRepeatDashboard } from './pages/NoRepeatDashboard.js';
import { NoRepeatLiveArena } from './pages/NoRepeatLiveArena.js';
import { NoRepeatSoloArena } from './pages/NoRepeatSoloArena.js';
import { PracticeArena } from './pages/PracticeArena.js';
import { TriviaDashboard } from './pages/TriviaDashboard.js';
import { TriviaLiveArena } from './pages/TriviaLiveArena.js';
import { TriviaPracticeArena } from './pages/TriviaPracticeArena.js';

export const AppContent: React.FC = () => {
  const { currentRoom } = useGame();
  const { mathRoom } = useMathGame();
  const { chessRoom } = useChessGame();
  const { impostorRoom } = useImpostorGame();
  const { triviaRoom } = useTriviaGame();
  const { lyricsRoom } = useLyricsGame();
  const { noRepeatRoom } = useNoRepeatGame();
  const [selectedGame, setSelectedGame] = useState<'CATALOG' | GameType>('CATALOG');
  const [showImpostorIntro, setShowImpostorIntro] = useState(false);
  const [showLyricsSplash, setShowLyricsSplash] = useState(false);
  const [lyricsSplashSeen, setLyricsSplashSeen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register' | 'verify'>('login');
  const [privateRoomModalOpen, setPrivateRoomModalOpen] = useState(false);
  const [mathPrivateModalOpen, setMathPrivateModalOpen] = useState(false);
  const [chessPrivateModalOpen, setChessPrivateModalOpen] = useState(false);
  const [triviaPrivateModalOpen, setTriviaPrivateModalOpen] = useState(false);
  const [lyricsPrivateModalOpen, setLyricsPrivateModalOpen] = useState(false);
  const [noRepeatPrivateModalOpen, setNoRepeatPrivateModalOpen] = useState(false);
  const [leaderboardModalOpen, setLeaderboardModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [selectedProfileUsername, setSelectedProfileUsername] = useState<string | undefined>(undefined);
  const [inPracticeArena, setInPracticeArena] = useState(false);
  const [inMathPracticeArena, setInMathPracticeArena] = useState(false);
  const [inChessPracticeArena, setInChessPracticeArena] = useState(false);
  const [inTriviaPracticeArena, setInTriviaPracticeArena] = useState(false);
  const [triviaPracticeCategory, setTriviaPracticeCategory] = useState<TriviaCategoryId>('MIXED');
  const [lyricsSoloConfig, setLyricsSoloConfig] = useState<{
    mode: LyricsSoloMode;
    category: LyricsCategoryId;
    difficulty: LyricsDifficultyFilter;
  } | null>(null);
  const [noRepeatSoloConfig, setNoRepeatSoloConfig] = useState<{
    mode: NoRepeatSoloMode;
    category: NoRepeatCategoryId;
  } | null>(null);

  const handleOpenAuth = (tab: 'login' | 'register' | 'verify' = 'login') => {
    setAuthInitialTab(tab);
    setAuthModalOpen(true);
  };

  const handleOpenProfile = (username?: string) => {
    setSelectedProfileUsername(username);
    setProfileModalOpen(true);
  };

  // Determine active view & room mode across all portal games
  const isWaitingInWordLobby = currentRoom && currentRoom.status === 'WAITING';
  const isWaitingInMathLobby = mathRoom && mathRoom.status === 'WAITING';
  const isWaitingInChessLobby = chessRoom && chessRoom.status === 'WAITING';
  const isWaitingInImpostorLobby =
    impostorRoom && (impostorRoom.status === 'WAITING' || impostorRoom.status === 'COUNTDOWN');
  const isWaitingInTriviaLobby = triviaRoom && triviaRoom.status === 'WAITING';
  const isWaitingInLyricsLobby = lyricsRoom && lyricsRoom.status === 'WAITING';
  const isWaitingInNoRepeatLobby = noRepeatRoom && noRepeatRoom.status === 'WAITING';
  const isWaitingInLobby =
    isWaitingInWordLobby ||
    isWaitingInMathLobby ||
    isWaitingInChessLobby ||
    isWaitingInImpostorLobby ||
    isWaitingInTriviaLobby ||
    isWaitingInLyricsLobby ||
    isWaitingInNoRepeatLobby;

  const isInWordLiveMatch =
    currentRoom && (currentRoom.status === 'IN_PROGRESS' || currentRoom.status === 'COUNTDOWN' || currentRoom.status === 'FINISHED');
  const isInMathLiveMatch =
    mathRoom && (mathRoom.status === 'IN_PROGRESS' || mathRoom.status === 'COUNTDOWN' || mathRoom.status === 'FINISHED');
  const isInChessLiveMatch =
    chessRoom && (chessRoom.status === 'IN_PROGRESS' || chessRoom.status === 'COUNTDOWN' || chessRoom.status === 'FINISHED');
  const isInImpostorLiveMatch =
    impostorRoom && (impostorRoom.status === 'IN_PROGRESS' || impostorRoom.status === 'FINISHED');
  const isInTriviaLiveMatch =
    triviaRoom &&
    (triviaRoom.status === 'IN_PROGRESS' ||
      triviaRoom.status === 'COUNTDOWN' ||
      triviaRoom.status === 'FINISHED');
  const isInLyricsLiveMatch =
    lyricsRoom &&
    (lyricsRoom.status === 'IN_PROGRESS' ||
      lyricsRoom.status === 'COUNTDOWN' ||
      lyricsRoom.status === 'FINISHED');
  const isInNoRepeatLiveMatch =
    noRepeatRoom &&
    (noRepeatRoom.status === 'IN_PROGRESS' ||
      noRepeatRoom.status === 'COUNTDOWN' ||
      noRepeatRoom.status === 'FINISHED');

  const isInMatchMode =
    inPracticeArena ||
    inMathPracticeArena ||
    inChessPracticeArena ||
    inTriviaPracticeArena ||
    Boolean(lyricsSoloConfig) ||
    Boolean(noRepeatSoloConfig) ||
    isInWordLiveMatch ||
    isInMathLiveMatch ||
    isInChessLiveMatch ||
    isInImpostorLiveMatch ||
    isInTriviaLiveMatch ||
    isInLyricsLiveMatch ||
    isInNoRepeatLiveMatch;
  const hideNavbar = isInMatchMode;
  const showFooter = !isInMatchMode && !isWaitingInLobby;

  const activeNavGame: 'CATALOG' | GameType = currentRoom
    ? 'WORDCHAIN'
    : mathRoom
    ? 'MATHRACE'
    : chessRoom
    ? 'CHESS'
    : impostorRoom
    ? 'IMPOSTOR'
    : triviaRoom
    ? 'TRIVIA'
    : lyricsRoom
    ? 'LYRICS'
    : noRepeatRoom
    ? 'NOREPEAT'
    : selectedGame;

  const handleReturnToCatalog = () => {
    if (!currentRoom && !mathRoom && !chessRoom && !impostorRoom && !triviaRoom && !lyricsRoom && !noRepeatRoom) {
      setShowImpostorIntro(false);
      setShowLyricsSplash(false);
      setSelectedGame('CATALOG');
    }
  };

  const handleSelectGame = (game: GameType) => {
    setSelectedGame(game);
    if (game === 'IMPOSTOR') {
      setShowImpostorIntro(true);
    } else if (game === 'LYRICS' && !lyricsSplashSeen) {
      setShowLyricsSplash(true);
      setLyricsSplashSeen(true);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full flex flex-col bg-transparent text-slate-100 overflow-x-clip">
      {!hideNavbar && (
        <Navbar
          activeGame={activeNavGame}
          canSwitchGames={
            !currentRoom &&
            !mathRoom &&
            !chessRoom &&
            !impostorRoom &&
            !triviaRoom &&
            !lyricsRoom &&
            !noRepeatRoom
          }
          onSelectGame={handleSelectGame}
          onReturnToCatalog={handleReturnToCatalog}
          onOpenAuth={handleOpenAuth}
          onOpenLeaderboard={() => setLeaderboardModalOpen(true)}
          onOpenProfile={() => handleOpenProfile(undefined)}
          onOpenAdmin={() => setAdminModalOpen(true)}
        />
      )}

      <main className="flex-1 flex flex-col w-full min-w-0">
        {isInWordLiveMatch ? (
          <LiveMultiplayerArena />
        ) : isInMathLiveMatch ? (
          <MathLiveArena />
        ) : isInChessLiveMatch ? (
          <ChessLiveArena />
        ) : isInImpostorLiveMatch ? (
          <ImpostorLiveArena />
        ) : isInTriviaLiveMatch ? (
          <TriviaLiveArena />
        ) : isInLyricsLiveMatch ? (
          <LyricsLiveArena />
        ) : isInNoRepeatLiveMatch ? (
          <NoRepeatLiveArena />
        ) : isWaitingInWordLobby ? (
          <LobbyRoomView />
        ) : isWaitingInMathLobby ? (
          <MathLobbyRoomView />
        ) : isWaitingInChessLobby ? (
          <ChessLobbyRoomView />
        ) : isWaitingInImpostorLobby ? (
          <ImpostorLobbyView />
        ) : isWaitingInTriviaLobby ? (
          <TriviaLobbyRoomView />
        ) : isWaitingInLyricsLobby ? (
          <LyricsLobbyRoomView />
        ) : isWaitingInNoRepeatLobby ? (
          <NoRepeatLobbyRoomView />
        ) : inPracticeArena ? (
          <PracticeArena onExit={() => setInPracticeArena(false)} />
        ) : inMathPracticeArena ? (
          <MathPracticeArena onExit={() => setInMathPracticeArena(false)} />
        ) : inChessPracticeArena ? (
          <ChessPracticeArena onExit={() => setInChessPracticeArena(false)} />
        ) : inTriviaPracticeArena ? (
          <TriviaPracticeArena
            initialCategory={triviaPracticeCategory}
            onExit={() => setInTriviaPracticeArena(false)}
          />
        ) : lyricsSoloConfig ? (
          <LyricsSoloArena
            mode={lyricsSoloConfig.mode}
            category={lyricsSoloConfig.category}
            difficulty={lyricsSoloConfig.difficulty}
            onExit={() => setLyricsSoloConfig(null)}
          />
        ) : noRepeatSoloConfig ? (
          <NoRepeatSoloArena
            mode={noRepeatSoloConfig.mode}
            category={noRepeatSoloConfig.category}
            onExit={() => setNoRepeatSoloConfig(null)}
          />
        ) : selectedGame === 'WORDCHAIN' ? (
          <Dashboard
            onOpenAuth={handleOpenAuth}
            onOpenPrivateRoom={() => setPrivateRoomModalOpen(true)}
            onStartPractice={() => setInPracticeArena(true)}
          />
        ) : selectedGame === 'MATHRACE' ? (
          <MathDashboard
            onOpenAuth={handleOpenAuth}
            onOpenPrivateModal={() => setMathPrivateModalOpen(true)}
            onOpenPractice={() => setInMathPracticeArena(true)}
          />
        ) : selectedGame === 'CHESS' ? (
          <ChessDashboard
            onOpenAuth={handleOpenAuth}
            onOpenPrivateModal={() => setChessPrivateModalOpen(true)}
            onOpenPractice={() => setInChessPracticeArena(true)}
          />
        ) : selectedGame === 'IMPOSTOR' ? (
          <ImpostorDashboard
            onBackToCatalog={handleReturnToCatalog}
            onReplayIntro={() => setShowImpostorIntro(true)}
            onOpenAuth={handleOpenAuth}
          />
        ) : selectedGame === 'TRIVIA' ? (
          <TriviaDashboard
            onOpenAuth={handleOpenAuth}
            onOpenPrivateModal={() => setTriviaPrivateModalOpen(true)}
            onOpenPractice={(cat) => {
              setTriviaPracticeCategory(cat || 'MIXED');
              setInTriviaPracticeArena(true);
            }}
          />
        ) : selectedGame === 'LYRICS' ? (
          <LyricsDashboard
            onStartSolo={(cfg) => setLyricsSoloConfig(cfg)}
            onOpenPrivateRoom={() => setLyricsPrivateModalOpen(true)}
            onOpenLeaderboard={() => setLeaderboardModalOpen(true)}
            onOpenProfile={() => handleOpenProfile(undefined)}
            onOpenAuth={handleOpenAuth}
          />
        ) : selectedGame === 'NOREPEAT' ? (
          <NoRepeatDashboard
            onOpenAuth={handleOpenAuth}
            onStartSolo={(mode, category) => setNoRepeatSoloConfig({ mode, category })}
            onOpenPrivateModal={() => setNoRepeatPrivateModalOpen(true)}
          />
        ) : (
          <GameCatalogPage
            onSelectGame={handleSelectGame}
            onOpenAuth={handleOpenAuth}
            onOpenLeaderboard={() => setLeaderboardModalOpen(true)}
            onOpenProfile={() => handleOpenProfile(undefined)}
          />
        )}
      </main>

      {showFooter && (
        <footer
          className={`border-t border-white/[0.07] bg-[#05070E]/90 py-5 pb-safe text-xs text-slate-500 shrink-0 ${
            selectedGame === 'LYRICS' ? 'mb-16 sm:mb-0' : ''
          }`}
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <BrandLogo size="xs" />
              <span className="font-display font-bold text-slate-300">
                DJB<span className="text-gold-400">Arcade</span>
              </span>
              <span className="text-slate-700">|</span>
              <span>&copy; 2026 Multi-Game Portal</span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500 leading-relaxed">
              WordChain · MathBlitz · Chess · Impostor · TriviaLab · Lyrics · No Repeat
            </span>
          </div>
        </footer>
      )}

      {/* Animated Classified Briefing Intro when Who Is The Impostor opens */}
      {showImpostorIntro && selectedGame === 'IMPOSTOR' && !impostorRoom && (
        <ImpostorIntroOverlay onComplete={() => setShowImpostorIntro(false)} />
      )}

      {/* Animated Equalizer Splash Screen when Guess The Lyrics opens (Reference Image 2) */}
      {showLyricsSplash && selectedGame === 'LYRICS' && !lyricsRoom && !lyricsSoloConfig && (
        <LyricsSplashOverlay onEnter={() => setShowLyricsSplash(false)} />
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        initialTab={authInitialTab}
        onClose={() => setAuthModalOpen(false)}
      />

      {/* WordChain Private Room Modal */}
      <PrivateRoomModal
        isOpen={privateRoomModalOpen}
        onClose={() => setPrivateRoomModalOpen(false)}
      />

      {/* MathBlitz Private Room Modal */}
      <MathPrivateRoomModal
        isOpen={mathPrivateModalOpen}
        onClose={() => setMathPrivateModalOpen(false)}
      />

      {/* Sovereign Chess Private Room Modal */}
      <ChessPrivateRoomModal
        isOpen={chessPrivateModalOpen}
        onClose={() => setChessPrivateModalOpen(false)}
      />

      {/* TriviaLab Private Room Modal */}
      <TriviaPrivateRoomModal
        isOpen={triviaPrivateModalOpen}
        onClose={() => setTriviaPrivateModalOpen(false)}
      />

      {/* Guess The Lyrics Private Room Modal */}
      <LyricsPrivateRoomModal
        isOpen={lyricsPrivateModalOpen}
        onClose={() => setLyricsPrivateModalOpen(false)}
      />

      {/* Do Not Repeat Private Room Modal */}
      <NoRepeatPrivateRoomModal
        isOpen={noRepeatPrivateModalOpen}
        onClose={() => setNoRepeatPrivateModalOpen(false)}
      />

      {/* Global Leaderboards Modal */}
      <LeaderboardModal
        isOpen={leaderboardModalOpen}
        defaultGameType={
          activeNavGame === 'MATHRACE'
            ? 'MATHRACE'
            : activeNavGame === 'CHESS'
            ? 'CHESS'
            : activeNavGame === 'TRIVIA'
            ? 'TRIVIA'
            : activeNavGame === 'LYRICS'
            ? 'LYRICS'
            : activeNavGame === 'NOREPEAT'
            ? 'NOREPEAT'
            : 'WORDCHAIN'
        }
        onClose={() => setLeaderboardModalOpen(false)}
        onSelectScholar={(username) => {
          setLeaderboardModalOpen(false);
          handleOpenProfile(username);
        }}
      />

      {/* Scholar Profile & Cosmetics Locker Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        username={selectedProfileUsername}
        onClose={() => setProfileModalOpen(false)}
      />

      {/* Admin Operations Console Modal */}
      <AdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
      />

      {/* Matchmaking Queue Search Modal */}
      <QueueModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <GameProvider>
        <MathGameProvider>
          <ChessGameProvider>
            <ImpostorGameProvider>
              <TriviaGameProvider>
                <LyricsGameProvider>
                  <NoRepeatGameProvider>
                    <VoiceChatProvider>
                      <AppContent />
                    </VoiceChatProvider>
                  </NoRepeatGameProvider>
                </LyricsGameProvider>
              </TriviaGameProvider>
            </ImpostorGameProvider>
          </ChessGameProvider>
        </MathGameProvider>
      </GameProvider>
    </AuthProvider>
  );
};

export default App;
